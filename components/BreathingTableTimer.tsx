"use client";

/* eslint-disable react-hooks/purity -- every Date.now()/Math.random() here runs in a click handler or a
   requestAnimationFrame callback (tick → advancePhase), never during render; the rule cannot see that. */

import { withAlpha } from "@/lib/color";
import { useState, useEffect, useRef } from "react";
import { saveSession, type HoldResult } from "@/utils/breathingTableHistory";

const BREATHUP_S = 10;
const HOOK_DURATION_S = 12;
const HOOK_CYCLE_S = 4;

type Phase = "breathup" | "hold" | "rest" | "done";

export interface TableSet { hold_s: number; rest_s: number; }

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}

function coachNote(holdsCompleted: number, totalSets: number, isO2: boolean) {
  const pct = holdsCompleted / totalSets;
  if (pct === 1) return {
    headline: "Perfect Session",
    body: isO2
      ? "Full O₂ table completed. Oxygen efficiency building. Rest tomorrow before the next high-intensity session."
      : "All holds completed. CO₂ tolerance building — rest 24–48 h before the next table to let adaptation set in.",
    color: "#4ade80",
  };
  if (pct >= 0.75) return {
    headline: "Strong Session",
    body: `${holdsCompleted}/${totalSets} holds. Nearly clean. Push for the full table next time.`,
    color: "var(--fai-accent)",
  };
  if (pct >= 0.5) return {
    headline: "Good Stimulus",
    body: `${holdsCompleted}/${totalSets} holds. Even partial tables build tolerance. Rest fully before the next session.`,
    color: "#f97316",
  };
  return {
    headline: "Hard Day",
    body: "Tough session — that happens. Rest fully, stay hydrated, and return fresher.",
    color: "#ff716c",
  };
}

