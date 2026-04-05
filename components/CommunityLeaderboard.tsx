"use client";

import { useEffect, useState, FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type Discipline = "STA" | "DYN" | "DNF";

interface LeaderboardEntry {
  id: string;
  user_id: string;
  display_name: string;
  discipline: Discipline;
  result: string;
  created_at: string;
}

const DISCIPLINES: Discipline[] = ["STA", "DYN", "DNF"];

const DISCIPLINE_META: Record<Discipline, { label: string; unit: string; placeholder: string }> = {
  STA: { label: "Static Apnea (STA)", unit: "time", placeholder: "e.g. 4:30" },
  DYN: { label: "Dynamic with Fins (DYN)", unit: "metres", placeholder: "e.g. 80m" },
  DNF: { label: "Dynamic No Fins (DNF)", unit: "metres", placeholder: "e.g. 50m" },
};

export default function CommunityLeaderboard() {
  const { user } = useAuth();
  const [active, setActive] = useState<Discipline>("STA");
  const [entries, setEntries] = useState<Record<Discipline, LeaderboardEntry[]>>({
    STA: [],
    DYN: [],
    DNF: [],
  });
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);

  const fetchEntries = async () => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    const all: Record<Discipline, LeaderboardEntry[]> = { STA: [], DYN: [], DNF: [] };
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
    setLoading(false);
  };

  useEffect(() => { fetchEntries(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isSupabaseConfigured) return;
    setSubmitting(true);
    setSubmitMsg(null);

    const { error } = await supabase.from("community_records").insert({
      user_id: user.id,
      display_name: displayName || (user.email?.split("@")[0] ?? "Diver"),
      discipline: active,
      result,
    });

    if (error) {
      setSubmitMsg(error.message);
    } else {
      setSubmitMsg("Personal best submitted!");
      setResult("");
      await fetchEntries();
    }
    setSubmitting(false);
  };

  return (
    <section className="max-w-5xl mx-auto">
      {/* Discipline tabs */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {DISCIPLINES.map((d) => (
          <button
            key={d}
            onClick={() => setActive(d)}
            className="px-6 py-3 font-headline font-bold text-sm uppercase tracking-wider transition-all"
            style={{
              background: active === d ? "#00F0FF" : "rgba(57,71,95,0.38)",
              color: active === d ? "#003640" : "#a3abbd",
              border: `1px solid ${active === d ? "#00F0FF" : "rgba(0,240,255,0.2)"}`,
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
                Requires Supabase with{" "}
                <code className="text-primary">public.community_records</code> table.
              </p>
            </div>
          ) : entries[active].length === 0 ? (
            <div className="glass neon-border p-8 text-center">
              <p className="font-body text-on-surface-variant">
                No entries yet. Be the first!
              </p>
            </div>
          ) : (
            <div className="glass neon-border overflow-hidden">
              <div
                className="grid grid-cols-4 px-5 py-3"
                style={{ borderBottom: "1px solid rgba(0,240,255,0.1)" }}
              >
                {["#", "Name", "Result", "Date"].map((h) => (
                  <span key={h} className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                    {h}
                  </span>
                ))}
              </div>
              {entries[active].map((entry, i) => (
                <div key={entry.id} className="rec-row grid grid-cols-4 px-5 py-3 items-center">
                  <span
                    className="font-headline text-sm font-bold"
                    style={{ color: i === 0 ? "#00F0FF" : "#a3abbd" }}
                  >
                    {i + 1}
                  </span>
                  <span className="font-body text-sm text-on-surface">{entry.display_name}</span>
                  <span className="font-headline text-sm font-black" style={{ color: "#00F0FF" }}>
                    {entry.result}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant">
                    {new Date(entry.created_at).toLocaleDateString("en-IN", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit PB */}
        <div>
          {user ? (
            <div className="glass neon-border p-6">
              <h3 className="font-headline text-lg font-bold text-on-surface mb-4">
                Submit Your PB
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="fai-input"
                    placeholder={user.email?.split("@")[0] ?? "Your name"}
                  />
                </div>
                <div>
                  <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                    {DISCIPLINE_META[active].unit === "time" ? "Time" : "Distance"}
                  </label>
                  <input
                    type="text"
                    value={result}
                    onChange={(e) => setResult(e.target.value)}
                    className="fai-input"
                    placeholder={DISCIPLINE_META[active].placeholder}
                    required
                  />
                </div>
                {submitMsg && (
                  <p
                    className="text-xs font-body"
                    style={{
                      color: submitMsg.includes("!") ? "#00F0FF" : "#ff716c",
                    }}
                  >
                    {submitMsg}
                  </p>
                )}
                <button
                  type="submit"
                  className="btn-primary w-full text-sm"
                  disabled={submitting}
                >
                  {submitting ? "Submitting…" : "Submit PB"}
                </button>
              </form>
            </div>
          ) : (
            <div className="glass neon-border p-6 text-center">
              <p className="font-body text-sm text-on-surface-variant mb-4">
                Sign in to submit your personal best
              </p>
              <a href="/login" className="btn-primary text-sm">
                Sign In
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
