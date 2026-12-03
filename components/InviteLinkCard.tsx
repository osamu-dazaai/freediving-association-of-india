"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { InviteKind } from "@/lib/invites";

interface Invite {
  token: string;
  expires_at: string;
  uses: number;
}

const LINK_DAYS = 14;

function inviteUrl(kind: InviteKind, token: string): string {
  return `${window.location.origin}/join/${kind}?invite=${token}`;
}

/** The one live invite link of a kind: create, copy, replace, turn off. */
export default function InviteLinkCard({ kind }: { kind: InviteKind }) {
  const [invite, setInvite] = useState<Invite | null>(null);
  const [busy, setBusy]     = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data } = await supabase
      .from("invites")
      .select("token, expires_at, uses")
      .eq("kind", kind)
      .is("revoked_at", null)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1);
    setInvite(((data ?? []) as Invite[])[0] ?? null);
  }, [kind]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { load(); }, [load]);

  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setBusy(true);
    setError(null);
    const { error: err } = await fn();
    setBusy(false);
    if (err) setError(err.message);
    else await load();
  };

  const newLink = () => {
    if (invite && !window.confirm("Make a new link? The current one stops working.")) return;
    run(() => supabase.rpc("create_invite", { p_kind: kind, p_days: LINK_DAYS }));
  };
  const revoke = () => {
    if (!window.confirm("Turn the link off? Nobody else can use it to join.")) return;
    run(() => supabase.rpc("revoke_invites", { p_kind: kind }));
  };
  const copy = async () => {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(inviteUrl(kind, invite.token));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy. Select the link and copy it by hand.");
    }
  };

  return (
    <div className="mb-6">
      <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Invite link</p>
      {invite ? (
        <>
          <input readOnly value={inviteUrl(kind, invite.token)} className="fai-input text-xs w-full mb-2" onFocus={(e) => e.target.select()} />
          <p className="font-body text-xs text-on-surface-variant mb-3">
            Works until {new Date(invite.expires_at).toLocaleDateString()} · used {invite.uses} time{invite.uses !== 1 ? "s" : ""}
          </p>
          <div className="flex gap-2 flex-wrap">
            <button onClick={copy} className="btn-primary text-xs py-2 px-4">{copied ? "Copied" : "Copy link"}</button>
            <button onClick={newLink} disabled={busy} className="btn-outline text-xs py-2 px-4">New link</button>
            <button onClick={revoke} disabled={busy} className="text-xs py-2 px-4 font-label uppercase tracking-wider" style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}>Turn off</button>
          </div>
        </>
      ) : (
        <button onClick={newLink} disabled={busy} className="btn-primary text-xs py-2 px-4">
          {busy ? "Creating…" : `Create a link (works ${LINK_DAYS} days)`}
        </button>
      )}
      {error && <p className="font-body text-sm mt-2" style={{ color: "#ff716c" }}>{error}</p>}
    </div>
  );
}
