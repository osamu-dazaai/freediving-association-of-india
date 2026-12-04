"use client";

import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

export interface Election {
  id: string;
  title: string;
  description: string;
  options: string[];
  seats: string[];
  ends_at: string;
}

interface ResultRow {
  choice: string;
  votes: number;
  place: number;
  turnout: number;
  electorate: number;
}

function timeLeft(endsAt: string): string {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return "Closed";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

/**
 * Who fills which seat. Seats go in rank order. Whenever candidates share a
 * place, every seat that place reaches is marked tied for the committee.
 */
function assignSeats(rows: ResultRow[], seats: string[]) {
  const out: { seat: string; names: string[]; tied: boolean }[] = [];
  let filled = 0;
  const places = [...new Set(rows.map((r) => r.place))].sort((a, b) => a - b);
  for (const place of places) {
    if (filled >= seats.length) break;
    const names = rows.filter((r) => r.place === place && r.votes > 0).map((r) => r.choice);
    if (names.length === 0) break;
    if (names.length === 1) {
      out.push({ seat: seats[filled++], names, tied: false });
      continue;
    }
    // Several people share this place: every seat they span is undecided,
    // including which of them takes the higher one.
    const span = Math.min(names.length, seats.length - filled);
    for (let i = 0; i < span; i++) out.push({ seat: seats[filled++], names, tied: true });
  }
  return out;
}

export default function ElectionCard({
  election, eligible, voted, onVoted,
}: {
  election: Election;
  eligible: boolean;
  voted: boolean;
  onVoted: () => void;
}) {
  const [voting, setVoting]   = useState<string | null>(null);
  const [err, setErr]         = useState<string | null>(null);
  const [results, setResults] = useState<ResultRow[] | null>(null);
  const closed = new Date(election.ends_at) <= new Date();

  useEffect(() => {
    if (!closed || !isSupabaseConfigured) return;
    supabase
      .rpc("election_results", { p_poll_id: election.id })
      .then(({ data }) => setResults((data ?? []) as ResultRow[]));
  }, [closed, election.id]);

  const vote = async (choice: string) => {
    if (!isSupabaseConfigured) return;
    if (!window.confirm(`Vote for ${choice}?\n\nYou can vote only once and cannot change it afterwards. Your vote is secret.`)) return;
    setErr(null);
    setVoting(choice);
    const { error } = await supabase.rpc("cast_ballot", { p_poll_id: election.id, p_choice: choice });
    setVoting(null);
    if (error) { setErr(error.message); return; }
    onVoted();
  };

  const seated = results ? assignSeats(results, election.seats) : [];
  const turnout = results?.[0];

  return (
    <div className="glass neon-border p-6">
      <div className="flex items-start justify-between mb-2">
        <div>
          <span
            className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 inline-block mb-2"
            style={{ background: "rgba(101,175,255,0.1)", color: "var(--color-secondary)", border: "1px solid rgba(101,175,255,0.2)" }}
          >
            election · secret ballot
          </span>
          <h3 className="font-headline text-lg font-bold text-on-surface">{election.title}</h3>
        </div>
        <span
          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0 ml-3"
          style={{
            background: closed ? "rgba(57,71,95,0.4)" : "rgba(var(--fai-accent-rgb),0.08)",
            color: closed ? "#a3abbd" : "var(--fai-accent)",
            border: `1px solid ${closed ? "rgba(163,171,189,0.15)" : "rgba(var(--fai-accent-rgb),0.2)"}`,
          }}
        >
          {timeLeft(election.ends_at)}
        </span>
      </div>

      {election.description && (
        <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed">{election.description}</p>
      )}
      {election.seats.length > 0 && (
        <p className="font-body text-xs text-on-surface-variant mb-4">
          {election.seats.map((s, i) => `${i === 0 ? "Most votes" : `${i + 1}${i === 1 ? "nd" : i === 2 ? "rd" : "th"} most`}: ${s}`).join(" · ")}
        </p>
      )}

      {closed ? (
        results === null ? (
          <p className="font-body text-sm text-on-surface-variant">Loading results…</p>
        ) : (
          <div className="mt-3">
            {seated.length > 0 && (
              <div className="mb-4 flex flex-col gap-1">
                {seated.map((s, i) => (
                  <p key={i} className="font-body text-sm text-on-surface">
                    <span className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>{s.seat}: </span>
                    {s.tied ? `Tie between ${s.names.join(" and ")}. The committee decides.` : s.names[0]}
                  </p>
                ))}
              </div>
            )}
            {results.map((r) => (
              <div key={r.choice} className="flex justify-between font-body text-sm py-1" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <span className="text-on-surface">{r.place}. {r.choice}</span>
                <span className="font-label text-xs" style={{ color: "var(--fai-accent)" }}>{r.votes} vote{r.votes !== 1 ? "s" : ""}</span>
              </div>
            ))}
            {turnout && (
              <p className="font-label text-[10px] uppercase tracking-wider mt-3" style={{ color: "rgba(163,171,189,0.5)" }}>
                {turnout.turnout} of {turnout.electorate} eligible voters voted
              </p>
            )}
          </div>
        )
      ) : voted ? (
        <p className="font-body text-sm mt-3" style={{ color: "rgba(163,171,189,0.8)" }}>
          Your vote is recorded. It is secret: nobody, admins included, can see who you voted for. Results appear when voting closes.
        </p>
      ) : eligible ? (
        <div className="flex flex-col gap-2 mt-3">
          {election.options.map((opt) => (
            <button
              key={opt}
              onClick={() => vote(opt)}
              disabled={!!voting}
              className="w-full text-left px-4 py-3 font-body text-sm transition-all"
              style={{
                background: voting === opt ? "rgba(var(--fai-accent-rgb),0.15)" : "rgba(var(--fai-accent-rgb),0.04)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                color: "#dee8ff",
              }}
            >
              {voting === opt ? "Submitting…" : opt}
            </button>
          ))}
        </div>
      ) : (
        <p className="font-body text-xs mt-3" style={{ color: "rgba(163,171,189,0.5)" }}>
          Only the listed voters can vote in this election. Results appear when voting closes.
        </p>
      )}

      {err && <p className="font-body text-xs mt-3" style={{ color: "#ff716c" }}>{err}</p>}
    </div>
  );
}
