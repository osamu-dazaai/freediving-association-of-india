// Competition organiser: shared types and formatting. Points are never worked
// out here: the database computes them (comp_score in migration 0010).

export type Discipline = "STA" | "DYN" | "DYNB" | "DNF" | "CWT" | "CWTB" | "CNF" | "FIM";
export const DISCIPLINES: Discipline[] = ["STA", "DYN", "DYNB", "DNF", "CWT", "CWTB", "CNF", "FIM"];

export const DISCIPLINE_NAMES: Record<Discipline, string> = {
  STA: "Static apnea",
  DYN: "Dynamic with monofin",
  DYNB: "Dynamic with bi-fins",
  DNF: "Dynamic no fins",
  CWT: "Constant weight",
  CWTB: "Constant weight bi-fins",
  CNF: "Constant no fins",
  FIM: "Free immersion",
};

export type DisciplineKind = "static" | "dynamic" | "depth";
export function kindOf(d: Discipline): DisciplineKind {
  if (d === "STA") return "static";
  if (d === "DYN" || d === "DYNB" || d === "DNF") return "dynamic";
  return "depth";
}

export type StaffRole =
  | "organiser" | "head_judge" | "judge" | "assistant_judge"
  | "chief_safety" | "safety" | "medic" | "announcer";

export const STAFF_ROLES: { role: StaffRole; label: string }[] = [
  { role: "organiser", label: "Organiser" },
  { role: "head_judge", label: "Head judge" },
  { role: "judge", label: "Judge" },
  { role: "assistant_judge", label: "Assistant judge" },
  { role: "chief_safety", label: "Chief of safety" },
  { role: "safety", label: "Safety freediver" },
  { role: "medic", label: "Event medic" },
  { role: "announcer", label: "Announcer" },
];

export const ORGANISER_ROLES: StaffRole[] = ["organiser", "head_judge"];
export const JURY_ROLES: StaffRole[] = ["organiser", "head_judge", "judge", "assistant_judge"];

export const DQ_CODES = ["DQSP", "DQAIRWAYS", "DQ LATE START", "DQ BLACKOUT", "DQOTHER", "DNS"] as const;
export type DqCode = (typeof DQ_CODES)[number];

export interface CompSession {
  id: string;
  discipline: Discipline;
  label: string;
  starts_at: string;
  ap_deadline: string;
  lanes: number;
  ot_interval_seconds: number;
  break_every_minutes: number;
  break_minutes: number;
  published: boolean;
  publish_at: string | null;
  results_posted_at: string | null;
  results_final_at: string | null;
}

/** What comp_public(slug) returns. */
export interface CompPublic {
  id: string;
  slug: string;
  title: string;
  venue: string;
  starts_on: string;
  ends_on: string;
  entries_open: boolean;
  start_order: "ap_asc" | "ap_desc" | "draw";
  depth_ap_margin: number;
  server_now: string;
  my_roles: StaffRole[];
  is_site_admin: boolean;
  sessions: CompSession[];
}

export interface StartRow {
  session_id: string;
  entry_id: string;
  lane: number;
  ot: string;
  name: string;
  gender: "F" | "M" | null;
  ap: number;
  judged: boolean;
}

export interface ResultRow {
  session_id: string;
  entry_id: string;
  name: string;
  gender: "F" | "M" | null;
  ap: number;
  rp: number | null;
  points: number;
  card: "white" | "yellow" | "red";
  penalties: string[];
  place: number;
  final: boolean;
  protest_open: boolean;
}

export interface Entry {
  id: string;
  competition_id: string;
  user_id: string | null;
  name: string;
  gender: "F" | "M" | null;
  status: "pending" | "cleared" | "withdrawn";
  check_age: boolean;
  check_aida_member: boolean;
  medical_valid_until: string | null;
  check_comp_form: boolean;
  check_medication: boolean;
  organiser_note: string;
}

export interface ApRow {
  session_id: string;
  entry_id: string;
  ap: number;
  pb: number | null;
  recent_best: number | null;
  updated_at: string;
}

export interface Protest {
  id: string;
  session_id: string;
  entry_id: string;
  reason: string;
  filed_at: string;
  fee_paid: boolean;
  decision: "upheld" | "rejected" | null;
  decision_note: string;
}

export function hasRole(c: CompPublic | null, roles: StaffRole[]): boolean {
  if (!c) return false;
  return c.is_site_admin || c.my_roles.some((r) => roles.includes(r));
}

// ---------------------------------------------------------------- units

/** Seconds -> "5:35". */
export function formatSeconds(s: number): string {
  const whole = Math.floor(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** A performance in its discipline's unit: "5:35" for STA, "100 m" otherwise. */
export function formatPerf(d: Discipline, v: number | null): string {
  if (v === null || v === undefined) return "—";
  return kindOf(d) === "static" ? formatSeconds(Number(v)) : `${Number(v)} m`;
}

/**
 * Parse what someone typed into a performance field. STA takes "5:35" or a
 * bare number of seconds; the rest take metres. Null if it does not parse.
 */
export function parsePerf(d: Discipline, raw: string): number | null {
  const t = raw.trim().replace(",", ".");
  if (!t) return null;
  if (kindOf(d) === "static") {
    const m = /^(\d{1,2})[:'.](\d{1,2})$/.exec(t);
    if (m) {
      const sec = Number(m[2]);
      return sec < 60 ? Number(m[1]) * 60 + sec : null;
    }
  }
  const n = Number(t.replace(/\s*m$/i, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function perfPlaceholder(d: Discipline): string {
  return kindOf(d) === "static" ? "m:ss, e.g. 5:30" : "metres";
}

// ---------------------------------------------------------------- time (IST)

const TZ = "Asia/Kolkata";

export function fmtDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

export function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
}

export function fmtDateRange(a: string, b: string): string {
  const f = (s: string) => new Date(`${s}T00:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
  return a === b ? f(a) : `${f(a)} – ${f(b)}`;
}

/** ISO instant -> value for <input type="datetime-local">, in IST. */
export function toIstInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600_000);
  return d.toISOString().slice(0, 16);
}

/** <input type="datetime-local"> value, read as IST -> ISO instant. */
export function fromIstInput(v: string): string | null {
  if (!v) return null;
  const d = new Date(`${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Supabase errors carry the RAISE text; show it as a sentence. */
export function errText(e: { message?: string } | null | undefined): string {
  const m = e?.message ?? "Something went wrong.";
  return m.charAt(0).toUpperCase() + m.slice(1);
}

export const CARD_COLOR: Record<ResultRow["card"], string> = {
  white: "#e8edf5",
  yellow: "#f5c84c",
  red: "#ff716c",
};
