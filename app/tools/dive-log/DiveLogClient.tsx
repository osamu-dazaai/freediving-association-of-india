"use client";

import { useState, useEffect, useCallback } from "react";

const DISCIPLINES = ["STA", "DYN", "DYNB", "CWT", "CWTB", "CNF", "FIM", "VWT", "NLT", "Snorkel", "Other"];
const CONDITIONS = ["Flat calm", "Light chop", "Moderate swell", "Rough", "Pool"];
const STORAGE_KEY = "fai_dive_log_v1";

interface DiveEntry {
  id: string;
  date: string;
  depth: string;
  duration: string;
  discipline: string;
  location: string;
  conditions: string;
  notes: string;
  createdAt: number;
}

interface Stats {
  total: number;
  deepest: number;
  longest: string;
  pbs: Record<string, number>;
}

function parseDuration(val: string): number {
  const parts = val.split(":").map(Number);
  if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
  return parts[0] || 0;
}

function formatDuration(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function computeStats(dives: DiveEntry[]): Stats {
  const total = dives.length;
  let deepest = 0;
  let longestSecs = 0;
  const pbMap: Record<string, number> = {};

  for (const d of dives) {
    const depth = parseFloat(d.depth) || 0;
    const dur = parseDuration(d.duration);
    if (depth > deepest) deepest = depth;
    if (dur > longestSecs) longestSecs = dur;
    const disc = d.discipline;
    if (!pbMap[disc] || depth > pbMap[disc]) pbMap[disc] = depth;
  }

  return { total, deepest, longest: longestSecs > 0 ? formatDuration(longestSecs) : "—", pbs: pbMap };
}

function exportCSV(dives: DiveEntry[]) {
  const header = "Date,Depth (m),Duration,Discipline,Location,Conditions,Notes\n";
  const rows = dives
    .map((d) =>
      [d.date, d.depth, d.duration, d.discipline, `"${d.location}"`, d.conditions, `"${d.notes.replace(/"/g, '""')}"`].join(",")
    )
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "fai-dive-log.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const emptyForm = (): Omit<DiveEntry, "id" | "createdAt"> => ({
  date: new Date().toISOString().split("T")[0],
  depth: "",
  duration: "",
  discipline: "CWT",
  location: "",
  conditions: "Flat calm",
  notes: "",
});

