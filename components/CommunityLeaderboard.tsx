"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type Discipline = "STA" | "DYN" | "DNF" | "DYNB" | "CWT" | "CNF";

interface LeaderboardEntry {
  id: string;
  user_id: string;
  display_name: string;
  discipline: Discipline;
  result: string;
  created_at: string;
}

const DISCIPLINES: Discipline[] = ["STA", "DYN", "DNF", "DYNB", "CWT", "CNF"];

const DISCIPLINE_META: Record<Discipline, { label: string; unit: string; placeholder: string }> = {
  STA:  { label: "Static Apnea (STA)",           unit: "time",   placeholder: "e.g. 4:30" },
  DYN:  { label: "Dynamic Monofin (DYN)",         unit: "metres", placeholder: "e.g. 100m" },
  DNF:  { label: "Dynamic No Fins (DNF)",         unit: "metres", placeholder: "e.g. 50m" },
  DYNB: { label: "Dynamic Bifins (DYNB)",         unit: "metres", placeholder: "e.g. 80m" },
  CWT:  { label: "Constant Weight (CWT)",         unit: "metres", placeholder: "e.g. 30m" },
  CNF:  { label: "Constant Weight No Fins (CNF)", unit: "metres", placeholder: "e.g. 20m" },
};

export default function CommunityLeaderboard() {
  const { user, role } = useAuth();
  const canManage = role === "leader" || role === "admin";

  const [active, setActive]     = useState<Discipline>("STA");
  const [entries, setEntries]   = useState<Record<Discipline, LeaderboardEntry[]>>({ STA: [], DYN: [], DNF: [], DYNB: [], CWT: [], CNF: [] });
  const [loading, setLoading]   = useState(isSupabaseConfigured);
  const [stats, setStats]       = useState<{ memberCount: number; totalPbs: number; topDiscipline: string } | null>(null);

  // form state
  const [editId, setEditId]           = useState<string | null>(null);
  const [formName, setFormName]       = useState("");
  const [formResult, setFormResult]   = useState("");
  const [submitting, setSubmitting]   = useState(false);
  const [submitMsg, setSubmitMsg]     = useState<string | null>(null);

  const fetchEntries = async () => {
    if (!isSupabaseConfigured) return;
    const all: Record<Discipline, LeaderboardEntry[]> = { STA: [], DYN: [], DNF: [], DYNB: [], CWT: [], CNF: [] };
    for (const d of DISCIPLINES) {
      const { data } = await supabase
        .from("community_records")
        .select("*")
        .eq("discipline", d)
        .order("result", { ascending: false })
        .limit(10);
      all[d] = data ?? [];
    }
    setEntries(all);

    // Community aggregate stats
    const [{ data: memberCount }, { count: totalPbs }] = await Promise.all([
      supabase.rpc("member_count"),
      supabase.from("pb_history").select("id", { count: "exact", head: true }),
    ]);

    // Top discipline by number of community_records entries
    let topDiscipline = "STA";
    let topCount = 0;
    for (const d of DISCIPLINES) {
      const { count } = await supabase
        .from("community_records")
        .select("id", { count: "exact", head: true })
        .eq("discipline", d);
      if ((count ?? 0) > topCount) { topCount = count ?? 0; topDiscipline = d; }
    }

    setStats({ memberCount: memberCount ?? 0, totalPbs: totalPbs ?? 0, topDiscipline });
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
    fetchEntries();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const resetForm = () => { setEditId(null); setFormName(""); setFormResult(""); setSubmitMsg(null); };

  const startEdit = (entry: LeaderboardEntry) => {
    setEditId(entry.id);
    setFormName(entry.display_name);
    setFormResult(entry.result);
    setSubmitMsg(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record?")) return;
    const { error } = await supabase.from("community_records").delete().eq("id", id);
    if (error) { setSubmitMsg(error.message); return; }
    await fetchEntries();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isSupabaseConfigured) return;
    setSubmitting(true);
    setSubmitMsg(null);

    let error;
    if (editId) {
      ({ error } = await supabase
        .from("community_records")
        .update({ display_name: formName, result: formResult })
        .eq("id", editId));
    } else {
      ({ error } = await supabase.from("community_records").insert({
        user_id: user.id,
        display_name: formName,
        discipline: active,
        result: formResult,
      }));
    }

    if (error) {
      setSubmitMsg(error.message);
    } else {
      setSubmitMsg(editId ? "Record updated!" : "Record added!");
      resetForm();
      await fetchEntries();
    }
    setSubmitting(false);
  };

  return (
    <section className="max-w-5xl mx-auto">
      {/* Community stats banner */}
      {stats && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Members", value: stats.memberCount.toLocaleString() },
            { label: "PBs Logged", value: stats.totalPbs.toLocaleString() },
            { label: "Top Discipline", value: stats.topDiscipline },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="glass text-center py-4 px-3"
              style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
            >
              <div className="font-headline text-xl font-bold" style={{ color: "var(--fai-accent)" }}>{value}</div>
              <div className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Discipline tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {DISCIPLINES.map((d) => (
          <button
            key={d}
            onClick={() => { setActive(d); resetForm(); }}
            className="px-6 py-3 font-headline font-bold text-sm uppercase tracking-wider transition-all"
            style={{
              background: active === d ? "var(--fai-accent)" : "rgba(57,71,95,0.38)",
              color:      active === d ? "#003640" : "#a3abbd",
              border:     `1px solid ${active === d ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.2)"}`,
            }}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Leaderboard table */}
        <div className="lg:col-span-2">
          <h3 className="font-headline text-lg font-bold text-on-surface mb-4">
            {DISCIPLINE_META[active].label} — Top 10
          </h3>

          {loading ? (
            <p className="font-body text-on-surface-variant">Loading…</p>
          ) : !isSupabaseConfigured ? (
            <div className="glass neon-border p-6 text-center">
              <p className="font-body text-sm text-on-surface-variant">
                Requires Supabase with <code className="text-primary">public.community_records</code> table.
              </p>
            </div>
          ) : entries[active].length === 0 ? (
            <div className="glass neon-border p-8 text-center">
              <p className="font-body text-on-surface-variant">No entries yet. Be the first!</p>
            </div>
          ) : (
            <div className="glass neon-border overflow-hidden">
              <div
                className="grid px-5 py-3"
                style={{
                  gridTemplateColumns: canManage ? "2rem 1fr auto auto auto" : "2rem 1fr auto auto",
                  borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)",
                }}
              >
                {["#", "Name", "Result", "Date", ...(canManage ? [""] : [])].map((h) => (
                  <span key={h} className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                    {h}
                  </span>
                ))}
              </div>
              {entries[active].map((entry, i) => (
                <div
                  key={entry.id}
                  className="rec-row grid px-5 py-3 items-center"
                  style={{
                    gridTemplateColumns: canManage ? "2rem 1fr auto auto auto" : "2rem 1fr auto auto",
                  }}
                >
                  <span className="font-headline text-sm font-bold" style={{ color: i === 0 ? "var(--fai-accent)" : "#a3abbd" }}>
                    {i + 1}
                  </span>
                  <Link
                    href={`/members/${entry.user_id}`}
                    className="font-body text-sm text-on-surface hover:text-primary transition-colors"
                  >
                    {entry.display_name}
                  </Link>
                  <span className="font-headline text-sm font-bold" style={{ color: "var(--fai-accent)" }}>
                    {entry.result}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant">
                    {new Date(entry.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                  </span>
                  {canManage && (
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => startEdit(entry)}
                        className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                        style={{ color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                        style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}
                      >
                        Del
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div>
          {canManage ? (
            <div className="glass neon-border p-6">
              <h3 className="font-headline text-lg font-bold text-on-surface mb-1">
                {editId ? "Edit Record" : "Add Record"}
              </h3>
              <p className="font-body text-xs text-on-surface-variant mb-4">
                {editId ? "Updating existing entry." : `Adding to ${DISCIPLINE_META[active].label}.`}
              </p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                    Diver Name
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="fai-input"
                    placeholder="Full name"
                    required
                  />
                </div>
                <div>
                  <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                    {DISCIPLINE_META[active].unit === "time" ? "Time" : "Distance"}
                  </label>
                  <input
                    type="text"
                    value={formResult}
                    onChange={(e) => setFormResult(e.target.value)}
                    className="fai-input"
                    placeholder={DISCIPLINE_META[editId ? active : active].placeholder}
                    required
                  />
                </div>
                {submitMsg && (
                  <p className="text-xs font-body" style={{ color: submitMsg.includes("!") ? "var(--fai-accent)" : "#ff716c" }}>
                    {submitMsg}
                  </p>
                )}
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary text-sm flex-1" disabled={submitting}>
                    {submitting ? "Saving…" : editId ? "Update" : "Add Record"}
                  </button>
                  {editId && (
                    <button type="button" onClick={resetForm} className="btn-outline text-sm px-4">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          ) : user ? (
            <div className="glass neon-border p-6 text-center">
              <span className="material-symbols-outlined text-3xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                person
              </span>
              <p className="font-body text-sm text-on-surface-variant mb-4">
                Log your personal bests in your profile. Leaders review and add standout performances to this leaderboard.
              </p>
              <a href="/profile" className="btn-primary text-sm">
                Update My Profile
              </a>
            </div>
          ) : (
            <div className="glass neon-border p-6 text-center">
              <p className="font-body text-sm text-on-surface-variant mb-4">
                Sign in to view your standing
              </p>
              <a href="/login" className="btn-primary text-sm">Sign In</a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
