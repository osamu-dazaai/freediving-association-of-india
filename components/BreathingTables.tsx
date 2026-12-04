"use client";

import { withAlpha } from "@/lib/color";
import { useState, useEffect } from "react";
import BreathingTableTimer, { type TableSet } from "./BreathingTableTimer";
import { loadHistory, type SessionRecord } from "@/utils/breathingTableHistory";

interface Protocol {
  key: string;
  type: "co2" | "o2";
  name: string;
  desc: string;
  detail: string;
  color: string;
  sets: TableSet[];
}

const PRESETS: Protocol[] = [
  {
    key: "co2-starter",
    type: "co2",
    name: "CO₂ Starter",
    desc: "Fixed 1:00 holds with gradually shorter recovery.",
    detail: "Builds CO₂ tolerance. Hold is constant — you train your urge-to-breathe reflex, not max effort.",
    color: "#f97316",
    sets: [
      { hold_s: 60, rest_s: 120 },
      { hold_s: 60, rest_s: 105 },
      { hold_s: 60, rest_s: 90 },
      { hold_s: 60, rest_s: 75 },
      { hold_s: 60, rest_s: 60 },
      { hold_s: 60, rest_s: 45 },
      { hold_s: 60, rest_s: 30 },
      { hold_s: 60, rest_s: 30 },
    ],
  },
  {
    key: "co2-intermediate",
    type: "co2",
    name: "CO₂ Intermediate",
    desc: "1:30 holds with recovery dropping from 2:30 to 1:00.",
    detail: "Forces your body to clear CO₂ faster over the session. Do not hyperventilate between rounds.",
    color: "#f97316",
    sets: [
      { hold_s: 90, rest_s: 150 },
      { hold_s: 90, rest_s: 135 },
      { hold_s: 90, rest_s: 120 },
      { hold_s: 90, rest_s: 105 },
      { hold_s: 90, rest_s: 90 },
      { hold_s: 90, rest_s: 45 },
      { hold_s: 90, rest_s: 30 },
      { hold_s: 90, rest_s: 30 },
    ],
  },
  {
    key: "o2-starter",
    type: "o2",
    name: "O₂ Starter",
    desc: "Progressive holds from 1:00 to 2:00, constant 2:00 recovery.",
    detail: "Trains hypoxic tolerance by extending each hold. Each round pushes a little closer to your limit.",
    color: "var(--fai-accent)",
    sets: [
      { hold_s: 60, rest_s: 120 },
      { hold_s: 70, rest_s: 120 },
      { hold_s: 80, rest_s: 120 },
      { hold_s: 90, rest_s: 120 },
      { hold_s: 100, rest_s: 120 },
      { hold_s: 110, rest_s: 120 },
      { hold_s: 120, rest_s: 120 },
      { hold_s: 135, rest_s: 120 },
    ],
  },
  {
    key: "o2-intermediate",
    type: "o2",
    name: "O₂ Intermediate",
    desc: "Progressive holds from 1:30 to 3:15, constant 2:00 recovery.",
    detail: "High-intensity. Only when well-rested. Always train with a buddy in water. Risk of blackout is real.",
    color: "var(--fai-accent)",
    sets: [
      { hold_s: 90, rest_s: 120 },
      { hold_s: 105, rest_s: 120 },
      { hold_s: 120, rest_s: 120 },
      { hold_s: 135, rest_s: 120 },
      { hold_s: 150, rest_s: 120 },
      { hold_s: 165, rest_s: 120 },
      { hold_s: 180, rest_s: 120 },
      { hold_s: 195, rest_s: 120 },
    ],
  },
];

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

function generateCo2(pb: number): TableSet[] {
  const hold = Math.round(pb * 0.6);
  return Array.from({ length: 8 }, (_, i) => ({
    hold_s: hold,
    rest_s: Math.max(30, 120 - i * 15),
  }));
}

