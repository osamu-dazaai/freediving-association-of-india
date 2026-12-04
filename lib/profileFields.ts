/** Field definitions shared by the profile editor and its helpers. */

export const ROLE_LABEL: Record<string, string> = {
  president:           "President",
  admin:               "Administrator",
  content_leader:      "Content Leader",
  foundational_member: "Foundational Member",
  instructor:          "Instructor",
  leader:              "Leader",
  member:              "Member",
};

export interface Discipline {
  key: string;
  label: string;
  unit: "time" | "metres";
  placeholder: string;
}

export const DISCIPLINES: Discipline[] = [
  { key: "STA",  label: "Static Apnea (STA)",           unit: "time",   placeholder: "e.g. 3:45" },
  { key: "DYN",  label: "Dynamic Monofin (DYN)",         unit: "metres", placeholder: "e.g. 100m" },
  { key: "DNF",  label: "Dynamic No Fins (DNF)",         unit: "metres", placeholder: "e.g. 45m" },
  { key: "DYNB", label: "Dynamic Bifins (DYNB)",         unit: "metres", placeholder: "e.g. 75m" },
  { key: "CWT",  label: "Constant Weight (CWT)",         unit: "metres", placeholder: "e.g. 25m" },
  { key: "CNF",  label: "CWT No Fins (CNF)",             unit: "metres", placeholder: "e.g. 15m" },
  { key: "FIM",  label: "Free Immersion (FIM)",          unit: "metres", placeholder: "e.g. 30m" },
];

export const DISC_COLOR: Record<string, string> = {
  STA: "#a78bfa", DYN: "#60a5fa", DNF: "#4ade80",
  DYNB: "#818cf8", CWT: "var(--fai-accent)", CNF: "#2dd4bf", FIM: "#fb923c",
};

export const CERT_AGENCIES = ["Molchanovs", "AIDA", "SSI", "PADI", "Other"] as const;
export const CERT_LEVELS: Record<string, string[]> = {
  Molchanovs: ["Wave 1", "Wave 2", "Wave 3", "Wave 4", "Instructor"],
  AIDA:       ["1★", "2★", "3★", "4★", "Instructor Trainee", "Instructor"],
  SSI:        ["Level 1", "Level 2", "Level 3", "Instructor"],
  PADI:       ["Freediver", "Advanced Freediver", "Master Freediver", "Instructor"],
  Other:      ["Beginner", "Intermediate", "Advanced", "Instructor"],
};

export function parseCert(cert: string): { agency: string; level: string } {
  for (const a of CERT_AGENCIES) {
    if (cert.startsWith(a)) return { agency: a, level: cert.slice(a.length).trim() };
  }
  return { agency: "", level: cert };
}

export function staToMmSs(val: string): { min: string; sec: string } {
  const m = val.match(/^(\d+):(\d{1,2})$/);
  if (m) return { min: m[1], sec: m[2].padStart(2, "0") };
  return { min: "", sec: "" };
}

export interface ProfileData {
  full_name:      string;
  bio:            string;
  location:       string;
  certifications: string;
  instagram:      string;
}

export type PBs = Record<string, string>;

export interface PbHistoryEntry {
  id: string;
  discipline: string;
  value: string;
  created_at: string;
}

export function initialsOf(name: string | null | undefined, fallback = "?"): string {
  const n = (name ?? "").trim();
  if (!n) return fallback;
  return n.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}
