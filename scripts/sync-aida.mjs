#!/usr/bin/env node
/**
 * Sync Indian national records + athletes from AIDA International.
 *
 * Source: https://www.aidainternational.org/Ranking/index.php?discipline=<id>&nationality=100&gender=<0|1>
 * The page is server-rendered HTML behind a plain GET; it 403s without a browser User-Agent.
 *
 * Usage:
 *   node scripts/sync-aida.mjs --dry-run   # scrape + print the diff, write nothing
 *   node scripts/sync-aida.mjs             # scrape + apply to Supabase
 *
 * Writes require SUPABASE_SERVICE_ROLE_KEY (RLS allows public read but no anon writes).
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DRY_RUN = process.argv.includes("--dry-run");

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const INDIA = 100;
const DISCIPLINES = { CWT: 3, CWTB: 12, CNF: 4, FIM: 5, STA: 8, DYN: 6, DYNB: 11, DNF: 7 };
const GENDERS = { male: 0, female: 1 };
const rankingUrl = (d, g) =>
  `https://www.aidainternational.org/Ranking/index.php?discipline=${d}&nationality=${INDIA}&gender=${g}`;

// ---------------------------------------------------------------- env

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    try {
      for (const line of readFileSync(resolve(ROOT, file), "utf8").split("\n")) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
      }
    } catch {
      /* file absent — fine */
    }
  }
}

// ---------------------------------------------------------------- scrape

const stripTags = (s) => s.replace(/<[^>]+>/g, " ");
const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const text = (s) => decode(stripTags(s)).split(/\s+/).filter(Boolean).join(" ");