export default function DiveLogClient() {
  const [dives, setDives] = useState<DiveEntry[]>([]);
  const [form, setForm] = useState(emptyForm());
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- saved data lives in localStorage, which the server render cannot read; loading it after mount avoids a hydration mismatch
      if (raw) setDives(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const save = useCallback((updated: DiveEntry[]) => {
    setDives(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const handleAdd = () => {
    if (!form.depth || isNaN(parseFloat(form.depth))) {
      setError("Enter a valid depth.");
      return;
    }
    if (!form.duration || !form.duration.includes(":")) {
      setError("Enter duration as mm:ss (e.g. 2:30).");
      return;
    }
    setError("");
    const entry: DiveEntry = {
      ...form,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    const updated = [entry, ...dives];
    save(updated);
    setForm(emptyForm());
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    save(dives.filter((d) => d.id !== id));
  };

  const stats = computeStats(dives);

  return (
    <div>
      {/* Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total Dives", value: stats.total.toString() },
          { label: "Deepest Dive", value: stats.deepest > 0 ? `${stats.deepest}m` : "—" },
          { label: "Longest Hold", value: stats.longest },
          { label: "Disciplines", value: Object.keys(stats.pbs).length.toString() },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="glass neon-border p-5 text-center"
          >
            <div
              className="font-headline text-3xl font-bold mb-1"
              style={{ color: "var(--fai-accent)" }}
            >
              {value}
            </div>
            <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* PBs per discipline */}
      {Object.keys(stats.pbs).length > 0 && (
        <div className="mb-10">
          <h2 className="font-headline text-xl font-bold text-on-surface mb-4">Personal Bests</h2>
          <div className="flex flex-wrap gap-3">
            {Object.entries(stats.pbs).map(([disc, pb]) => (
              <div
                key={disc}
                className="px-4 py-2 flex gap-2 items-center"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.07)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                  borderRadius: 6,
                }}
              >
                <span className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
                  {disc}
                </span>
                <span className="font-body text-sm font-semibold text-on-surface">{pb}m</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <button
          onClick={() => setShowForm((v) => !v)}
          className="fai-btn"
        >
          {showForm ? "Cancel" : "+ Log a Dive"}
        </button>
        {dives.length > 0 && (
          <button
            onClick={() => exportCSV(dives)}
            className="fai-btn-ghost"
          >
            Export CSV
          </button>
        )}
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="glass neon-border p-7 mb-10">
          <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Log a Dive</h2>
          {error && (
            <p className="font-body text-sm mb-4" style={{ color: "#ff716c" }}>{error}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="fai-input w-full"
              />
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Depth (m)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="e.g. 20"
                value={form.depth}
                onChange={(e) => setForm({ ...form, depth: e.target.value })}
                className="fai-input w-full"
              />
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Duration (mm:ss)
              </label>
              <input
                type="text"
                placeholder="e.g. 2:30"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="fai-input w-full"
              />
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Discipline
              </label>
              <select
                value={form.discipline}
                onChange={(e) => setForm({ ...form, discipline: e.target.value })}
                className="fai-input w-full"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Location
              </label>
              <input
                type="text"
                placeholder="e.g. Havelock, Andaman"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="fai-input w-full"
              />
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Conditions
              </label>
              <select
                value={form.conditions}
                onChange={(e) => setForm({ ...form, conditions: e.target.value })}
                className="fai-input w-full"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2 block">
                Notes
              </label>
              <textarea
                rows={3}
                placeholder="Equalization, visibility, how you felt..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="fai-input w-full resize-none"
              />
            </div>
          </div>
          <div className="mt-6">
            <button onClick={handleAdd} className="fai-btn">
              Save Dive
            </button>
          </div>
        </div>
      )}

      {/* Dive Table */}
      {dives.length === 0 ? (
        <div
          className="p-12 text-center"
          style={{
            background: "rgba(var(--fai-accent-rgb),0.04)",
            border: "1px dashed rgba(var(--fai-accent-rgb),0.2)",
            borderRadius: 12,
          }}
        >
          <p className="font-body text-on-surface-variant mb-2">No dives logged yet.</p>
          <p className="font-body text-sm text-on-surface-variant opacity-60">
            Your dive log is stored privately in your browser. Nothing leaves your device.
          </p>
        </div>
      ) : (
        <div>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-4">
            Dive History ({dives.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full font-body text-sm" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                <tr>
                  {["Date", "Depth", "Duration", "Discipline", "Location", "Conditions", ""].map((h) => (
                    <th
                      key={h}
                      className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant text-left px-3 py-3"
                      style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dives.map((d, i) => (
                  <tr
                    key={d.id}
                    style={{
                      background: i % 2 === 0 ? "rgba(var(--fai-accent-rgb),0.02)" : "transparent",
                    }}
                  >
                    <td className="px-3 py-3 text-on-surface-variant">{d.date}</td>
                    <td className="px-3 py-3 font-semibold text-on-surface">{d.depth}m</td>
                    <td className="px-3 py-3 text-on-surface-variant">{d.duration}</td>
                    <td className="px-3 py-3">
                      <span
                        className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
                        style={{
                          background: "rgba(var(--fai-accent-rgb),0.08)",
                          border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                          borderRadius: 3,
                          color: "var(--fai-accent)",
                        }}
                      >
                        {d.discipline}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-on-surface-variant">{d.location || "—"}</td>
                    <td className="px-3 py-3 text-on-surface-variant">{d.conditions}</td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="font-label text-[10px] uppercase tracking-wider transition-colors"
                        style={{ color: "rgba(255,113,108,0.6)" }}
                        title="Delete dive"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dives.some((d) => d.notes) && (
            <div className="mt-8 space-y-3">
              <h3 className="font-headline text-base font-bold text-on-surface">Notes</h3>
              {dives.filter((d) => d.notes).map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-lg"
                  style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
                >
                  <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">
                    {d.date} · {d.discipline} · {d.depth}m
                  </div>
                  <p className="font-body text-sm text-on-surface-variant">{d.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
