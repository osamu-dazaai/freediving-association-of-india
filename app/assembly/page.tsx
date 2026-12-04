"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CreatePollModal from "@/components/CreatePollModal";
import ElectionCard from "@/components/ElectionCard";

interface Poll {
  id: string;
  title: string;
  description: string;
  type: "poll" | "election";
  options: string[];
  seats: string[];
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

// ── Results bar ──────────────────────────────────────────────────────────────
function ResultBar({ option, count, total, chosen }: { option: string; count: number; total: number; chosen: boolean }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="font-body text-sm text-on-surface flex items-center gap-1.5">
          {chosen && <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}>check_circle</span>}
          {option}
        </span>
        <span className="font-label text-xs" style={{ color: "var(--fai-accent)" }}>{pct}% · {count}</span>
      </div>
      <div style={{ height: 4, background: "rgba(var(--fai-accent-rgb),0.08)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: chosen ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.35)", borderRadius: 2, transition: "width 0.5s ease" }} />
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
              background: poll.type === "election" ? "rgba(101,175,255,0.1)" : "rgba(var(--fai-accent-rgb),0.08)",
              color: poll.type === "election" ? "var(--color-secondary)" : "var(--fai-accent)",
              border: `1px solid ${poll.type === "election" ? "rgba(101,175,255,0.2)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
            }}
          >
            {poll.type}
          </span>
          <h3 className="font-headline text-lg font-bold text-on-surface">{poll.title}</h3>
        </div>
        <span
          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0 ml-3"
          style={{
            background: closed ? "rgba(57,71,95,0.4)" : "rgba(var(--fai-accent-rgb),0.08)",
            color: closed ? "#a3abbd" : "var(--fai-accent)",
            border: `1px solid ${closed ? "rgba(163,171,189,0.15)" : "rgba(var(--fai-accent-rgb),0.2)"}`,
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
                background: voting === opt ? "rgba(var(--fai-accent-rgb),0.15)" : "rgba(var(--fai-accent-rgb),0.04)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                color: "#dee8ff",
              }}
            >
              {voting === opt ? "Submitting…" : opt}
            </button>
          ))}
        </div>
      ) : myVote && !showResults ? (
        <p className="font-body text-sm mt-3" style={{ color: "rgba(163,171,189,0.6)" }}>
          You voted: <span style={{ color: "var(--fai-accent)" }}>{myVote}</span>. Results visible after the poll closes.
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
  // Elections you are on the voter list for, and those you have voted in.
  // Only your own rows are readable (RLS); what you voted for is never stored.
  const [eligibleIds, setEligibleIds] = useState<Set<string>>(new Set());
  const [votedIds, setVotedIds]       = useState<Set<string>>(new Set());

  const roleAccess = role === "admin" || role === "president" || role === "foundational_member";
  // Listed voters reach the page for their election whatever their role.
  const canAccess = roleAccess || eligibleIds.size > 0;
  const canCreate = role === "admin" || role === "president";
  const canVote   = roleAccess;

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !fetching && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess, fetching]);

  const load = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;

    const [{ data: pollData }, { data: voteData }, { data: tallyData }, { data: electorate }, { data: receipts }] = await Promise.all([
      supabase.from("polls").select("*").order("created_at", { ascending: false }),
      supabase.from("poll_votes").select("poll_id, choice").eq("voter_id", user.id),
      // Totals only: members can read their own ballot, never anyone else's.
      supabase.rpc("poll_tally"),
      supabase.from("poll_electorate").select("poll_id").eq("user_id", user.id),
      supabase.from("poll_receipts").select("poll_id").eq("voter_id", user.id),
    ]);

    setEligibleIds(new Set((electorate ?? []).map((e: { poll_id: string }) => e.poll_id)));
    setVotedIds(new Set((receipts ?? []).map((r: { poll_id: string }) => r.poll_id)));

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

  // Whether a plain member may enter depends on the voter list, so wait for it.
  if (loading || !user || (!fetching && !canAccess)) return null;

  const open   = polls.filter((p) => !isClosed(p));
  const closed = polls.filter((p) =>  isClosed(p));

  const renderElection = (poll: Poll) => (
    <ElectionCard
      key={poll.id}
      election={poll}
      eligible={eligibleIds.has(poll.id)}
      voted={votedIds.has(poll.id)}
      onVoted={() => setVotedIds((s) => new Set(s).add(poll.id))}
    />
  );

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
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
            FAI Governance
          </span>
          <h1 className="font-headline text-5xl font-bold tracking-tight text-on-surface">Assembly</h1>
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
                  if (poll.type === "election") return renderElection(poll);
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
                {closed.map((poll) => poll.type === "election" ? renderElection(poll) : (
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
