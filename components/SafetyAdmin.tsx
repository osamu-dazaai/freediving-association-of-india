"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import InviteLinkCard from "@/components/InviteLinkCard";

interface Person {
  id: string;
  full_name: string | null;
  email: string | null;
  safety_status: "pending" | "approved" | null;
}

/** Admin panel: the safety invite link, and approving who used it. */
export default function SafetyAdmin() {
  const [people, setPeople]   = useState<Person[]>([]);
  const [busy, setBusy]       = useState<string | null>(null);
  const [error, setError]     = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data: ppl, error: err } = await supabase
      .from("profiles")
      .select("id, full_name, email, safety_status")
      .not("safety_status", "is", null)
      .order("full_name");
    if (err) setError(err.message);
    setPeople((ppl ?? []) as Person[]);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { load(); }, [load]);

  // Dashboard links land here with #<id>; the panel renders after auth
  // loads, too late for the browser's own jump, so scroll once it exists.
  useEffect(() => {
    if (window.location.hash === `#safeties`) document.getElementById("safeties")?.scrollIntoView({ block: "start" });
  }, []);

  const run = async (key: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setBusy(key);
    setError(null);
    const { error: err } = await fn();
    setBusy(null);
    if (err) setError(err.message);
    else await load();
  };

  const setStatus = (p: Person, status: "approved" | null) => {
    const name = p.full_name || p.email || "this person";
    if (status === null && !window.confirm(`Remove ${name} from the safeties?`)) return;
    run(p.id, () => supabase.rpc("set_safety_status", { p_user: p.id, p_status: status }));
  };

  const pending  = people.filter((p) => p.safety_status === "pending");
  const approved = people.filter((p) => p.safety_status === "approved");
  const label = (p: Person) => p.full_name || p.email || "Unnamed member";

  return (
    <section id="safeties" className="glass neon-border p-6 mb-10 scroll-mt-28">
      <h2 className="font-headline text-xl font-bold text-on-surface mb-1">Safeties</h2>
      <p className="font-body text-sm text-on-surface-variant mb-5 leading-relaxed">
        Share the link with the safeties. Anyone who signs up or signs in through it waits here until you approve
        them, because a shared link can be forwarded. Only approved safeties show the badge and can be picked as
        voters in an election.
      </p>

      <InviteLinkCard kind="safety" />

      {error && <p className="font-body text-sm mb-4" style={{ color: "#ff716c" }}>{error}</p>}

      <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Waiting for approval ({pending.length})</p>
      {pending.length === 0 ? (
        <p className="font-body text-sm text-on-surface-variant mb-6">Nobody waiting.</p>
      ) : (
        <div className="flex flex-col gap-2 mb-6">
          {pending.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="min-w-0">
                <p className="font-body text-sm text-on-surface truncate">{label(p)}</p>
                {p.email && <p className="font-body text-xs text-on-surface-variant truncate">{p.email}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => setStatus(p, "approved")} disabled={busy === p.id} className="btn-primary text-xs py-1.5 px-3">Approve</button>
                <button onClick={() => setStatus(p, null)} disabled={busy === p.id} className="text-xs py-1.5 px-3 font-label uppercase tracking-wider" style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Approved safeties ({approved.length})</p>
      {approved.length === 0 ? (
        <p className="font-body text-sm text-on-surface-variant">None yet.</p>
      ) : (
        <div className="flex flex-col gap-1">
          {approved.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 py-1.5">
              <p className="font-body text-sm text-on-surface truncate">
                {label(p)} {p.email && <span className="text-xs text-on-surface-variant">{p.email}</span>}
              </p>
              <button onClick={() => setStatus(p, null)} disabled={busy === p.id} className="text-xs font-label uppercase tracking-wider shrink-0" style={{ color: "#a3abbd" }}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
