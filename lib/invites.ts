import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Invite links (/join/<kind>?invite=...) have to survive sign-up: email
 * confirmation and Google sign-in both land on other pages, and neither
 * carries the link through. So the join page remembers the invite (and, for
 * instructors, the details they entered) in this browser, and AuthContext
 * redeems it the first time someone is signed in.
 */
export const INVITE_KINDS = ["safety", "instructor", "judge"] as const;
export type InviteKind = (typeof INVITE_KINDS)[number];
export type InviteStatus = "pending" | "approved";

export const AGENCIES = ["Molchanovs", "AIDA", "SSI", "PADI", "Apnea Total"] as const;
export interface InstructorDetails {
  agency: (typeof AGENCIES)[number];
  location: string;
  whatsapp: string;
}

export const JUDGE_LEVELS = ["AIDA National Judge", "AIDA International Judge"] as const;
export interface JudgeDetails {
  level: (typeof JUDGE_LEVELS)[number];
  location: string;
}

export type InviteDetails = InstructorDetails | JudgeDetails;

/** Kinds whose link files an application with details; the rest need only an account. */
export const needsDetails = (kind: InviteKind): boolean => kind === "instructor" || kind === "judge";

interface Remembered {
  token: string;
  kind: InviteKind;
  details?: InviteDetails;
}

const KEY = "fai_invite";

/**
 * One person can be a safety, a judge and an instructor, and may open all
 * three links before they have an account — so one invite is kept per kind,
 * and a newer link of the same kind replaces the older one.
 */
function readRemembered(): Remembered[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  // Before 2026-12-04 a single invite object was stored here.
  const list = Array.isArray(parsed) ? parsed : [parsed];
  return list.filter((i): i is Remembered =>
    !!i && typeof i === "object" && typeof (i as Remembered).token === "string"
    && (INVITE_KINDS as readonly string[]).includes((i as Remembered).kind));
}

export function rememberInvite(invite: Remembered): void {
  try {
    const others = readRemembered().filter((i) => i.kind !== invite.kind);
    localStorage.setItem(KEY, JSON.stringify([...others, invite]));
  } catch { /* storage blocked: the page redeems directly instead */ }
}

function takeInvites(): Remembered[] {
  try {
    const list = readRemembered();
    localStorage.removeItem(KEY);
    return list;
  } catch {
    try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
    return [];
  }
}

export async function redeemInvite(
  token: string, kind: InviteKind, details?: InviteDetails,
): Promise<{ status?: InviteStatus; error?: string }> {
  if (!isSupabaseConfigured) return { error: "Not configured" };
  const { data, error } = await supabase.rpc("redeem_invite", {
    p_token: token, p_kind: kind, p_details: details ?? {},
  });
  if (error) return { error: error.message };
  return { status: data as InviteStatus };
}

/** Called once a session exists; redeems every invite remembered in this browser. */
export async function redeemRememberedInvite(): Promise<void> {
  // An application without details cannot be redeemed; the person finishes
  // it by reopening the link while signed in. One failing (say, an expired
  // link) must not stop the others.
  const ready = takeInvites().filter((i) => !needsDetails(i.kind) || i.details);
  await Promise.allSettled(ready.map((i) => redeemInvite(i.token, i.kind, i.details)));
}
