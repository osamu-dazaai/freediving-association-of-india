import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Invite links (/join/<kind>?invite=...) have to survive sign-up: email
 * confirmation and Google sign-in both land on other pages, and neither
 * carries the link through. So the join page remembers the invite (and, for
 * instructors, the details they entered) in this browser, and AuthContext
 * redeems it the first time someone is signed in.
 */
export const INVITE_KINDS = ["safety", "instructor"] as const;
export type InviteKind = (typeof INVITE_KINDS)[number];
export type InviteStatus = "pending" | "approved";

export const AGENCIES = ["Molchanovs", "AIDA", "SSI", "PADI"] as const;
export interface InstructorDetails {
  agency: (typeof AGENCIES)[number];
  location: string;
  whatsapp: string;
}

interface Remembered {
  token: string;
  kind: InviteKind;
  details?: InstructorDetails;
}

const KEY = "fai_invite";

export function rememberInvite(invite: Remembered): void {
  try { localStorage.setItem(KEY, JSON.stringify(invite)); } catch { /* storage blocked: the page redeems directly instead */ }
}

function takeInvite(): Remembered | null {
  try {
    const raw = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    return raw ? (JSON.parse(raw) as Remembered) : null;
  } catch {
    return null;
  }
}

export async function redeemInvite(
  token: string, kind: InviteKind, details?: InstructorDetails,
): Promise<{ status?: InviteStatus; error?: string }> {
  if (!isSupabaseConfigured) return { error: "Not configured" };
  const { data, error } = await supabase.rpc("redeem_invite", {
    p_token: token, p_kind: kind, p_details: details ?? {},
  });
  if (error) return { error: error.message };
  return { status: data as InviteStatus };
}

/** Called once a session exists; does nothing unless an invite was remembered. */
export async function redeemRememberedInvite(): Promise<void> {
  const invite = takeInvite();
  // An instructor invite without details cannot be redeemed; the person
  // finishes it by reopening the link while signed in.
  if (!invite || (invite.kind === "instructor" && !invite.details)) return;
  await redeemInvite(invite.token, invite.kind, invite.details);
}
