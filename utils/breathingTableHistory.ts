const HISTORY_KEY = "fai_breath_history";
const MAX_SESSIONS = 50;

export interface HoldResult {
  completed: boolean;
  hold_s: number;
  contractions: number;
}

export interface SessionRecord {
  id: string;
  date: string; // ISO
  protocolName: string;
  isO2: boolean;
  holdsCompleted: number;
  totalSets: number;
  totalHoldTime: number;
  sessionTime: number;
  holdResults: HoldResult[];
}

export function loadHistory(): SessionRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as SessionRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveSession(record: SessionRecord): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadHistory();
    const updated = [record, ...existing].slice(0, MAX_SESSIONS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {}
}