function generateO2(pb: number): TableSet[] {
  const start = Math.round(pb * 0.5);
  const step = Math.max(5, Math.round(pb * 0.07));
  return Array.from({ length: 8 }, (_, i) => ({
    hold_s: start + i * step,
    rest_s: 120,
  }));
}

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, "0")}`;
}

export default function BreathingTables() {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [customType, setCustomType] = useState<"co2" | "o2">("co2");
  const [pbInput, setPbInput] = useState("");
  const [pbError, setPbError] = useState("");
  const [customSets, setCustomSets] = useState<TableSet[] | null>(null);

  // Per-protocol set overrides
  const [overrides, setOverrides] = useState<Record<string, TableSet[]>>({});
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editSets, setEditSets] = useState<TableSet[]>([]);

  // Active session
  const [sessionProtocol, setSessionProtocol] = useState<{ sets: TableSet[]; name: string; isO2: boolean } | null>(null);

  // History
  const [history, setHistory] = useState<SessionRecord[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- saved data lives in localStorage, which the server render cannot read; loading it after mount avoids a hydration mismatch
    setHistory(loadHistory());
  }, []);

  function refreshHistory() {
    setHistory(loadHistory());
  }

  function getEffectiveSets(p: Protocol): TableSet[] {
    return overrides[p.key] ?? p.sets;
  }

  function totalMinutes(sets: TableSet[]): number {
    return Math.ceil(sets.reduce((s, r) => s + r.hold_s + r.rest_s, 0) / 60);
  }

  function startCustom() {
    const pb = parseMmSs(pbInput);
    if (!pb || pb < 10) { setPbError("Enter a valid PB, e.g. 2:30"); return; }
    setPbError("");
    const sets = customType === "co2" ? generateCo2(pb) : generateO2(pb);
    setCustomSets(sets);
  }

  function launchSession(sets: TableSet[], name: string, isO2: boolean) {
    setSessionProtocol({ sets, name, isO2 });
  }

  if (sessionProtocol) {
    return (
      <BreathingTableTimer
        sets={sessionProtocol.sets}
        protocolName={sessionProtocol.name}
        isO2={sessionProtocol.isO2}
        onExit={() => { setSessionProtocol(null); refreshHistory(); }}
      />
    );
  }

  return (
    <section className="px-6 max-w-4xl mx-auto">
      {/* Safety warning */}
      <div className="mb-8 p-4 flex items-start gap-3"
        style={{ background: "rgba(255,90,90,0.06)", border: "1px solid rgba(255,90,90,0.25)", borderRadius: 8 }}>
        <span className="material-symbols-outlined text-xl mt-0.5 flex-shrink-0" style={{ color: "#ff716c", fontVariationSettings: "'FILL' 1" }}>warning</span>
        <p className="font-body text-xs text-on-surface-variant leading-relaxed">
          <strong style={{ color: "#ff716c" }}>Safety first:</strong> Never perform breath-hold exercises alone in water. O₂ tables carry blackout risk — always train in water with a trained safety buddy. Dry statics on land are safe solo.
        </p>
      </div>

      {/* Preset protocol cards */}
      <h2 className="font-headline text-2xl font-bold text-on-surface mb-4">Preset Protocols</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        {PRESETS.map((p) => {
          const eSets = getEffectiveSets(p);
          const isSelected = selectedKey === p.key;
          const isO2 = p.type === "o2";
          const isEditing = editingKey === p.key;

          return (
            <div key={p.key} className="glass neon-border p-5"
              style={{ borderColor: isSelected ? `${withAlpha(p.color, "50")}` : undefined }}>
              {/* Header */}
              <div className="flex items-start gap-3 mb-3">
                <div>
                  <span className="font-label text-[9px] uppercase tracking-widest mb-1 block" style={{ color: p.color }}>
                    {isO2 ? "O₂ — HYPOXIC" : "CO₂ — TOLERANCE"}
                  </span>
                  <h3 className="font-headline text-base font-bold text-on-surface">{p.name}</h3>
                  <p className="font-body text-xs mt-0.5" style={{ color: "rgba(163,171,189,0.6)" }}>{p.desc}</p>
                </div>
                <span className="ml-auto font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0"
                  style={{ background: `${withAlpha(p.color, "12")}`, color: p.color, border: `1px solid ${withAlpha(p.color, "30")}` }}>
                  ~{totalMinutes(eSets)} min
                </span>
              </div>

              <p className="font-body text-[11px] leading-relaxed mb-4" style={{ color: "rgba(163,171,189,0.5)" }}>{p.detail}</p>

              {/* Set chips */}
              <div className="flex gap-1.5 flex-wrap mb-4">
                {eSets.map((s, i) => (
                  <div key={i} className="flex flex-col items-center px-2 py-1.5"
                    style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)", borderRadius: 6, minWidth: 44 }}>
                    <span className="font-label text-[8px] font-bold mb-0.5" style={{ color: p.color }}>{i + 1}</span>
                    <span className="font-headline text-xs font-bold text-on-surface">{fmt(s.hold_s)}</span>
                    <span className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>{fmt(s.rest_s)}</span>
                  </div>
                ))}
              </div>

              {/* Inline set editor */}
              {isEditing && (
                <div className="mb-4 p-3" style={{ background: "rgba(0,0,0,0.2)", borderRadius: 8, border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
                  <div className="grid gap-2">
                    {editSets.map((s, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="font-label text-[9px] w-4 text-center" style={{ color: p.color }}>{i + 1}</span>
                        <div className="flex items-center gap-1 flex-1">
                          <button onClick={() => { const n = [...editSets]; n[i] = { ...n[i], hold_s: Math.max(5, n[i].hold_s - 5) }; setEditSets(n); }}
                            className="w-6 h-6 flex items-center justify-center" style={{ border: "1px solid rgba(255,113,108,0.3)", borderRadius: 4, color: "#ff716c", fontSize: 16 }}>−</button>
                          <span className="font-headline text-xs font-bold text-on-surface w-12 text-center">{fmt(s.hold_s)}</span>
                          <button onClick={() => { const n = [...editSets]; n[i] = { ...n[i], hold_s: Math.min(600, n[i].hold_s + 5) }; setEditSets(n); }}
                            className="w-6 h-6 flex items-center justify-center" style={{ border: "1px solid rgba(255,113,108,0.3)", borderRadius: 4, color: "#ff716c", fontSize: 16 }}>+</button>
                        </div>
                        <div className="flex items-center gap-1 flex-1">
                          <button onClick={() => { const n = [...editSets]; n[i] = { ...n[i], rest_s: Math.max(5, n[i].rest_s - 5) }; setEditSets(n); }}
                            className="w-6 h-6 flex items-center justify-center" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)", borderRadius: 4, color: "var(--fai-accent)", fontSize: 16 }}>−</button>
                          <span className="font-headline text-xs font-bold w-12 text-center" style={{ color: "var(--fai-accent)" }}>{fmt(s.rest_s)}</span>
                          <button onClick={() => { const n = [...editSets]; n[i] = { ...n[i], rest_s: Math.min(600, n[i].rest_s + 5) }; setEditSets(n); }}
                            className="w-6 h-6 flex items-center justify-center" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)", borderRadius: 4, color: "var(--fai-accent)", fontSize: 16 }}>+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {overrides[p.key] && (
                      <button onClick={() => { const next = { ...overrides }; delete next[p.key]; setOverrides(next); setEditingKey(null); }}
                        className="font-label text-[10px] uppercase tracking-wider px-3 py-1.5" style={{ color: "rgba(163,171,189,0.4)" }}>
                        Reset
                      </button>
                    )}
                    <button onClick={() => setEditingKey(null)} className="font-label text-[10px] uppercase tracking-wider px-3 py-1.5"
                      style={{ color: "rgba(163,171,189,0.5)" }}>Cancel</button>
                    <button onClick={() => { setOverrides((prev) => ({ ...prev, [p.key]: editSets })); setEditingKey(null); }}
                      className="ml-auto font-label text-[10px] uppercase tracking-wider px-4 py-1.5"
                      style={{ background: `${withAlpha(p.color, "15")}`, color: p.color, border: `1px solid ${withAlpha(p.color, "40")}`, borderRadius: 6 }}>
                      Save
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                {!isEditing && (
                  <button
                    onClick={() => { setEditSets(eSets.map((s) => ({ ...s }))); setEditingKey(p.key); }}
                    className="font-label text-[10px] uppercase tracking-wider px-3 py-2 flex items-center gap-1"
                    style={{ border: "1px dashed rgba(var(--fai-accent-rgb),0.2)", color: "rgba(163,171,189,0.5)", borderRadius: 6 }}>
                    <span className="material-symbols-outlined text-xs">tune</span>
                    {overrides[p.key] ? "Edit" : "Customize"}
                  </button>
                )}
                <button
                  onClick={() => launchSession(eSets, p.name, isO2)}
                  className="ml-auto font-label text-xs uppercase tracking-wider px-5 py-2 flex items-center gap-1.5"
                  style={{ background: `${withAlpha(p.color, "18")}`, color: p.color, border: `1px solid ${withAlpha(p.color, "50")}`, borderRadius: 8, fontWeight: 700 }}>
                  <span className="material-symbols-outlined text-sm">play_arrow</span>
                  Start Session
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom table generator */}
      <div className="glass neon-border p-6 mb-8">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-1">Custom Table</h2>
        <p className="font-body text-xs mb-5" style={{ color: "rgba(163,171,189,0.6)" }}>
          Generate a personalised table from your STA personal best.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="font-label text-xs uppercase tracking-wider block mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
              Your STA PB
            </label>
            <input className="fai-input w-full" placeholder="e.g. 2:30" value={pbInput}
              onChange={(e) => { setPbInput(e.target.value); setPbError(""); }}
              onKeyDown={(e) => e.key === "Enter" && startCustom()} />
            {pbError && <p className="font-body text-xs mt-1" style={{ color: "#ff716c" }}>{pbError}</p>}
          </div>
          <div>
            <label className="font-label text-xs uppercase tracking-wider block mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
              Table Type
            </label>
            <div className="flex gap-2 h-10">
              {(["co2", "o2"] as const).map((t) => (
                <button key={t} onClick={() => { setCustomType(t); setCustomSets(null); }}
                  className="flex-1 font-label text-xs uppercase tracking-wider transition-all"
                  style={{ background: customType === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.06)", color: customType === t ? "#060e1b" : "#a3abbd", border: `1px solid ${customType === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.2)"}` }}>
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end">
            <button onClick={startCustom} className="btn-primary w-full text-sm">Generate</button>
          </div>
        </div>

        {customSets && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              {customSets.map((s, i) => (
                <div key={i} className="flex flex-col items-center px-2.5 py-2"
                  style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.15)", borderRadius: 6, minWidth: 48 }}>
                  <span className="font-label text-[8px] font-bold mb-0.5" style={{ color: "var(--fai-accent)" }}>{i + 1}</span>
                  <span className="font-headline text-xs font-bold text-on-surface">{fmt(s.hold_s)}</span>
                  <span className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>{fmt(s.rest_s)}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => launchSession(customSets, `Custom ${customType.toUpperCase()} Table`, customType === "o2")}
              className="btn-primary text-sm px-8">
              <span className="material-symbols-outlined text-sm mr-1" style={{ verticalAlign: "middle" }}>play_arrow</span>
              Start Custom Session
            </button>
          </>
        )}
      </div>
      {/* Session History */}
      {history.length > 0 && (
        <div className="mt-4">
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-4">Session History</h2>
          <div className="space-y-3">
            {history.map((rec) => {
              const isExpanded = expandedId === rec.id;
              const date = new Date(rec.date);
              const dateStr = date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
              const timeStr = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
              const totalCx = rec.holdResults.reduce((sum, h) => sum + (h.contractions ?? 0), 0);
              const accentColor = rec.isO2 ? "var(--fai-accent)" : "#f97316";

              return (
                <div key={rec.id} className="glass neon-border p-4" style={{ borderColor: `${withAlpha(accentColor, "25")}` }}>
                  <button
                    className="w-full flex items-center gap-3 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                  >
                    <span className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5 flex-shrink-0"
                      style={{ background: `${withAlpha(accentColor, "12")}`, color: accentColor, border: `1px solid ${withAlpha(accentColor, "30")}`, borderRadius: 4 }}>
                      {rec.isO2 ? "O₂" : "CO₂"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span className="font-headline text-sm font-bold text-on-surface block truncate">{rec.protocolName}</span>
                      <span className="font-body text-[10px]" style={{ color: "rgba(163,171,189,0.5)" }}>
                        {dateStr} · {timeStr}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 flex-shrink-0 text-right">
                      <div>
                        <div className="font-headline text-xs font-bold text-on-surface">{rec.holdsCompleted}/{rec.totalSets}</div>
                        <div className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>holds</div>
                      </div>
                      <div>
                        <div className="font-headline text-xs font-bold" style={{ color: accentColor }}>
                          {Math.floor(rec.totalHoldTime / 60)}:{(rec.totalHoldTime % 60).toString().padStart(2, "0")}
                        </div>
                        <div className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>hold time</div>
                      </div>
                      {totalCx > 0 && (
                        <div>
                          <div className="font-headline text-xs font-bold text-on-surface">{totalCx}</div>
                          <div className="font-body text-[9px]" style={{ color: "rgba(163,171,189,0.4)" }}>cx</div>
                        </div>
                      )}
                      <span className="material-symbols-outlined text-sm" style={{ color: "rgba(163,171,189,0.4)", transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                        expand_more
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 pt-4" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {rec.holdResults.map((h, i) => (
                          <div key={i} className="flex flex-col items-center px-2 py-2 rounded"
                            style={{ background: h.completed ? `${withAlpha(accentColor, "08")}` : "rgba(255,113,108,0.06)", border: `1px solid ${h.completed ? accentColor + "20" : "rgba(255,113,108,0.2)"}` }}>
                            <span className="font-label text-[8px] font-bold mb-1" style={{ color: h.completed ? accentColor : "#ff716c" }}>#{i + 1}</span>
                            <span className="font-headline text-xs font-bold text-on-surface">
                              {Math.floor(h.hold_s / 60)}:{(h.hold_s % 60).toString().padStart(2, "0")}
                            </span>
                            {(h.contractions ?? 0) > 0 && (
                              <span className="font-body text-[9px] mt-0.5" style={{ color: "rgba(163,171,189,0.5)" }}>
                                {h.contractions}cx
                              </span>
                            )}
                            {!h.completed && (
                              <span className="font-body text-[8px] mt-0.5" style={{ color: "#ff716c" }}>skip</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
