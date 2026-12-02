import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { mensRecords, womensRecords, type Record as StaticRecord } from "@/lib/data";

/** Canonical display order — depth disciplines first, then pool. */
export const DISCIPLINE_ORDER = ["CWT", "CWTB", "CNF", "FIM", "STA", "DYN", "DYNB", "DNF"] as const;

export interface NationalRecord {
  discipline: string;
  gender: "male" | "female";
  /** Display form, e.g. "73 m" or "05:16" */
  result: string;
  resultValue: number;
  resultUnit: "m" | "s";
  /** Usually one name; more than one when athletes are tied on the same result. */
  holders: string[];
  achievedOn: string | null;
  event: string | null;
  sourceUrl: string | null;
  syncedAt: string | null;
}

export interface NationalRecordSet {
  men: NationalRecord[];
  women: NationalRecord[];
  /** When the AIDA sync last ran; null when falling back to the bundled snapshot. */
  syncedAt: string | null;
  /** True when served from lib/data.ts because Supabase was unreachable or empty. */
  isFallback: boolean;
}

interface RecordRow {
  discipline: string;
  gender: "male" | "female";
  result: string;
  result_value: number | string;
  result_unit: "m" | "s";
  holders: string[] | null;
  achieved_on: string | null;
  event: string | null;
  source_url: string | null;
  synced_at: string | null;
}

const byDisciplineOrder = (a: NationalRecord, b: NationalRecord) =>
  DISCIPLINE_ORDER.indexOf(a.discipline as (typeof DISCIPLINE_ORDER)[number]) -
  DISCIPLINE_ORDER.indexOf(b.discipline as (typeof DISCIPLINE_ORDER)[number]);

function fromRow(r: RecordRow): NationalRecord {
  return {
    discipline: r.discipline,
    gender: r.gender,
    result: r.result,
    resultValue: Number(r.result_value),
    resultUnit: r.result_unit,
    holders: r.holders ?? [],
    achievedOn: r.achieved_on,
    event: r.event,
    sourceUrl: r.source_url,
    syncedAt: r.synced_at,
  };
}

/** The bundled snapshot in lib/data.ts, used only if Supabase can't answer. */
function fallback(): NationalRecordSet {
  const convert = (rows: StaticRecord[], gender: "male" | "female"): NationalRecord[] =>
    rows.map((r) => ({
      discipline: r.discipline,
      gender,
      result: r.record,
      resultValue: 0,
      resultUnit: r.record.includes(":") ? "s" : "m",
      holders: r.holder.split(" / ").map((h) => h.trim()),
      achievedOn: null,
      event: null,
      sourceUrl: null,
      syncedAt: null,
    }));
  return {
    men: convert(mensRecords, "male"),
    women: convert(womensRecords, "female"),
    syncedAt: null,
    isFallback: true,
  };
}

/**
 * Current standing Indian national records, straight from Supabase.
 * Populated by `node scripts/sync-aida.mjs` against AIDA International.
 */
export async function getNationalRecords(): Promise<NationalRecordSet> {
  if (!isSupabaseConfigured) return fallback();

  const { data, error } = await supabase.from("national_records").select("*");
  if (error || !data || data.length === 0) {
    console.error("[records] falling back:", { error, rows: data?.length, configured: isSupabaseConfigured });
    return fallback();
  }

  const rows = (data as RecordRow[]).map(fromRow);
  const syncedAt = rows
    .map((r) => r.syncedAt)
    .filter(Boolean)
    .sort()
    .pop() ?? null;

  return {
    men: rows.filter((r) => r.gender === "male").sort(byDisciplineOrder),
    women: rows.filter((r) => r.gender === "female").sort(byDisciplineOrder),
    syncedAt,
    isFallback: false,
  };
}

/** Deepest standing men's CWT record — drives the depth badge on /records. */
export function headlineDepth(set: NationalRecordSet): string {
  const cwt = set.men.find((r) => r.discipline === "CWT");
  return cwt ? `−${cwt.result.replace(/\s+/g, "")}` : "−73m";
}

/** The four depth disciplines, in the order /records lists them. */
export const DEPTH_DISCIPLINES = ["CWT", "CWTB", "CNF", "FIM"] as const;

export const DEPTH_DISCIPLINE_LABEL: Record<string, string> = {
  CWT: "Constant Weight Monofin",
  CWTB: "Constant Weight Bifins",
  CNF: "Constant Weight No Fins",
  FIM: "Free Immersion",
};

export interface DepthMilestone {
  /** Metres below the surface. */
  depth: number;
  /** Every record standing at exactly this depth — three of them sit on 45m. */
  records: {
    discipline: string;
    disciplineLabel: string;
    gender: "male" | "female";
    holders: string[];
    result: string;
  }[];
}

/**
 * Depth records grouped by metre and ordered shallow -> deep, for the
 * scroll-driven descent on /dive. Records that share a depth share a card,
 * so nothing overlaps on screen.
 */
export async function getDepthMilestones(): Promise<DepthMilestone[]> {
  const { men, women } = await getNationalRecords();

  const depthOnly = [...men, ...women].filter(
    (r) => r.resultUnit === "m" && (DEPTH_DISCIPLINES as readonly string[]).includes(r.discipline),
  );

  const byDepth = new Map<number, DepthMilestone>();
  for (const r of depthOnly) {
    if (!r.resultValue) continue; // the static fallback carries no numeric value
    if (!byDepth.has(r.resultValue)) byDepth.set(r.resultValue, { depth: r.resultValue, records: [] });
    byDepth.get(r.resultValue)!.records.push({
      discipline: r.discipline,
      disciplineLabel: DEPTH_DISCIPLINE_LABEL[r.discipline] ?? r.discipline,
      gender: r.gender,
      holders: r.holders,
      result: r.result,
    });
  }

  for (const group of byDepth.values()) {
    group.records.sort((a, b) =>
      a.gender === b.gender
        ? DEPTH_DISCIPLINES.indexOf(a.discipline as (typeof DEPTH_DISCIPLINES)[number]) -
          DEPTH_DISCIPLINES.indexOf(b.discipline as (typeof DEPTH_DISCIPLINES)[number])
        : a.gender === "male"
          ? -1
          : 1,
    );
  }

  return [...byDepth.values()].sort((a, b) => a.depth - b.depth);
}

/**
 * Parse what an admin types into the stored numeric form.
 * Mirrors parseResult() in scripts/sync-aida.mjs — keep the two in step.
 * "73m" / "73 m" -> 73 metres; "5:16" / "05:16" -> 316 seconds.
 */
export function parseResultInput(
  raw: string,
): { result: string; resultValue: number; resultUnit: "m" | "s" } | null {
  const clean = raw.trim().replace(/\b(NR|WR|CR)\b/gi, "").trim();

  const time = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (time) {
    const [, min, sec] = time;
    if (+sec > 59) return null;
    return {
      result: `${min.padStart(2, "0")}:${sec}`,
      resultValue: +min * 60 + +sec,
      resultUnit: "s",
    };
  }

  const dist = clean.match(/^(\d{1,3}(?:\.\d+)?)\s*m?$/i);
  if (dist) {
    const value = Number(dist[1]);
    if (!Number.isFinite(value) || value <= 0) return null;
    return { result: `${value} m`, resultValue: value, resultUnit: "m" };
  }

  return null;
}

export function formatHolders(holders: string[]): string {
  return holders.length ? holders.join(" / ") : "—";
}

export function formatSyncedAt(syncedAt: string | null): string {
  if (!syncedAt) return "Last updated April 2026.";
  const d = new Date(syncedAt);
  return `Last synced ${d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
}
