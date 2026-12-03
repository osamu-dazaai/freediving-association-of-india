import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * A safety invite link has to survive sign-up: email confirmation and Google
 * sign-in both land on other pages, and neither carries the link through. So
 * /join/safety remembers the token in this browser, and AuthContext redeems
 * it the first time someone is signed in.
 */
const KEY = "fai_safety_invite";

export type SafetyStatus = "pending" | "approved";

export function rememberSafetyInvite(token: string): void {
  try { localStorage.setItem(KEY, token); } catch { /* storage blocked: the page redeems directly instead */ }
}

function takeSafetyInvite(): string | null {
  try {
    const token = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    return token;
  } catch {
    return null;
  }
}

export async function redeemSafetyInvite(token: string): Promise<{ status?: SafetyStatus; error?: string }> {
  if (!isSupabaseConfigured) return { error: "Not configured" };
  const { data, error } = await supabase.rpc("redeem_safety_invite", { p_token: token });
  if (error) return { error: error.message };
  return { status: data as SafetyStatus };
}

/** Called once a session exists; does nothing unless a link was remembered. */
export async function redeemRememberedSafetyInvite(): Promise<void> {
  const token = takeSafetyInvite();
  if (token) await redeemSafetyInvite(token);
}
