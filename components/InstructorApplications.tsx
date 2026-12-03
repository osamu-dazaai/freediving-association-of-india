"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import InviteLinkCard from "@/components/InviteLinkCard";

interface Application {
  user_id: string;
  agency: string;
  location: string;
  whatsapp: string;
  created_at: string;
}

interface Applicant extends Application {
  full_name: string | null;
  email: string | null;
}

interface Listing {
  id: string;
  name: string;
  location: string;
}

const NEW_LISTING = "new";

const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

/**
 * Admin panel: the instructor invite link, and approving applicants. Approval
 * links them to an unclaimed directory listing or creates one from what they
 * entered, and makes a plain member an instructor.
 */
export default function InstructorApplications({ onApproved }: { onApproved?: () => void }) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [listings, setListings]     = useState<Listing[]>([]);
  const [choice, setChoice]         = useState<Record<string, string>>({});
  const [busy, setBusy]             = useState<string | null>(null);
  const [error, setError]           = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const [{ data: apps, error: err }, { data: free }] = await Promise.all([
      supabase.from("instructor_applications").select("user_id, agency, location, whatsapp, created_at").order("created_at"),
      supabase.from("instructors").select("id, name, location").is("user_id", null).order("name"),
    ]);
    if (err) { setError(err.message); return; }
    const appRows = (apps ?? []) as Application[];
    const ids = appRows.map((a) => a.user_id);
    const { data: people } = ids.length
      ? await supabase.from("profiles").select("id, full_name, email").in("id", ids)
      : { data: [] };
    const byId = new Map(((people ?? []) as { id: string; full_name: string | null; email: string | null }[]).map((p) => [p.id, p]));
    const rows = appRows.map((a) => ({ ...a, full_name: byId.get(a.user_id)?.full_name ?? null, email: byId.get(a.user_id)?.email ?? null }));
    const freeListings = (free ?? []) as Listing[];
    setApplicants(rows);
    setListings(freeListings);
    // Pre-select an unclaimed listing with the same name, if there is one.
    setChoice((prev) => {
      const next = { ...prev };
      for (const r of rows) {
        if (next[r.user_id]) continue;
        next[r.user_id] = freeListings.find((l) => norm(l.name) === norm(r.full_name))?.id ?? NEW_LISTING;
      }
      return next;
    });
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { load(); }, [load]);

  const act = async (userId: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setBusy(userId);
    setError(null);
    const { error: err } = await fn();
    setBusy(null);
    if (err) { setError(err.message); return; }
    await load();
    onApproved?.();
  };

  const approve = (a: Applicant) => {
    const listing = choice[a.user_id] ?? NEW_LISTING;
    act(a.user_id, () => supabase.rpc("approve_instructor", {
      p_user: a.user_id,
      p_listing: listing === NEW_LISTING ? null : listing,
    }));
  };
  const reject = (a: Applicant) => {
    if (!window.confirm(`Reject ${a.full_name || a.email || "this application"}?`)) return;
    act(a.user_id, () => supabase.rpc("reject_instructor", { p_user: a.user_id }));
  };

  return (
    <section className="glass neon-border p-6 mb-10">
      <h2 className="font-headline text-xl font-bold text-on-surface mb-1">Instructor applications</h2>
      <p className="font-body text-sm text-on-surface-variant mb-5 leading-relaxed">
        Share the link with instructors. Anyone who applies through it waits here until you approve them. Approving
        links them to their directory listing (or creates one from their details) and lets them publish courses.
      </p>

      <InviteLinkCard kind="instructor" />

      {error && <p className="font-body text-sm mb-4" style={{ color: "#ff716c" }}>{error}</p>}

      <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Waiting for approval ({applicants.length})</p>
      {applicants.length === 0 ? (
        <p className="font-body text-sm text-on-surface-variant">Nobody waiting.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {applicants.map((a) => (
            <div key={a.user_id} className="py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              <p className="font-body text-sm text-on-surface">{a.full_name || "No name on profile"}</p>
              <p className="font-body text-xs text-on-surface-variant mb-2">
                {[a.email, a.agency, a.location, a.whatsapp].filter(Boolean).join(" · ")}
              </p>
              <div className="flex gap-2 flex-wrap items-center">
                <select
                  value={choice[a.user_id] ?? NEW_LISTING}
                  onChange={(e) => setChoice((c) => ({ ...c, [a.user_id]: e.target.value }))}
                  className="fai-input text-xs py-1.5 px-2"
                  style={{ maxWidth: 260 }}
                >
                  <option value={NEW_LISTING}>Create a new directory listing</option>
                  {listings.map((l) => (
                    <option key={l.id} value={l.id}>Link to existing: {l.name} ({l.location})</option>
                  ))}
                </select>
                <button onClick={() => approve(a)} disabled={busy === a.user_id} className="btn-primary text-xs py-1.5 px-3">Approve</button>
                <button onClick={() => reject(a)} disabled={busy === a.user_id} className="text-xs py-1.5 px-3 font-label uppercase tracking-wider" style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
