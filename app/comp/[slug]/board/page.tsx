"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import CompShell, { Panel } from "@/components/comp/CompShell";
import { useComp, useNow } from "@/components/comp/useComp";
import { DISCIPLINE_NAMES, fmtTime, formatPerf, kindOf, type Discipline, type StartRow } from "@/lib/competition";

// The official countdown (AIDA 4.2.9). Keys are seconds before the OT;
// negative is after it.
const CALLS = new Map<number, string>([
  [120, "Two minutes"], [90, "One minute thirty"], [60, "One minute"], [30, "Thirty seconds"],
  [20, "Twenty"], [10, "Ten"], [5, "Five"], [4, "Four"], [3, "Three"], [2, "Two"], [1, "One"],
  [0, "Official top"],
  ...Array.from({ length: 10 }, (_, i) => [-(i + 1), `Plus ${i + 1}`] as [number, string]),
  [-20, "Plus twenty"],
  ...Array.from({ length: 6 }, (_, i) => [-(25 + i), `Plus ${25 + i}`] as [number, string]),
]);
// After +30 the board cannot tell a late athlete from one already under
// water, so it stops calling and moves on to the next OT in the lane; the
// judges call "start cancelled" (4.1.12.3).

/** Public: a screen per lane or line with the official countdown, optionally spoken. */
export default function BoardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const d = useComp(slug);
  const now = useNow(200, d.clockOffset);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [voice, setVoice] = useState(false);
  const spoken = useRef(new Set<string>());
  const { reload } = d;

  useEffect(() => {
    const t = setInterval(() => void reload(), 20_000);
    return () => clearInterval(t);
  }, [reload]);

  const published = d.comp?.sessions.filter((s) => s.published && !s.results_final_at) ?? [];
  const session = published.find((s) => s.id === sessionId) ?? published[0] ?? null;
  const rows = useMemo(() => (session ? d.starts.filter((r) => r.session_id === session.id) : []), [d.starts, session]);

  // Per lane, the athlete whose start is still ahead (or within the 30 s window).
  const lanes = useMemo(() => {
    const out = new Map<number, StartRow | null>();
    if (!session) return out;
    for (let l = 1; l <= session.lanes; l++) {
      const next = rows.filter((r) => r.lane === l && !r.judged && new Date(r.ot).getTime() + 32_000 > now)
        .sort((a, b) => a.ot.localeCompare(b.ot))[0] ?? null;
      out.set(l, next);
    }
    return out;
  }, [rows, session, now]);

  // Speak each call once per OT (athletes in the same series share one).
  useEffect(() => {
    if (!voice || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const ots = new Set([...lanes.values()].filter(Boolean).map((r) => r!.ot));
    for (const ot of ots) {
      const sec = Math.round((new Date(ot).getTime() - now) / 1000);
      const call = CALLS.get(sec);
      const key = `${ot}|${sec}`;
      if (call && !spoken.current.has(key)) {
        spoken.current.add(key);
        const u = new SpeechSynthesisUtterance(call);
        u.lang = "en-GB"; u.rate = 1.05;
        window.speechSynthesis.speak(u);
      }
    }
  }, [now, lanes, voice]);

  const upcoming = rows.filter((r) => !r.judged && new Date(r.ot).getTime() + 32_000 > now).slice(0, 8);

  return (
    <CompShell comp={d.comp} tab="board" loading={d.loading} notFound={d.notFound} error={d.error} wide>
      {!session ? (
        <Panel><p className="font-body text-on-surface-variant">No session is running: the board starts once a start list is published.</p></Panel>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {published.map((s) => (
              <button key={s.id} onClick={() => setSessionId(s.id)} className="font-label text-[11px] uppercase tracking-wider px-3 py-2"
                style={s.id === session.id ? { color: "#060e1b", background: "var(--fai-accent)" } : { color: "#a3abbd", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                {s.discipline} {s.label}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 font-body text-sm text-on-surface">
              <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} />
              Speak the countdown (announcer&apos;s device)
            </label>
          </div>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-3">
            {session.discipline} · {session.label || DISCIPLINE_NAMES[session.discipline]} · clock {fmtTime(new Date(now).toISOString())}:{String(new Date(now).getSeconds()).padStart(2, "0")}
          </p>
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${session.lanes > 2 ? 16 : 22}rem, 1fr))` }}>
            {[...lanes.entries()].map(([lane, r]) => <LaneCard key={lane} lane={lane} r={r} now={now} depth={kindOf(session.discipline) === "depth"} disc={session.discipline} />)}
          </div>
          <Panel title="Next up">
            {upcoming.length === 0 ? <p className="font-body text-sm text-on-surface-variant">Nobody left to start in this session.</p> : (
              <table className="w-full">
                <tbody>
                  {upcoming.map((r) => (
                    <tr key={r.entry_id} style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
                      <td className="font-body text-sm font-semibold text-on-surface py-2 pr-3">{fmtTime(r.ot)}</td>
                      <td className="font-body text-sm text-on-surface py-2 pr-3">{kindOf(session.discipline) === "depth" ? "Line" : "Lane"} {r.lane}</td>
                      <td className="font-body text-sm text-on-surface py-2 pr-3">{r.name}</td>
                      <td className="font-body text-sm text-on-surface-variant py-2">AP {formatPerf(session.discipline, r.ap)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </>
      )}
    </CompShell>
  );
}

/** Time to OT: m:ss within the hour, h:mm:ss within the day, then days and hours. */
function untilText(sec: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (sec < 3600) return `${Math.floor(sec / 60)}:${pad(sec % 60)}`;
  if (sec < 86_400) return `${Math.floor(sec / 3600)}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`;
  const d = Math.floor(sec / 86_400);
  return `${d}d ${Math.floor((sec % 86_400) / 3600)}h`;
}

function LaneCard({ lane, r, now, depth, disc }: { lane: number; r: StartRow | null; now: number; depth: boolean; disc: Discipline }) {
  if (!r) {
    return (
      <div className="glass neon-border p-6 mb-2">
        <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">{depth ? "Line" : "Lane"} {lane}</p>
        <p className="font-body text-on-surface-variant mt-4">Done</p>
      </div>
    );
  }
  const toOt = (new Date(r.ot).getTime() - now) / 1000;
  const before = toOt > 0;
  const abs = Math.abs(before ? Math.ceil(toOt) : Math.floor(toOt));
  const big = !before ? (abs === 0 ? "TOP" : `+${abs}`) : untilText(abs);
  const live = toOt <= 120 && toOt > -31;
  const color = !live ? "#e8edf5" : before ? "var(--fai-accent)" : abs > 10 && !depth ? "#f5c84c" : "#7ee0a1";
  const call = [...CALLS.entries()].find(([s]) => s === Math.round(toOt))?.[1];

  return (
    <div className="glass neon-border p-6 mb-2" style={live ? { borderColor: color } : undefined}>
      <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">{depth ? "Line" : "Lane"} {lane} · OT {fmtTime(r.ot)}</p>
      <p className="font-headline text-2xl font-bold text-on-surface mt-2">{r.name}</p>
      <p className="font-body text-sm text-on-surface-variant">AP {formatPerf(disc, r.ap)}</p>
      <p className="font-headline font-bold tabular-nums mt-4" style={{ fontSize: "clamp(3rem, 9vw, 6rem)", lineHeight: 1, color }}>
        {big}
      </p>
      <p className="font-label text-xs uppercase tracking-widest mt-2 h-4" style={{ color }}>
        {call ?? (live ? (before ? "Countdown" : "Start window") : "")}
      </p>
    </div>
  );
}