async function fetchRanking(disciplineId, genderId) {
  const res = await fetch(rankingUrl(disciplineId, genderId), { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`AIDA returned ${res.status} for discipline=${disciplineId} gender=${genderId}`);
  return res.text();
}

/** "73 m" -> {value: 73, unit: "m"}; "05:16" -> {value: 316, unit: "s"} */
function parseResult(raw) {
  const clean = raw.replace(/\b(NR|WR|CR)\b/g, "").trim();
  const time = clean.match(/^(\d+):(\d{2})$/);
  if (time) return { display: clean, value: +time[1] * 60 + +time[2], unit: "s" };
  const dist = clean.match(/^([\d.]+)\s*m$/i);
  if (dist) return { display: `${+dist[1]} m`, value: +dist[1], unit: "m" };
  return null;
}

async function scrape() {
  const rows = [];
  for (const [discipline, did] of Object.entries(DISCIPLINES)) {
    for (const [gender, gid] of Object.entries(GENDERS)) {
      const html = await fetchRanking(did, gid);
      const table = html.match(/<table[\s\S]*?<\/table>/);
      if (!table) throw new Error(`No results table for ${discipline}/${gender} — AIDA markup may have changed`);

      const trs = table[0].match(/<tr[\s\S]*?<\/tr>/g) ?? [];
      for (const tr of trs.slice(1)) {
        const tds = tr.match(/<td[\s\S]*?<\/td>/g) ?? [];
        if (tds.length < 7) continue;
        const parsed = parseResult(text(tds[2]));
        if (!parsed) continue;
        const aidaId = tr.match(/Profile-([0-9a-f-]{36})/i)?.[1] ?? null;
        const date = text(tds[6]).match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? null;
        rows.push({
          discipline,
          gender,
          aidaId,
          name: text(tds[1]).replace(/\s*\((India|M|F)\)\s*/g, " ").trim(),
          ...parsed,
          achievedOn: date,
          event: tds[7] ? text(tds[7]) : null,
          sourceUrl: rankingUrl(did, gid),
        });
      }
      await new Promise((r) => setTimeout(r, 400)); // be polite to AIDA
    }
  }
  if (rows.length === 0) throw new Error("Scrape produced zero rows — refusing to touch the database");
  return rows;
}

// ---------------------------------------------------------------- shape

/** Best result per (discipline, gender), keeping every athlete tied at the top. */
function toNationalRecords(rows) {
  const out = [];
  for (const discipline of Object.keys(DISCIPLINES)) {
    for (const gender of Object.keys(GENDERS)) {
      const pool = rows.filter((r) => r.discipline === discipline && r.gender === gender);
      if (!pool.length) continue;
      const best = Math.max(...pool.map((r) => r.value));
      const tied = pool.filter((r) => r.value === best);
      const earliest = tied.reduce((a, b) => (!a.achievedOn || (b.achievedOn && b.achievedOn < a.achievedOn) ? b : a));
      out.push({
        discipline,
        gender,
        result: tied[0].display,
        result_value: best,
        result_unit: tied[0].unit,
        holders: [...new Set(tied.map((r) => r.name))],
        aida_ids: [...new Set(tied.map((r) => r.aidaId).filter(Boolean))],
        achieved_on: earliest.achievedOn,
        event: earliest.event,
        source_url: tied[0].sourceUrl,
      });
    }
  }
  return out;
}

/** One row per athlete, with a personal-best map across all disciplines. */
function toAthletes(rows) {
  const byId = new Map();
  for (const r of rows) {
    if (!r.aidaId) continue;
    if (!byId.has(r.aidaId)) {
      byId.set(r.aidaId, { aida_id: r.aidaId, name: r.name, gender: r.gender, personal_bests: {} });
    }
    const a = byId.get(r.aidaId);
    const prev = a.personal_bests[r.discipline];
    if (!prev || r.value > prev.value) {
      a.personal_bests[r.discipline] = { display: r.display, value: r.value, unit: r.unit, date: r.achievedOn };
    }
  }
  return [...byId.values()].map((a) => ({
    ...a,
    disciplines: Object.keys(a.personal_bests).sort(),
    best_depth: a.personal_bests.CWT?.display ?? a.personal_bests.CWTB?.display ?? a.personal_bests.FIM?.display ?? null,
  }));
}

// ---------------------------------------------------------------- apply

async function main() {
  loadEnv();
  console.log(`AIDA sync — ${DRY_RUN ? "DRY RUN" : "LIVE"}\n`);

  const rows = await scrape();
  let records = toNationalRecords(rows);
  const athletes = toAthletes(rows);
  console.log(`Scraped ${rows.length} results · ${athletes.length} athletes · ${records.length} records\n`);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");
  const db = createClient(url, key, { auth: { persistSession: false } });

  const { data: existing, error } = await db.from("national_records").select("*");
  if (error) throw error;
  const prior = new Map((existing ?? []).map((r) => [`${r.discipline}-${r.gender}`, r]));

  // Rows an admin has edited by hand are left exactly as they are.
  const locked = new Set(
    (existing ?? []).filter((r) => r.manual_override).map((r) => `${r.discipline}-${r.gender}`),
  );
  if (locked.size) {
    console.log(`Skipping ${locked.size} manually-edited record(s): ${[...locked].join(", ")}\n`);
  }
  records = records.filter((r) => !locked.has(`${r.discipline}-${r.gender}`));

  const changed = records.filter((r) => {
    const p = prior.get(`${r.discipline}-${r.gender}`);
    return !p || Number(p.result_value) !== r.result_value || p.holders.join() !== r.holders.join();
  });

  if (!changed.length) console.log("No record changes.");
  for (const r of changed) {
    const p = prior.get(`${r.discipline}-${r.gender}`);
    const was = p ? `${p.result} (${p.holders.join(" / ")})` : "—";
    console.log(`  ${r.gender.padEnd(6)} ${r.discipline.padEnd(5)} ${was}  ->  ${r.result} (${r.holders.join(" / ")})`);
  }

  if (DRY_RUN) {
    console.log("\nDry run — nothing written.");
    return;
  }

  // Archive superseded records before overwriting them
  const superseded = changed
    .map((r) => prior.get(`${r.discipline}-${r.gender}`))
    .filter(Boolean)
    .map(({ discipline, gender, result, result_value, result_unit, holders, achieved_on, event }) => ({
      discipline, gender, result, result_value, result_unit, holders, achieved_on, event,
    }));
  if (superseded.length) {
    const { error: e } = await db.from("national_record_history").insert(superseded);
    if (e) throw e;
    console.log(`\nArchived ${superseded.length} superseded record(s).`);
  }

  const { error: e1 } = await db
    .from("national_records")
    .upsert(records.map((r) => ({ ...r, synced_at: new Date().toISOString() })), { onConflict: "discipline,gender" });
  if (e1) throw e1;

  // Attach aida_id to manually-created athletes matched by name, so the upsert merges instead of duplicating
  const { data: manual } = await db.from("athletes").select("id,name").is("aida_id", null);
  for (const m of manual ?? []) {
    const match = athletes.find((a) => a.name.toLowerCase() === m.name.toLowerCase());
    if (match) await db.from("athletes").update({ aida_id: match.aida_id }).eq("id", m.id);
  }

  const { error: e2 } = await db.from("athletes").upsert(
    athletes.map((a) => ({ ...a, source: "aida", nationality: "India", last_synced_at: new Date().toISOString() })),
    { onConflict: "aida_id" },
  );
  if (e2) throw e2;

  console.log(`\nWrote ${records.length} records and ${athletes.length} athletes.`);
}

main().catch((err) => {
  console.error("\nSync failed:", err.message);
  process.exit(1);
});
