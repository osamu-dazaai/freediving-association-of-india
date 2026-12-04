#!/usr/bin/env node
/**
 * Push a phone notification whenever something on the site waits on an admin:
 * an interest registration, a safety / judge / instructor application, or a
 * blog post submitted for review.
 *
 * Run it every minute from a timer. Each run lists what is currently waiting,
 * compares it with the previous run (kept in a small state file), and sends
 * one ntfy message per new item. The first run only records what is already
 * there, so turning it on does not replay the backlog.
 *
 *   SUPABASE_DB_URL=postgresql://... FAI_NTFY_TOPIC=<secret topic> \
 *     node scripts/notify-admin.mjs
 *
 * Optional: NTFY_SERVER (default https://ntfy.sh), FAI_SITE_URL (default
 * https://freedivingindia.org), FAI_NOTIFY_STATE (state file path).
 * The topic name is the only access control on ntfy.sh, so keep it secret.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
const topic = (process.env.FAI_NTFY_TOPIC || "").trim();
if (!url || !topic) {
  console.error("Set SUPABASE_DB_URL and FAI_NTFY_TOPIC");
  process.exit(1);
}
const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
const site = (process.env.FAI_SITE_URL || "https://freedivingindia.org").replace(/\/$/, "");
const statePath =
  process.env.FAI_NOTIFY_STATE || path.join(os.homedir(), ".local/state/fai-notify/state.json");

/** One source of things that need attention. `sql` returns rows of {key, line}. */
const SOURCES = [
  {
    name: "interest",
    title: "New interest registration",
    tags: "wave",
    href: "/dashboard",
    // Registrations never leave the table, so only look at a recent window.
    sql: `select r.id::text as key,
                 concat_ws(' · ', r.name, r.city, r.aida_level, coalesce(e.title, 'general interest'), r.email) as line
            from event_registrations r left join events e on e.id = r.event_id
           where r.created_at > now() - interval '3 days'`,
  },
  {
    name: "safety",
    title: "Safety waiting for approval",
    tags: "lifebuoy",
    href: "/admin/users#safeties",
    sql: `select id::text as key,
                 concat_ws(' · ', nullif(full_name, ''), display_name, location, email) as line
            from profiles where safety_status = 'pending'`,
  },
  {
    name: "judge",
    title: "Judge application",
    tags: "scales",
    href: "/admin/users#judge-applications",
    sql: `select a.user_id::text as key,
                 concat_ws(' · ', nullif(p.full_name, ''), p.display_name, a.level, a.location, p.email) as line
            from judge_applications a left join profiles p on p.id = a.user_id`,
  },
  {
    name: "instructor",
    title: "Instructor application",
    tags: "mortar_board",
    href: "/admin/instructors#instructor-applications",
    sql: `select a.user_id::text as key,
                 concat_ws(' · ', nullif(p.full_name, ''), p.display_name, a.agency, a.location, p.email) as line
            from instructor_applications a left join profiles p on p.id = a.user_id`,
  },
  {
    name: "post",
    title: "Blog post submitted for review",
    tags: "memo",
    href: "/dashboard",
    sql: `select p.id::text as key, concat_ws(' · ', p.title, nullif(a.full_name, '')) as line
            from posts p left join profiles a on a.id = p.author_id
           where p.status = 'submitted'`,
  },
];

function readState() {
  try {
    return JSON.parse(fs.readFileSync(statePath, "utf8"));
  } catch {
    return null; // first run, or unreadable: re-seed without notifying
  }
}

function writeState(state) {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  const tmp = `${statePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, statePath);
}

async function push(source, line) {
  const res = await fetch(`${server}/${encodeURIComponent(topic)}`, {
    method: "POST",
    body: line || "(no details)",
    headers: {
      Title: source.title,
      Tags: source.tags,
      Click: `${site}${source.href}`,
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`ntfy ${res.status}`);
}

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
  statement_timeout: 20000,
});
await client.connect();

const prev = readState();
const next = {};
let failed = false;
try {
  for (const source of SOURCES) {
    const { rows } = await client.query(source.sql);
    const seen = new Set(prev?.[source.name] ?? []);
    const kept = [];
    for (const { key, line } of rows) {
      if (prev && !seen.has(key)) {
        try {
          await push(source, line);
        } catch (e) {
          // Leave it out of the state so the next run tries again.
          console.error(`${source.name} ${key}: ${e.message}`);
          failed = true;
          continue;
        }
      }
      kept.push(key);
    }
    next[source.name] = kept;
  }
} finally {
  await client.end();
}
writeState(next);
if (!prev) console.log("First run: recorded what is already waiting, sent nothing.");
process.exit(failed ? 1 : 0);
