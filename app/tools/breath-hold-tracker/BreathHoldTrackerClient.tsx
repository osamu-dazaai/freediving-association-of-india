"use client";

import { withAlpha } from "@/lib/color";
import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "fai_breath_hold_v1";

interface Session {
  id: string;
  date: string;
  holdMm: number;
  holdSs: number;
  restMin: number;
  notes: string;
  createdAt: number;
}

interface Stats {
  pb: number;
  count: number;
  weeklyAvg: number;
  recentTrend: number;
}

function holdToSecs(mm: number, ss: number): number {
  return mm * 60 + ss;
}

function secsToDisplay(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function computeStats(sessions: Session[]): Stats {
  if (sessions.length === 0) return { pb: 0, count: 0, weeklyAvg: 0, recentTrend: 0 };

  const allSecs = sessions.map((s) => holdToSecs(s.holdMm, s.holdSs));
  const pb = Math.max(...allSecs);
  const count = sessions.length;

  const now = Date.now();
  const weekMs = 7 * 24 * 3600 * 1000;
  const thisWeek = sessions.filter((s) => now - new Date(s.date).getTime() < weekMs);
  const weeklyAvg =
    thisWeek.length > 0
      ? Math.round(thisWeek.reduce((a, s) => a + holdToSecs(s.holdMm, s.holdSs), 0) / thisWeek.length)
      : 0;

  const recent = [...sessions].sort((a, b) => b.createdAt - a.createdAt).slice(0, 7);
  const older = [...sessions].sort((a, b) => b.createdAt - a.createdAt).slice(7, 14);
  const recentAvg =
    recent.length > 0
      ? recent.reduce((a, s) => a + holdToSecs(s.holdMm, s.holdSs), 0) / recent.length
      : 0;
  const olderAvg =
    older.length > 0
      ? older.reduce((a, s) => a + holdToSecs(s.holdMm, s.holdSs), 0) / older.length
      : recentAvg;
  const recentTrend = olderAvg > 0 ? Math.round(recentAvg - olderAvg) : 0;

  return { pb, count, weeklyAvg, recentTrend };
}

function SparklineChart({ sessions }: { sessions: Session[] }) {
  const last20 = [...sessions]
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-20);

  if (last20.length < 2) {
    return (
      <div
        className="flex items-center justify-center rounded-lg h-32"
        style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
      >
        <p className="font-body text-sm text-on-surface-variant">
          Log at least 2 sessions to see your chart
        </p>
      </div>
    );
  }

  const values = last20.map((s) => holdToSecs(s.holdMm, s.holdSs));
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const W = 600;
  const H = 120;
  const PAD = 12;
  const chartW = W - PAD * 2;
  const chartH = H - PAD * 2;

  const pts = values.map((v, i) => {
    const x = PAD + (i / (values.length - 1)) * chartW;
    const y = PAD + chartH - ((v - minVal) / range) * chartH;
    return { x, y, v };
  });

  const polyline = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const area =
    `M ${pts[0].x},${H - PAD} ` +
    pts.map((p) => `L ${p.x},${p.y}`).join(" ") +
    ` L ${pts[pts.length - 1].x},${H - PAD} Z`;

  return (
    <div
      className="rounded-lg p-4"
      style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="font-label text-xs uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>
          Last {last20.length} sessions
        </span>
        <span className="font-body text-xs text-on-surface-variant">
          {secsToDisplay(minVal)} → {secsToDisplay(maxVal)}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }}>
        <defs>
          <linearGradient id="bht-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6fc2cf" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#6fc2cf" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#bht-grad)" />
        <polyline
          points={polyline}
          fill="none"
          stroke="#6fc2cf"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#6fc2cf" opacity="0.8" />
        ))}
      </svg>
    </div>
  );
}

