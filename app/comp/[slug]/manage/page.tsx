"use client";

import { use, useCallback, useEffect, useState } from "react";
import CompShell, { Panel } from "@/components/comp/CompShell";
import ManageEntries from "@/components/comp/ManageEntries";
import ManageSetup from "@/components/comp/ManageSetup";
import ManageStaff from "@/components/comp/ManageStaff";
import ManageStartLists, { type StartAdmin } from "@/components/comp/ManageStartLists";
import { useComp, useNow } from "@/components/comp/useComp";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { hasRole, ORGANISER_ROLES, type ApRow, type Entry } from "@/lib/competition";

type Tab = "setup" | "staff" | "athletes" | "lists";
const TABS: { id: Tab; label: string }[] = [
  { id: "setup", label: "Setup & sessions" },
  { id: "staff", label: "Staff" },
  { id: "athletes", label: "Athletes" },
  { id: "lists", label: "APs, start lists & results" },
];

/** Organisers (and site admins / the president). The database enforces this too. */
export default function ManagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const d = useComp(slug);
  const now = useNow(15_000);
  const [tab, setTab] = useState<Tab>("lists");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [aps, setAps] = useState<ApRow[]>([]);
  const [starts, setStarts] = useState<StartAdmin[]>([]);
  const [judged, setJudged] = useState<Record<string, number>>({});
  const allowed = hasRole(d.comp, ORGANISER_ROLES);
  const compId = d.comp?.id;
  const { reload } = d;

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !compId || !allowed) return;
    const [e, a, s, r] = await Promise.all([
      supabase.from("competition_entries").select("*").eq("competition_id", compId).order("name"),
      supabase.from("competition_aps").select("*, competition_sessions!inner(competition_id)").eq("competition_sessions.competition_id", compId),
      supabase.from("competition_starts").select("session_id, entry_id, lane, ot, competition_sessions!inner(competition_id)").eq("competition_sessions.competition_id", compId),
      supabase.from("competition_results").select("session_id, competition_sessions!inner(competition_id)").eq("competition_sessions.competition_id", compId),
    ]);
    setEntries((e.data as Entry[]) ?? []);
    setAps((a.data as ApRow[]) ?? []);
    setStarts((s.data as StartAdmin[]) ?? []);
    const counts: Record<string, number> = {};
    for (const row of (r.data as { session_id: string }[]) ?? []) counts[row.session_id] = (counts[row.session_id] ?? 0) + 1;
    setJudged(counts);
  }, [compId, allowed]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads remote data
    void load();
  }, [load]);

  const refresh = useCallback(async () => { await reload(); await load(); }, [reload, load]);

  return (
    <CompShell comp={d.comp} tab="manage" loading={d.loading} notFound={d.notFound} error={d.error} wide>
      {!allowed ? (
        <Panel><p className="font-body text-on-surface-variant">Only this competition&apos;s organisers can open this page.</p></Panel>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="font-label text-[11px] uppercase tracking-wider px-3 py-2"
                style={t.id === tab ? { color: "#060e1b", background: "var(--fai-accent)" } : { color: "#a3abbd", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                {t.label}
              </button>
            ))}
          </div>
          {tab === "setup" && <ManageSetup comp={d.comp!} onChange={refresh} />}
          {tab === "staff" && <ManageStaff comp={d.comp!} />}
          {tab === "athletes" && <ManageEntries comp={d.comp!} entries={entries} onChange={load} />}
          {tab === "lists" && <ManageStartLists comp={d.comp!} entries={entries} aps={aps} starts={starts} judgedCount={judged} now={now} onChange={refresh} />}
        </>
      )}
    </CompShell>
  );
}