export default function BreathingTableTimer({
  sets,
  protocolName,
  isO2,
  onExit,
}: {
  sets: TableSet[];
  protocolName: string;
  isO2: boolean;
  onExit: () => void;
}) {
  const totalSets = sets.length;

  const [phase, setPhase] = useState<Phase>("breathup");
  const [setIdx, setSetIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATHUP_S);
  const [running, setRunning] = useState(false);
  const [holdResults, setHoldResults] = useState<HoldResult[]>([]);
  const [contractions, setContractions] = useState(0);
  const [sessionTime, setSessionTime] = useState(0);

  const startRef = useRef<number | null>(null);
  const durationRef = useRef(BREATHUP_S);
  const phaseRef = useRef<Phase>("breathup");
  const setIdxRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const holdResultsRef = useRef<HoldResult[]>([]);
  const sessionStartRef = useRef<number | null>(null);
  const skipRef = useRef(false);
  const cxRef = useRef(0);

  function advancePhase() {
    const cur = phaseRef.current;
    const idx = setIdxRef.current;

    if (cur === "breathup") {
      const dur = sets[idx].hold_s;
      phaseRef.current = "hold";
      durationRef.current = dur;
      startRef.current = Date.now();
      cxRef.current = 0;
      setContractions(0);
      setPhase("hold");
      setSecondsLeft(dur);
      rafRef.current = requestAnimationFrame(tick);

    } else if (cur === "hold") {
      const completed = !skipRef.current;
      skipRef.current = false;
      const result: HoldResult = {
        completed,
        hold_s: sets[idx].hold_s,
        contractions: cxRef.current,
      };
      holdResultsRef.current = [...holdResultsRef.current, result];
      setHoldResults([...holdResultsRef.current]);

      const isLast = idx >= totalSets - 1;
      if (isLast) {
        const elapsed = sessionStartRef.current
          ? Math.floor((Date.now() - sessionStartRef.current) / 1000)
          : 0;
        setSessionTime(elapsed);
        phaseRef.current = "done";
        setPhase("done");
        setRunning(false);

        // Persist to localStorage
        const results = holdResultsRef.current;
        const holdsCompleted = results.filter((h) => h.completed).length;
        const totalHoldTime = results.filter((h) => h.completed).reduce((s, h) => s + h.hold_s, 0);
        saveSession({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          date: new Date().toISOString(),
          protocolName,
          isO2,
          holdsCompleted,
          totalSets,
          totalHoldTime,
          sessionTime: elapsed,
          holdResults: results,
        });
        return;
      }

      const dur = sets[idx].rest_s;
      phaseRef.current = "rest";
      durationRef.current = dur;
      startRef.current = Date.now();
      setPhase("rest");
      setSecondsLeft(dur);
      rafRef.current = requestAnimationFrame(tick);

    } else if (cur === "rest") {
      const nextIdx = idx + 1;
      setIdxRef.current = nextIdx;
      setSetIdx(nextIdx);
      phaseRef.current = "breathup";
      durationRef.current = BREATHUP_S;
      startRef.current = Date.now();
      setPhase("breathup");
      setSecondsLeft(BREATHUP_S);
      rafRef.current = requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (!startRef.current) return;
    const elapsed = (Date.now() - startRef.current) / 1000;
    const remaining = Math.max(0, durationRef.current - elapsed);
    setSecondsLeft(remaining);
    if (remaining <= 0) {
      advancePhase();
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  }

  useEffect(() => {
    if (running && phase !== "done") {
      if (!sessionStartRef.current) sessionStartRef.current = Date.now();
      startRef.current = Date.now();
      rafRef.current = requestAnimationFrame(tick);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    }
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggleRun() {
    if (!running && phase !== "done") {
      startRef.current = Date.now();
      setRunning(true);
    } else {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setRunning(false);
    }
  }

  function saveAndExit() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const results = holdResultsRef.current;
    if (results.length > 0) {
      const holdsCompleted = results.filter((h) => h.completed).length;
      const totalHoldTime = results.filter((h) => h.completed).reduce((s, h) => s + h.hold_s, 0);
      const elapsed = sessionStartRef.current
        ? Math.floor((Date.now() - sessionStartRef.current) / 1000)
        : 0;
      saveSession({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: new Date().toISOString(),
        protocolName,
        isO2,
        holdsCompleted,
        totalSets,
        totalHoldTime,
        sessionTime: elapsed,
        holdResults: results,
      });
    }
    onExit();
  }

  function skipPhase() {
    if (phase === "hold") skipRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setTimeout(() => advancePhase(), 10);
  }

  function markContraction() {
    if (phase !== "hold") return;
    cxRef.current += 1;
    setContractions(cxRef.current);
  }

  const restElapsed = phase === "rest" && running ? durationRef.current - secondsLeft : 0;
  const inHookPhase = phase === "rest" && running && restElapsed < HOOK_DURATION_S;
  const hookNum = inHookPhase ? Math.min(3, Math.floor(restElapsed / HOOK_CYCLE_S) + 1) : 0;
  const hookSub = inHookPhase
    ? (restElapsed % HOOK_CYCLE_S < 1.5 ? "SHARP IN" : restElapsed % HOOK_CYCLE_S < 2.5 ? "HOLD" : "EXHALE")
    : null;

  const phaseColor = phase === "hold" ? "#ff716c" : phase === "rest" ? "var(--fai-accent)" : phase === "breathup" ? "#a3abbd" : "#4ade80";
  const phaseLabel = phase === "hold" ? "HOLD"
    : phase === "rest" ? (inHookPhase ? "HOOK BREATHE" : "RECOVER")
    : phase === "breathup" ? "BREATHE UP"
    : "DONE";

  if (phase === "done") {
    const holdsCompleted = holdResultsRef.current.filter((h) => h.completed).length;
    const totalHoldTime = holdResultsRef.current.filter((h) => h.completed).reduce((s, h) => s + h.hold_s, 0);
    const note = coachNote(holdsCompleted, totalSets, isO2);
    const withCx = holdResultsRef.current.filter((h) => h.contractions > 0);
    const avgFirstCx = withCx.length > 0
      ? Math.round(withCx.reduce((s, h) => s + (h.hold_s - h.contractions * 2), 0) / withCx.length)
      : null;
    const totalCx = holdResultsRef.current.reduce((s, h) => s + h.contractions, 0);

    return (
      <div className="glass neon-border p-8 text-center max-w-xl mx-auto">
        <span className="material-symbols-outlined text-5xl mb-4 block" style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}>
          check_circle
        </span>
        <div className="font-headline text-2xl font-bold text-on-surface mb-1">Session Complete</div>
        <div className="font-label text-xs uppercase tracking-widest mb-6" style={{ color: "var(--fai-accent)" }}>{protocolName}</div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: "Session Time", value: fmt(sessionTime) },
            { label: "Holds Done", value: `${holdsCompleted}/${totalSets}` },
            { label: "Hold Time", value: fmt(totalHoldTime) },
          ].map(({ label, value }) => (
            <div key={label} className="glass p-3" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
              <div className="font-headline text-xl font-bold text-on-surface">{value}</div>
              <div className="font-label text-[9px] uppercase tracking-widest mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Per-hold breakdown with contractions */}
        <div className="mb-5 text-left">
          <div className="font-label text-[9px] uppercase tracking-widest mb-3" style={{ color: "rgba(163,171,189,0.4)" }}>Hold Breakdown</div>
          <div className="grid gap-1.5">
            {holdResultsRef.current.map((h, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2"
                style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${h.completed ? "rgba(var(--fai-accent-rgb),0.12)" : "rgba(255,113,108,0.15)"}`, borderRadius: 6 }}>
                <span className="font-label text-[9px] font-bold w-5 text-center" style={{ color: h.completed ? "var(--fai-accent)" : "#ff716c" }}>{i + 1}</span>
                <span className="material-symbols-outlined text-xs" style={{ color: h.completed ? "var(--fai-accent)" : "#ff716c" }}>
                  {h.completed ? "check" : "close"}
                </span>
                <span className="font-headline text-xs font-bold text-on-surface">{fmt(h.hold_s)}</span>
                <span className="ml-auto font-body text-xs" style={{ color: h.contractions > 0 ? "#f97316" : "rgba(163,171,189,0.3)" }}>
                  {h.contractions > 0 ? `${h.contractions} cx` : "—"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Contraction summary */}
        {totalCx > 0 && (
          <div className="mb-5 p-4 text-left" style={{ background: "rgba(249,115,22,0.07)", border: "1px solid rgba(249,115,22,0.2)", borderRadius: 8 }}>
            <div className="font-label text-[9px] uppercase tracking-widest mb-2" style={{ color: "#f97316" }}>Contractions</div>
            <div className="flex gap-6">
              <div>
                <div className="font-headline text-lg font-bold" style={{ color: "#f97316" }}>{totalCx}</div>
                <div className="font-body text-[10px]" style={{ color: "rgba(163,171,189,0.5)" }}>total</div>
              </div>
              <div>
                <div className="font-headline text-lg font-bold" style={{ color: "#f97316" }}>{withCx.length}/{totalSets}</div>
                <div className="font-body text-[10px]" style={{ color: "rgba(163,171,189,0.5)" }}>holds w/ cx</div>
              </div>
            </div>
            <p className="font-body text-[10px] mt-2 leading-relaxed" style={{ color: "rgba(163,171,189,0.5)" }}>
              Track contractions across sessions to measure CO₂ tolerance improvement.
            </p>
          </div>
        )}

        <div className="p-4 mb-6 text-left" style={{ borderLeft: `3px solid ${note.color}`, background: "rgba(255,255,255,0.03)" }}>
          <div className="font-label text-xs uppercase tracking-widest mb-1" style={{ color: note.color }}>{note.headline}</div>
          <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(163,171,189,0.7)" }}>{note.body}</p>
        </div>

        <p className="font-body text-[10px] mb-4" style={{ color: "rgba(163,171,189,0.4)" }}>
          Session saved to history.
        </p>
        <button onClick={onExit} className="btn-primary text-sm px-8">Back to Protocols</button>
      </div>
    );
  }

  const currentSet = sets[setIdx];
  const nextSet = sets[setIdx + 1];
  const isLastSet = setIdx >= totalSets - 1;
  const progress = durationRef.current > 0 ? Math.min(1, 1 - (secondsLeft / durationRef.current)) : 0;

  return (
    <div className="glass neon-border p-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={saveAndExit} className="font-label text-xs uppercase tracking-wider" style={{ color: "rgba(163,171,189,0.5)" }}>
          ✕ Exit
        </button>
        <div className="font-label text-xs uppercase tracking-widest text-on-surface">{protocolName}</div>
        <div className="font-label text-xs" style={{ color: "rgba(163,171,189,0.5)" }}>
          SET {setIdx + 1}/{totalSets}
        </div>
      </div>

      {/* Per-set H/R progress chips */}
      <div className="flex justify-center gap-1 mb-6 flex-wrap">
        {sets.map((_, i) => {
          const done = i < setIdx;
          const current = i === setIdx;
          return (
            <div key={i} className="flex overflow-hidden"
              style={{ borderRadius: 4, border: current ? `1px solid ${withAlpha(phaseColor, "60")}` : "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
              <div className="w-5 h-5 flex items-center justify-center"
                style={{ background: done ? "rgba(var(--fai-accent-rgb),0.19)" : current && phase === "hold" ? "#ff716c" : current ? "#ff716c30" : "rgba(255,255,255,0.04)", fontSize: 7, fontWeight: 700, color: done || (current && phase === "hold") ? "#fff" : "rgba(163,171,189,0.3)" }}>
                H
              </div>
              <div className="w-5 h-5 flex items-center justify-center"
                style={{ background: done ? "rgba(var(--fai-accent-rgb),0.125)" : current && phase === "rest" ? "var(--fai-accent)" : current ? "rgba(var(--fai-accent-rgb),0.125)" : "rgba(255,255,255,0.04)", fontSize: 7, fontWeight: 700, color: done || (current && phase === "rest") ? "#fff" : "rgba(163,171,189,0.3)" }}>
                R
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="font-label text-sm uppercase tracking-[0.15em] font-bold" style={{ color: phaseColor }}>
          {phaseLabel}
        </span>
      </div>

      <div className="mb-4">
        <div className="w-full h-1 mb-4" style={{ background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
          <div className="h-full transition-all" style={{ width: `${progress * 100}%`, background: phaseColor, borderRadius: 2 }} />
        </div>
        <div className="text-center">
          <span className="font-headline font-bold tabular-nums" style={{ fontSize: "5rem", color: phaseColor, lineHeight: 1 }}>
            {fmt(secondsLeft)}
          </span>
          <div className="font-body text-xs mt-2" style={{ color: "rgba(163,171,189,0.5)" }}>
            {phase === "hold"
              ? `${fmt(currentSet.hold_s)} hold`
              : phase === "rest"
              ? `${fmt(currentSet.rest_s)} recovery`
              : "breathe up — relax completely"}
          </div>
        </div>
      </div>

      {inHookPhase && (
        <div className="flex items-center justify-center gap-3 mb-4 py-3"
          style={{ background: "rgba(var(--fai-accent-rgb),0.05)", border: "1px solid rgba(var(--fai-accent-rgb),0.15)", borderRadius: 8 }}>
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="w-6 h-6 rounded-full flex items-center justify-center font-headline text-xs font-bold"
                style={{ background: n <= hookNum ? "rgba(var(--fai-accent-rgb),0.2)" : "rgba(255,255,255,0.04)", color: n <= hookNum ? "var(--fai-accent)" : "rgba(163,171,189,0.3)", border: `1px solid ${n === hookNum ? "var(--fai-accent)" : "transparent"}` }}>
                {n}
              </div>
            ))}
          </div>
          <span className="font-label text-xs uppercase tracking-wider font-bold" style={{ color: "var(--fai-accent)" }}>{hookSub}</span>
          <span className="font-body text-[10px]" style={{ color: "rgba(163,171,189,0.4)" }}>hook breathe</span>
        </div>
      )}

      {running && phase === "hold" && (
        <button onClick={markContraction}
          className="w-full mb-4 py-3 flex items-center justify-center gap-3 transition-all active:scale-95"
          style={{ background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8 }}>
          <span className="font-headline text-xl font-bold" style={{ color: "#f97316", minWidth: "1.5rem" }}>{contractions > 0 ? contractions : ""}</span>
          <span className="font-label text-xs uppercase tracking-wider font-bold" style={{ color: "#f97316" }}>Tap on contraction</span>
        </button>
      )}

      <div className="text-center mb-5 h-5">
        {!isLastSet && nextSet ? (
          <span className="font-body text-xs" style={{ color: "rgba(163,171,189,0.5)" }}>
            Next: <span style={{ color: "#ff716c" }}>{fmt(nextSet.hold_s)}</span> hold ·{" "}
            <span style={{ color: "var(--fai-accent)" }}>{fmt(nextSet.rest_s)}</span> rest
          </span>
        ) : isLastSet ? (
          <span className="font-body text-xs" style={{ color: "rgba(163,171,189,0.4)" }}>Last set — finish strong</span>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 items-center">
        <button onClick={toggleRun}
          className="w-full py-4 font-label text-sm uppercase tracking-widest font-bold flex items-center justify-center gap-2"
          style={{ border: `1px solid ${phaseColor}`, background: running ? "transparent" : `${withAlpha(phaseColor, "18")}`, color: phaseColor, borderRadius: 10 }}>
          <span className="material-symbols-outlined text-lg">{running ? "pause" : "play_arrow"}</span>
          {running ? "Pause" : "Start"}
        </button>
        {running && (
          <div className="flex gap-3 w-full">
            <button onClick={skipPhase}
              className="flex-1 py-2.5 font-label text-xs uppercase tracking-wider flex items-center justify-center gap-1"
              style={{ border: `1px solid ${withAlpha(phaseColor, "40")}`, color: phaseColor, background: `${withAlpha(phaseColor, "0d")}`, borderRadius: 8 }}>
              <span className="material-symbols-outlined text-sm">skip_next</span>Skip
            </button>
            <button onClick={saveAndExit}
              className="flex-1 py-2.5 font-label text-xs uppercase tracking-wider flex items-center justify-center gap-1"
              style={{ border: "1px solid rgba(255,113,108,0.4)", color: "#ff716c", background: "rgba(255,113,108,0.06)", borderRadius: 8 }}>
              <span className="material-symbols-outlined text-sm">stop</span>End
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-5 overflow-x-auto pb-1">
        {sets.map((s, i) => (
          <div key={i} className="flex-shrink-0 flex flex-col items-center px-3 py-2"
            style={{ border: `1px solid ${i === setIdx ? `${withAlpha(phaseColor, "80")}` : "rgba(var(--fai-accent-rgb),0.1)"}`, borderRadius: 8, background: i === setIdx ? `${withAlpha(phaseColor, "10")}` : "rgba(255,255,255,0.02)", opacity: i < setIdx ? 0.3 : 1, minWidth: 52 }}>
            <span className="font-label text-[9px] font-bold mb-1" style={{ color: i === setIdx ? phaseColor : "rgba(163,171,189,0.4)" }}>{i + 1}</span>
            <span className="font-headline text-xs font-bold text-on-surface">{fmt(s.hold_s)}</span>
            <span className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>{fmt(s.rest_s)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