export default function BreathHoldTrackerClient() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [form, setForm] = useState({ date: "", mm: "2", ss: "00", rest: "2", notes: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- saved data lives in localStorage, which the server render cannot read; loading it after mount avoids a hydration mismatch
      if (raw) setSessions(JSON.parse(raw) as Session[]);
    } catch {
      // ignore parse errors
    }
  }, []);

  const persist = useCallback((list: Session[]) => {
    setSessions(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  function addSession() {
    const mm = Math.max(0, parseInt(form.mm) || 0);
    const ss = Math.min(59, Math.max(0, parseInt(form.ss) || 0));
    if (mm === 0 && ss === 0) return;
    const entry: Session = {
      id: crypto.randomUUID(),
      date: form.date || today,
      holdMm: mm,
      holdSs: ss,
      restMin: Math.max(0, parseFloat(form.rest) || 0),
      notes: form.notes.trim(),
      createdAt: Date.now(),
    };
    const updated = [entry, ...sessions];
    persist(updated);
    setForm({ date: "", mm: "2", ss: "00", rest: "2", notes: "" });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function deleteSession(id: string) {
    persist(sessions.filter((s) => s.id !== id));
  }

  function exportCSV() {
    const header = "Date,Hold (mm:ss),Rest (min),Notes\n";
    const rows = [...sessions]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((s) => `${s.date},${secsToDisplay(holdToSecs(s.holdMm, s.holdSs))},${s.restMin},"${s.notes}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fai_breath_hold_log.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const stats = computeStats(sessions);
  const sorted = [...sessions].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-10">
      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Personal Best", value: stats.pb > 0 ? secsToDisplay(stats.pb) : "—", color: "var(--fai-accent)" },
          { label: "Sessions Logged", value: stats.count.toString(), color: "#7B61FF" },
          { label: "7-Day Average", value: stats.weeklyAvg > 0 ? secsToDisplay(stats.weeklyAvg) : "—", color: "#22c55e" },
          {
            label: "Recent Trend",
            value:
              stats.recentTrend > 0
                ? `+${secsToDisplay(stats.recentTrend)}`
                : stats.recentTrend < 0
                ? `-${secsToDisplay(Math.abs(stats.recentTrend))}`
                : "—",
            color: stats.recentTrend >= 0 ? "#22c55e" : "#ff716c",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="glass p-5 text-center"
            style={{ border: `1px solid ${withAlpha(stat.color, "25")}` }}
          >
            <div
              className="font-headline text-3xl font-bold mb-1"
              style={{ color: stat.color }}
            >
              {stat.value}
            </div>
            <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Sparkline chart */}
      <SparklineChart sessions={sessions} />

      {/* Add session form */}
      <div
        className="glass p-8"
        style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
      >
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Log a Session</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
              Date
            </label>
            <input
              type="date"
              value={form.date || today}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="fai-input w-full"
            />
          </div>
          <div>
            <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
              Hold Time (mm : ss)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                max={30}
                placeholder="mm"
                value={form.mm}
                onChange={(e) => setForm((f) => ({ ...f, mm: e.target.value }))}
                className="fai-input w-full text-center"
              />
              <span className="text-on-surface-variant self-center font-bold">:</span>
              <input
                type="number"
                min={0}
                max={59}
                placeholder="ss"
                value={form.ss}
                onChange={(e) => setForm((f) => ({ ...f, ss: e.target.value }))}
                className="fai-input w-full text-center"
              />
            </div>
          </div>
          <div>
            <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
              Rest Before (min)
            </label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={form.rest}
              onChange={(e) => setForm((f) => ({ ...f, rest: e.target.value }))}
              className="fai-input w-full"
            />
          </div>
          <div>
            <label className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant block mb-2">
              Notes
            </label>
            <input
              type="text"
              placeholder="Contractions at 2:10…"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="fai-input w-full"
            />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={addSession}
            className="fai-btn"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Log Session
          </button>
          {saved && (
            <span className="font-body text-sm" style={{ color: "#22c55e" }}>
              ✓ Saved
            </span>
          )}
        </div>
      </div>

      {/* Session history */}
      {sorted.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline text-xl font-bold text-on-surface">Session History</h2>
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 font-label text-xs uppercase tracking-wider transition-opacity hover:opacity-80"
              style={{ color: "var(--fai-accent)" }}
            >
              <span className="material-symbols-outlined text-sm">download</span>
              Export CSV
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
            <table className="w-full font-body text-sm">
              <thead>
                <tr style={{ background: "rgba(var(--fai-accent-rgb),0.06)" }}>
                  {["Date", "Hold Time", "Rest (min)", "Notes", ""].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((s, i) => {
                  const secs = holdToSecs(s.holdMm, s.holdSs);
                  const isPb = secs === stats.pb;
                  return (
                    <tr
                      key={s.id}
                      style={{
                        background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                        borderTop: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <td className="px-4 py-3 text-on-surface-variant">{s.date}</td>
                      <td className="px-4 py-3 font-bold" style={{ color: isPb ? "var(--fai-accent)" : "inherit" }}>
                        {secsToDisplay(secs)}
                        {isPb && (
                          <span
                            className="ml-2 font-label text-[9px] uppercase tracking-widest px-1.5 py-0.5"
                            style={{ background: "rgba(var(--fai-accent-rgb),0.12)", color: "var(--fai-accent)", borderRadius: 3 }}
                          >
                            PB
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-on-surface-variant">{s.restMin || "—"}</td>
                      <td className="px-4 py-3 text-on-surface-variant">{s.notes || "—"}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteSession(s.id)}
                          className="font-label text-[10px] uppercase tracking-wider transition-opacity hover:opacity-60"
                          style={{ color: "#ff716c" }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sessions.length === 0 && (
        <div
          className="text-center py-16 rounded-lg"
          style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
        >
          <span className="material-symbols-outlined text-5xl mb-4 block" style={{ color: "rgba(var(--fai-accent-rgb),0.3)" }}>
            air
          </span>
          <p className="font-body text-on-surface-variant mb-2">No sessions logged yet.</p>
          <p className="font-body text-sm text-on-surface-variant opacity-60">
            Fill in the form above to log your first breath-hold.
          </p>
        </div>
      )}

      {/* Safety note */}
      <div
        className="p-6 rounded-lg"
        style={{ background: "rgba(255,113,108,0.06)", border: "1px solid rgba(255,113,108,0.2)" }}
      >
        <p className="font-body text-sm leading-relaxed" style={{ color: "#ff716c" }}>
          <strong>Safety reminder:</strong> Never practice static apnea alone. Always train
          with a certified buddy or instructor present. Static apnea carries blackout risk
          even in shallow water.{" "}
          <a href="/safety" className="underline">
            Review safety guidelines →
          </a>
        </p>
      </div>
    </div>
  );
}
