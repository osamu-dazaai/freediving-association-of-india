"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Poll {
  id: string;
  title: string;
  description: string;
  type: "poll" | "election";
  options: string[];
  ends_at: string;
  created_at: string;
  created_by: string;
}

interface VoteMap {
  [pollId: string]: string; // option the user voted for
}

interface TallyMap {
  [pollId: string]: { [option: string]: number };
}

function isClosed(poll: Poll) {
  return new Date(poll.ends_at) <= new Date();
}

function timeLeft(poll: Poll) {
  const diff = new Date(poll.ends_at).getTime() - Date.now();
  if (diff <= 0) return "Closed";
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

// ── Create Poll Modal ────────────────────────────────────────────────────────
function CreatePollModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { user } = useAuth();
  const [title, setTitle]       = useState("");
  const [description, setDesc]  = useState("");
  const [type, setType]         = useState<"poll" | "election">("poll");
  const [options, setOptions]   = useState(["", ""]);
  const [endsAt, setEndsAt]     = useState("");
  const [saving, setSaving]     = useState(false);
  const [err, setErr]           = useState<string | null>(null);

  const addOption = () => setOptions((o) => [...o, ""]);
  const removeOption = (i: number) => setOptions((o) => o.filter((_, idx) => idx !== i));
  const setOption = (i: number, v: string) => setOptions((o) => o.map((x, idx) => idx === i ? v : x));

  const handleCreate = async () => {
    if (!user || !isSupabaseConfigured) return;
    const filled = options.filter(o => o.trim());
    if (!title.trim() || filled.length < 2 || !endsAt) {
      setErr("Title, at least 2 options, and end date are required.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("polls").insert({
      title: title.trim(),
      description: description.trim(),
      type,
      options: filled,
      ends_at: new Date(endsAt).toISOString(),
      created_by: user.id,
    });
    setSaving(false);
    if (error) { setErr(error.message); return; }
    onCreated();
    onClose();
  };

  // Min datetime: now + 5 min, fixed when the form opens
  const [minDateTime] = useState(() => new Date(Date.now() + 5 * 60000).toISOString().slice(0, 16));

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 px-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="glass neon-border w-full max-w-lg p-8 flex flex-col gap-5 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-xl font-bold text-on-surface">New Poll / Election</h2>
          <button onClick={onClose} className="material-symbols-outlined text-on-surface-variant hover:text-on-surface">close</button>
        </div>

        {/* Type toggle */}
        <div className="flex gap-2">
          {(["poll", "election"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className="px-4 py-2 font-label text-xs uppercase tracking-wider transition-all"
              style={{
                background: type === t ? "#00F0FF" : "rgba(57,71,95,0.38)",
                color: type === t ? "#003640" : "#a3abbd",
                border: "1px solid rgba(0,240,255,0.2)",
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="fai-input text-sm" placeholder="What are we deciding?" />
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Description (optional)</label>
          <textarea value={description} onChange={e => setDesc(e.target.value)} className="fai-input text-sm" style={{ minHeight: 72, resize: "vertical" }} placeholder="Context or instructions…" />
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Options</label>
          <div className="flex flex-col gap-2">
            {options.map((o, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="text" value={o}
                  onChange={e => setOption(i, e.target.value)}
                  className="fai-input text-sm flex-1"
                  placeholder={`Option ${i + 1}`}
                />
                {options.length > 2 && (
                  <button onClick={() => removeOption(i)} className="material-symbols-outlined text-sm" style={{ color: "#ff716c" }}>remove_circle</button>
                )}
              </div>
            ))}
            <button
              onClick={addOption}
              className="font-label text-xs uppercase tracking-wider text-left mt-1"
              style={{ color: "#00F0FF" }}
            >
              + Add option
            </button>
          </div>
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Closes at</label>
          <input type="datetime-local" value={endsAt} min={minDateTime} onChange={e => setEndsAt(e.target.value)} className="fai-input text-sm" />
        </div>

        {err && <p className="font-body text-xs" style={{ color: "#ff716c" }}>{err}</p>}

        <div className="flex gap-3 justify-end">
          <button onClick={onClose} className="font-label text-xs uppercase tracking-wider px-4 py-2" style={{ color: "#a3abbd", border: "1px solid rgba(163,171,189,0.2)" }}>Cancel</button>
          <button onClick={handleCreate} disabled={saving} className="btn-primary text-xs py-2 px-5">{saving ? "Creating…" : "Create"}</button>
        </div>
      </div>
    </div>
  );
}

// ── Results bar ──────────────────────────────────────────────────────────────
function ResultBar({ option, count, total, chosen }: { option: string; count: number; total: number; chosen: boolean }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="font-body text-sm text-on-surface flex items-center gap-1.5">
          {chosen && <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF", fontVariationSettings: "'FILL' 1" }}>check_circle</span>}
          {option}
        </span>
        <span className="font-label text-xs" style={{ color: "#00F0FF" }}>{pct}% · {count}</span>
      </div>
      <div style={{ height: 4, background: "rgba(0,240,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: chosen ? "#00F0FF" : "rgba(0,240,255,0.35)", borderRadius: 2, transition: "width 0.5s ease" }} />
      </div>
    </div>
  );
}

// ── Poll card ────────────────────────────────────────────────────────────────
function PollCard({
  poll, myVote, tally, canVote, showResults, onVote,
}: {
  poll: Poll;
  myVote: string | undefined;
  tally: { [opt: string]: number } | undefined;
  canVote: boolean;
  showResults: boolean;
  onVote: (pollId: string, choice: string) => void;
}) {
  const [voting, setVoting] = useState<string | null>(null);
  const closed = isClosed(poll);
  const total  = tally ? Object.values(tally).reduce((a, b) => a + b, 0) : 0;

  const handleVote = async (option: string) => {
    setVoting(option);
    await onVote(poll.id, option);
    setVoting(null);
  };

  return (
    <div className="glass neon-border p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div>
          <span
            className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 inline-block mb-2"
            style={{
              background: poll.type === "election" ? "rgba(101,175,255,0.1)" : "rgba(0,240,255,0.08)",
              color: poll.type === "election" ? "#65afff" : "#00F0FF",
              border: `1px solid ${poll.type === "election" ? "rgba(101,175,255,0.2)" : "rgba(0,240,255,0.15)"}`,
            }}
          >
            {poll.type}
          </span>
          <h3 className="font-headline text-lg font-bold text-on-surface">{poll.title}</h3>
        </div>
        <span
          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0 ml-3"
          style={{
            background: closed ? "rgba(57,71,95,0.4)" : "rgba(0,240,255,0.08)",
            color: closed ? "#a3abbd" : "#00F0FF",
            border: `1px solid ${closed ? "rgba(163,171,189,0.15)" : "rgba(0,240,255,0.2)"}`,
          }}
        >
          {timeLeft(poll)}
        </span>
      </div>

      {poll.description && (
        <p className="font-body text-sm text-on-surface-variant mb-4 leading-relaxed">{poll.description}</p>
      )}

      {/* Results view */}
      {showResults && tally ? (
        <div className="mt-3">
          {poll.options.map((opt) => (
            <ResultBar key={opt} option={opt} count={tally[opt] ?? 0} total={total} chosen={myVote === opt} />
          ))}
          <p className="font-label text-[10px] uppercase tracking-wider mt-3" style={{ color: "rgba(163,171,189,0.5)" }}>
            {total} vote{total !== 1 ? "s" : ""} total
          </p>
        </div>
      ) : canVote && !myVote && !closed ? (
        /* Voting buttons */
        <div className="flex flex-col gap-2 mt-3">
          {poll.options.map((opt) => (
            <button
              key={opt}
              onClick={() => handleVote(opt)}
              disabled={!!voting}
              className="w-full text-left px-4 py-3 font-body text-sm transition-all"
              style={{
                background: voting === opt ? "rgba(0,240,255,0.15)" : "rgba(0,240,255,0.04)",
                border: "1px solid rgba(0,240,255,0.2)",
                color: "#dee8ff",
              }}
            >
              {voting === opt ? "Submitting…" : opt}
            </button>
          ))}
        </div>
      ) : myVote && !showResults ? (
        <p className="font-body text-sm mt-3" style={{ color: "rgba(163,171,189,0.6)" }}>
          You voted: <span style={{ color: "#00F0FF" }}>{myVote}</span>. Results visible after the poll closes.
        </p>
      ) : !canVote && !closed ? (
        <p className="font-body text-xs mt-3" style={{ color: "rgba(163,171,189,0.4)" }}>
          Voting is open to foundational members.
        </p>
      ) : null}
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function AssemblyPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [polls, setPolls]           = useState<Poll[]>([]);
  const [myVotes, setMyVotes]       = useState<VoteMap>({});
  const [tally, setTally]           = useState<TallyMap>({});
  const [fetching, setFetching]     = useState(isSupabaseConfigured);
  const [showModal, setShowModal]   = useState(false);

  const canAccess = role === "admin" || role === "president" || role === "foundational_member";
  const canCreate = role === "admin" || role === "president";
  const canVote   = role === "admin" || role === "president" || role === "foundational_member";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  const load = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;

    const [{ data: pollData }, { data: voteData }, { data: tallyData }] = await Promise.all([
      supabase.from("polls").select("*").order("created_at", { ascending: false }),
      supabase.from("poll_votes").select("poll_id, choice").eq("voter_id", user.id),
      // Totals only: members can read their own ballot, never anyone else's.
      supabase.rpc("poll_tally"),
    ]);

    setPolls((pollData ?? []) as Poll[]);

    const vm: VoteMap = {};
    for (const v of voteData ?? []) vm[v.poll_id] = v.choice;
    setMyVotes(vm);

    const tm: TallyMap = {};
    for (const v of (tallyData ?? []) as { poll_id: string; choice: string; votes: number }[]) {
      if (!tm[v.poll_id]) tm[v.poll_id] = {};
      tm[v.poll_id][v.choice] = Number(v.votes);
    }
    setTally(tm);
    setFetching(false);
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { load(); }, [load]);

  const handleVote = async (pollId: string, choice: string) => {
    if (!user || !isSupabaseConfigured) return;
    const { error } = await supabase.from("poll_votes").insert({ poll_id: pollId, voter_id: user.id, choice });
    if (!error) {
      setMyVotes((v) => ({ ...v, [pollId]: choice }));
      setTally((t) => ({
        ...t,
        [pollId]: { ...(t[pollId] ?? {}), [choice]: ((t[pollId]?.[choice]) ?? 0) + 1 },
      }));
    }
  };

  if (loading || !user || !canAccess) return null;

  const open   = polls.filter((p) => !isClosed(p));
  const closed = polls.filter((p) =>  isClosed(p));

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      {showModal && (
        <CreatePollModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setFetching(true); load(); }}
        />
      )}

      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="block font-label text-xs uppercase tracking-[0.3em] mb-2" style={{ color: "#00F0FF" }}>
            FAI Governance
          </span>
          <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">Assembly</h1>
        </div>
        {canCreate && (
          <button onClick={() => setShowModal(true)} className="btn-primary text-sm py-3 px-6">
            + New Poll
          </button>
        )}
      </div>

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading…</p>
      ) : polls.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">
            {canCreate ? "No polls yet. Create the first one." : "No polls or elections have been posted yet."}
          </p>
        </div>
      ) : (
        <>
          {open.length > 0 && (
            <section className="mb-12">
              <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Open</h2>
              <div className="flex flex-col gap-6">
                {open.map((poll) => {
                  const myVote    = myVotes[poll.id];
                  // foundational_member sees results only after voting
                  const showRes   = canVote ? !!myVote : false;
                  return (
                    <PollCard
                      key={poll.id}
                      poll={poll}
                      myVote={myVote}
                      tally={tally[poll.id]}
                      canVote={canVote}
                      showResults={showRes}
                      onVote={handleVote}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {closed.length > 0 && (
            <section>
              <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Closed</h2>
              <div className="flex flex-col gap-6">
                {closed.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll}
                    myVote={myVotes[poll.id]}
                    tally={tally[poll.id]}
                    canVote={false}
                    showResults={true}
                    onVote={handleVote}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
