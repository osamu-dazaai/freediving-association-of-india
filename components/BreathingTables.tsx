"use client";

import { useState, useEffect, useRef, useCallback } from "react";

type TableType = "co2" | "o2";

interface Round {
  round: number;
  holdSecs: number;
  recoverySecs: number;
}

function parseMmSs(raw: string): number | null {
  const cleaned = raw.trim().replace(/[^0-9:]/g, "");
  const parts = cleaned.split(":");
  if (parts.length === 2) {
    const m = parseInt(parts[0], 10);
    const s = parseInt(parts[1], 10);
    if (!isNaN(m) && !isNaN(s) && s < 60) return m * 60 + s;
  }
  if (parts.length === 1 && cleaned !== "") {
    const n = parseInt(cleaned, 10);
    if (!isNaN(n)) return n;
  }
  return null;
}

function fmtSecs(s: number): string {
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

function generateCo2Table(pbSecs: number): Round[] {
  const holdSecs = Math.round(pbSecs * 0.6);
  const rounds: Round[] = [];
  for (let i = 0; i < 8; i++) {
    const recoverySecs = Math.max(30, holdSecs * 2 - i * 15);
    rounds.push({ round: i + 1, holdSecs, recoverySecs });
  }
  return rounds;
}

function generateO2Table(pbSecs: number): Round[] {
  const startHold = Math.round(pbSecs * 0.5);
  const recoverySecs = 120;
  const step = Math.round(pbSecs * 0.07);
  const rounds: Round[] = [];
  for (let i = 0; i < 8; i++) {
    rounds.push({ round: i + 1, holdSecs: startHold + i * step, recoverySecs });
  }
  return rounds;
}

type Phase = "idle" | "hold" | "recovery" | "done";

export default function BreathingTables() {
  const [pbInput, setPbInput] = useState("");
  const [tableType, setTableType] = useState<TableType>("co2");
  const [rounds, setRounds] = useState<Round[]>([]);
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState("");

  // Timer state
  const [running, setRunning] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleGenerate = () => {
    setError("");
    const pb = parseMmSs(pbInput);
    if (!pb || pb < 10) {
      setError("Enter a valid PB time, e.g. 2:30 or 150");
      return;
    }
    const table = tableType === "co2" ? generateCo2Table(pb) : generateO2Table(pb);
    setRounds(table);
    setGenerated(true);
    setRunning(false);
    setCurrentRound(0);
    setPhase("idle");
    clearTimer();
  };

  const startTimer = useCallback(() => {
    if (rounds.length === 0) return;
    setRunning(true);
    setCurrentRound(0);
    setPhase("hold");
    setTimeLeft(rounds[0].holdSecs);
  }, [rounds]);

  const stopTimer = () => {
    clearTimer();
    setRunning(false);
    setPhase("idle");
    setCurrentRound(0);
    setTimeLeft(0);
  };

  useEffect(() => {
    if (!running || phase === "idle" || phase === "done") return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          // Transition
          setPhase((p) => {
            if (p === "hold") {
              setCurrentRound((r) => {
                const nextRound = r;
                const recovery = rounds[nextRound]?.recoverySecs ?? 0;
                setTimeLeft(recovery);
                timerRef.current = setInterval(() => {
                  setTimeLeft((t) => {
                    if (t <= 1) {
                      clearInterval(timerRef.current!);
                      setCurrentRound((rr) => {
                        const next = rr + 1;
                        if (next >= rounds.length) {
                          setPhase("done");
                          setRunning(false);
                          return rr;
                        }
                        setPhase("hold");
                        setTimeLeft(rounds[next].holdSecs);
                        return next;
                      });
                      return 0;
                    }
                    return t - 1;
                  });
                }, 1000);
                return nextRound;
              });
              return "recovery";
            }
            return p;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current!);
  }, [running, phase, rounds]); // eslint-disable-line react-hooks/exhaustive-deps

  const phaseColor = phase === "hold" ? "#ff716c" : phase === "recovery" ? "#00F0FF" : "#a3abbd";
  const phaseLabel = phase === "hold" ? "HOLD" : phase === "recovery" ? "BREATHE" : phase === "done" ? "DONE" : "";

  return (
    <section className="px-6 max-w-4xl mx-auto">
      {/* Input card */}
      <div className="glass neon-border p-8 mb-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Generate Your Table</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
              Your PB Static Hold
            </label>
            <input
              className="fai-input w-full"
              placeholder="e.g. 2:30"
              value={pbInput}
              onChange={(e) => { setPbInput(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            />
            {error && <p className="font-body text-xs mt-1" style={{ color: "#ff716c" }}>{error}</p>}
          </div>
          <div>
            <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
              Table Type
            </label>
            <div className="flex gap-2 h-10">
              {(["co2", "o2"] as TableType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTableType(t)}
                  className="flex-1 font-label text-xs uppercase tracking-wider rounded transition-all"
                  style={{
                    background: tableType === t ? "#00F0FF" : "rgba(0,240,255,0.06)",
                    color: tableType === t ? "#060e1b" : "#a3abbd",
                    border: `1px solid ${tableType === t ? "#00F0FF" : "rgba(0,240,255,0.2)"}`,
                    fontWeight: tableType === t ? 700 : 400,
                  }}
                >
                  {t.toUpperCase()} Table
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <button onClick={handleGenerate} className="fai-btn w-full">
              Generate
            </button>
          </div>
        </div>
      </div>

      {generated && rounds.length > 0 && (
        <>
          {/* Live timer */}
          {running || phase === "done" ? (
            <div
              className="glass neon-border p-8 mb-8 text-center"
              style={{ borderColor: phaseColor + "60" }}
            >
              {phase === "done" ? (
                <>
                  <div className="font-headline text-4xl font-black text-on-surface mb-2">Session Complete</div>
                  <p className="font-body text-on-surface-variant mb-4">Well done. Rest 5–10 minutes before your next session.</p>
                  <button onClick={stopTimer} className="fai-btn-ghost">Reset</button>
                </>
              ) : (
                <>
                  <div className="font-label text-xs uppercase tracking-[0.3em] mb-2" style={{ color: phaseColor }}>
                    Round {currentRound + 1} of {rounds.length} — {phaseLabel}
                  </div>
                  <div
                    className="font-headline text-8xl font-black mb-4 tabular-nums"
                    style={{ color: phaseColor }}
                  >
                    {fmtSecs(timeLeft)}
                  </div>
                  <p className="font-body text-sm text-on-surface-variant mb-6">
                    {phase === "hold" ? `Hold for ${fmtSecs(rounds[currentRound]?.holdSecs ?? 0)}` : `Breathe for ${fmtSecs(rounds[currentRound]?.recoverySecs ?? 0)}`}
                  </p>
                  <button onClick={stopTimer} className="fai-btn-ghost">Stop</button>
                </>
              )}
            </div>
          ) : (
            <div className="flex justify-between items-center mb-4 px-1">
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                {tableType === "co2" ? "CO₂" : "O₂"} Table — {rounds.length} Rounds
              </h2>
              <button onClick={startTimer} className="fai-btn">
                Start Timer
              </button>
            </div>
          )}

          {/* Table grid */}
          {!running && phase !== "done" && (
            <div className="space-y-2 mb-8">
              {/* Header */}
              <div className="grid grid-cols-4 px-4">
                {["Round", "Hold", "Recovery", "Total"].map((h) => (
                  <span key={h} className="font-label text-xs uppercase tracking-wider" style={{ color: "#a3abbd" }}>
                    {h}
                  </span>
                ))}
              </div>
              {rounds.map((r) => (
                <div
                  key={r.round}
                  className="grid grid-cols-4 glass neon-border px-4 py-3 items-center"
                  style={{ borderRadius: 8 }}
                >
                  <span className="font-headline text-base font-bold text-on-surface">
                    #{r.round}
                  </span>
                  <span className="font-body text-sm font-medium" style={{ color: "#ff716c" }}>
                    {fmtSecs(r.holdSecs)}
                  </span>
                  <span className="font-body text-sm font-medium" style={{ color: "#00F0FF" }}>
                    {fmtSecs(r.recoverySecs)}
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">
                    {fmtSecs(r.holdSecs + r.recoverySecs)}
                  </span>
                </div>
              ))}
              {/* Summary */}
              <div className="grid grid-cols-4 px-4 py-3 mt-2" style={{ borderTop: "1px solid rgba(0,240,255,0.1)" }}>
                <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant col-span-3">
                  Total Session Time
                </span>
                <span className="font-body text-sm font-bold text-on-surface">
                  {fmtSecs(rounds.reduce((acc, r) => acc + r.holdSecs + r.recoverySecs, 0))}
                </span>
              </div>
            </div>
          )}

          {/* Safety reminder */}
          <div
            className="p-4 flex items-start gap-3"
            style={{
              background: "rgba(255,90,90,0.06)",
              border: "1px solid rgba(255,90,90,0.25)",
              borderRadius: 8,
            }}
          >
            <span className="material-symbols-outlined text-xl mt-0.5 flex-shrink-0" style={{ color: "#ff716c", fontVariationSettings: "'FILL' 1" }}>
              warning
            </span>
            <p className="font-body text-xs text-on-surface-variant leading-relaxed">
              <strong style={{ color: "#ff716c" }}>Safety:</strong> Never perform breath-hold exercises alone in water. Dry statics (on land) are safe to do solo. Always train in water with a trained buddy watching. If you feel dizzy or lightheaded, breathe immediately and stop the session.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
