"use client";

import { withAlpha } from "@/lib/color";
import { useState, useEffect } from "react";
import Link from "next/link";

type RiskLevel = "critical" | "important" | "recommended";

interface CheckItem {
  id: string;
  label: string;
  detail?: string;
  risk: RiskLevel;
}

interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
  items: CheckItem[];
}

const CATEGORIES: Category[] = [
  {
    id: "buddy",
    label: "Buddy & Supervision",
    icon: "group",
    color: "#ff716c",
    items: [
      { id: "buddy-present", label: "A trained buddy is physically present at the site", risk: "critical" },
      { id: "buddy-certified", label: "Buddy holds a recognised freediving certification or has equivalent training", risk: "critical" },
      { id: "buddy-rescue", label: "Buddy knows the rescue protocol (LMC/BO response, rescue breathing)", risk: "critical" },
      { id: "buddy-roles", label: "In-water and surface roles are agreed and understood by both divers", risk: "critical" },
      { id: "buddy-signals", label: "Hand signals and surface signals have been reviewed", risk: "important" },
      { id: "buddy-surface-interval", label: "Surface interval agreement: minimum 2× dive time before next dive", risk: "important" },
      { id: "buddy-emergency-plan", label: "Emergency action plan discussed — who calls, what to do, nearest hospital noted", risk: "important" },
    ],
  },
  {
    id: "conditions",
    label: "Conditions Assessment",
    icon: "waves",
    color: "var(--fai-accent)",
    items: [
      { id: "cond-current", label: "Current strength assessed — dive abandoned if current is strong or unpredictable", risk: "critical" },
      { id: "cond-visibility", label: "Visibility acceptable — buddy can see the diver at depth", risk: "critical" },
      { id: "cond-weather", label: "Weather checked — no storm, lightning, or rapidly changing conditions", risk: "critical" },
      { id: "cond-boat", label: "Boat traffic assessed — diver flag/buoy deployed if boats are present", risk: "critical" },
      { id: "cond-temp", label: "Water temperature noted — wetsuit thickness appropriate", risk: "important" },
      { id: "cond-surge", label: "Surge / swell at depth considered — site is safe for planned depth", risk: "important" },
      { id: "cond-entry-exit", label: "Entry and exit points identified and safe", risk: "recommended" },
    ],
  },
  {
    id: "personal",
    label: "Personal Readiness",
    icon: "person",
    color: "#7B61FF",
    items: [
      { id: "pers-wellrested", label: "Adequately rested — not fatigued, not sleep-deprived", risk: "critical" },
      { id: "pers-health", label: "No illness, fever, or active infection", risk: "critical" },
      { id: "pers-ears", label: "No ear pain, congestion, or pressure issues on the surface", risk: "critical" },
      { id: "pers-alcohol", label: "No alcohol consumption in the past 12 hours", risk: "critical" },
      { id: "pers-medication", label: "Any medications checked for dive contraindications", risk: "important" },
      { id: "pers-food", label: "Last meal was at least 2.5–3 hours ago", risk: "important" },
      { id: "pers-hydration", label: "Well hydrated — not thirsty, urine is pale", risk: "important" },
      { id: "pers-warmup", label: "Breathing warm-up and body stretch completed", risk: "recommended" },
      { id: "pers-depth-plan", label: "Maximum planned depth agreed with buddy — not deeper than certified level", risk: "important" },
    ],
  },
  {
    id: "gear",
    label: "Gear Check",
    icon: "scuba_diving",
    color: "#22c55e",
    items: [
      { id: "gear-wetsuit", label: "Wetsuit in good condition — no large tears or broken zips", risk: "important" },
      { id: "gear-mask", label: "Mask seal tested on surface — no leaks", risk: "important" },
      { id: "gear-fins", label: "Fin foot pockets secure and blades undamaged", risk: "important" },
      { id: "gear-lanyard", label: "Safety lanyard tested (if using a line) — quick release working", risk: "critical" },
      { id: "gear-weights", label: "Weight belt buckle quick-release working correctly — can be dropped with one hand", risk: "critical" },
      { id: "gear-buoy", label: "Surface buoy / safety sausage visible and inflated", risk: "important" },
      { id: "gear-computer", label: "Dive computer charged, sensor active, depth alarm set", risk: "recommended" },
      { id: "gear-wetsuit-temp", label: "Wetsuit thickness appropriate for water temperature", risk: "recommended" },
    ],
  },
  {
    id: "emergency",
    label: "Emergency Preparedness",
    icon: "emergency",
    color: "#fbbf24",
    items: [
      { id: "emrg-phone", label: "Fully charged phone accessible at surface (in dry bag or shore)", risk: "critical" },
      { id: "emrg-numbers", label: "Emergency numbers saved: local hospital, coast guard (1554), dive medicine contact", risk: "critical" },
      { id: "emrg-first-aid", label: "First aid kit accessible including rescue mask / pocket mask", risk: "important" },
      { id: "emrg-oxygen", label: "Oxygen kit present or nearest O₂ source known (for DCS/hypoxia response)", risk: "recommended" },
      { id: "emrg-location", label: "GPS location / shore location shared with a third party on land", risk: "recommended" },
      { id: "emrg-plan-communicated", label: "Estimated return time communicated to someone onshore", risk: "recommended" },
    ],
  },
];

const STORAGE_KEY = "fai-safety-checklist-v1";

const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bg: string }> = {
  critical:    { label: "Critical",    color: "#ff716c", bg: "rgba(255,113,108,0.12)" },
  important:   { label: "Important",   color: "#fbbf24", bg: "rgba(251,191,36,0.10)" },
  recommended: { label: "Recommended", color: "var(--fai-accent)", bg: "rgba(var(--fai-accent-rgb),0.08)" },
};

function getReadinessLevel(checked: number, total: number, criticalMissed: number): {
  label: string; color: string; icon: string;
} {
  if (criticalMissed > 0) return { label: "Not Safe to Dive", color: "#ff716c", icon: "dangerous" };
  const pct = total > 0 ? checked / total : 0;
  if (pct === 1) return { label: "Ready to Dive", color: "#22c55e", icon: "check_circle" };
  if (pct >= 0.8) return { label: "Almost Ready", color: "#fbbf24", icon: "warning" };
  return { label: "Checklist Incomplete", color: "#a3abbd", icon: "pending" };
}

export default function SafetyChecklistClient() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- saved data lives in localStorage, which the server render cannot read; loading it after mount avoids a hydration mismatch
      if (stored) setChecked(JSON.parse(stored) as Record<string, boolean>);
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // ignore
    }
  }, [checked, loaded]);

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function resetCategory(catId: string) {
    const cat = CATEGORIES.find((c) => c.id === catId);
    if (!cat) return;
    setChecked((prev) => {
      const next = { ...prev };
      cat.items.forEach((item) => { next[item.id] = false; });
      return next;
    });
  }

  function resetAll() {
    setChecked({});
  }

  const allItems = CATEGORIES.flatMap((c) => c.items);
  const totalCount = allItems.length;
  const checkedCount = allItems.filter((i) => checked[i.id]).length;
  const criticalMissed = allItems.filter((i) => i.risk === "critical" && !checked[i.id]).length;
  const readiness = getReadinessLevel(checkedCount, totalCount, criticalMissed);

  if (!loaded) return null;

  return (
    <div className="px-4 pb-24 max-w-3xl mx-auto">
      {/* Status strip */}
      <div
        className="sticky top-20 z-20 rounded-xl px-6 py-4 mb-8 flex items-center justify-between gap-4 print:hidden"
        style={{
          background: "rgba(6,14,27,0.92)",
          border: `1px solid ${withAlpha(readiness.color, "40")}`,
          backdropFilter: "blur(10px)",
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="material-symbols-outlined text-2xl"
            style={{ color: readiness.color, fontVariationSettings: "'FILL' 1" }}
          >
            {readiness.icon}
          </span>
          <div>
            <div className="font-headline font-bold text-sm" style={{ color: readiness.color }}>
              {readiness.label}
            </div>
            <div className="font-body text-xs" style={{ color: "#a3abbd" }}>
              {checkedCount}/{totalCount} checked
              {criticalMissed > 0 && (
                <span style={{ color: "#ff716c" }}> · {criticalMissed} critical item{criticalMissed > 1 ? "s" : ""} missing</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* progress bar */}
          <div
            className="hidden sm:block w-24 h-2 rounded-full overflow-hidden"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${totalCount > 0 ? (checkedCount / totalCount) * 100 : 0}%`,
                background: readiness.color,
              }}
            />
          </div>
          <button
            onClick={resetAll}
            className="font-label text-xs uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors"
            style={{
              border: "1px solid rgba(255,113,108,0.3)",
              color: "#ff716c",
              background: "rgba(255,113,108,0.06)",
            }}
          >
            Reset All
          </button>
          <button
            onClick={() => window.print()}
            className="font-label text-xs uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors"
            style={{
              border: "1px solid rgba(163,171,189,0.2)",
              color: "#a3abbd",
              background: "rgba(163,171,189,0.05)",
            }}
          >
            Print
          </button>
        </div>
      </div>

      {/* Print header (hidden on screen) */}
      <div className="hidden print:block mb-8">
        <h1 className="text-2xl font-bold mb-1">Pre-Dive Safety Checklist</h1>
        <p className="text-sm text-gray-600">freedivingindia.org/tools/safety-checklist</p>
        <p className="text-sm text-gray-600 mt-1">Date: ___________  Location: ___________________________  Buddy: ___________________________</p>
      </div>

      {/* Categories */}
      <div className="space-y-8">
        {CATEGORIES.map((cat) => {
          const catItems = cat.items;
          const catChecked = catItems.filter((i) => checked[i.id]).length;
          const catCriticalMissed = catItems.filter((i) => i.risk === "critical" && !checked[i.id]).length;

          return (
            <div key={cat.id}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-xl"
                    style={{ color: cat.color }}
                  >
                    {cat.icon}
                  </span>
                  <h2 className="font-headline font-bold text-lg" style={{ color: "#e8edf5" }}>
                    {cat.label}
                  </h2>
                  <span className="font-body text-xs" style={{ color: "#a3abbd" }}>
                    {catChecked}/{catItems.length}
                  </span>
                  {catCriticalMissed > 0 && (
                    <span
                      className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 rounded"
                      style={{ background: "rgba(255,113,108,0.12)", color: "#ff716c" }}
                    >
                      {catCriticalMissed} critical missing
                    </span>
                  )}
                </div>
                <button
                  onClick={() => resetCategory(cat.id)}
                  className="font-label text-[10px] uppercase tracking-wider print:hidden"
                  style={{ color: "rgba(163,171,189,0.5)" }}
                >
                  Reset
                </button>
              </div>

              <div className="space-y-1.5">
                {catItems.map((item) => {
                  const isChecked = !!checked[item.id];
                  const rc = RISK_CONFIG[item.risk];
                  return (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all"
                      style={{
                        background: isChecked ? "rgba(34,197,94,0.06)" : "rgba(255,255,255,0.03)",
                        border: `1px solid ${isChecked ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)"}`,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggle(item.id)}
                        className="mt-0.5 w-4 h-4 shrink-0 accent-cyan-400"
                      />
                      <div className="flex-1 min-w-0">
                        <span
                          className="font-body text-sm leading-snug"
                          style={{
                            color: isChecked ? "rgba(232,237,245,0.5)" : "#e8edf5",
                            textDecoration: isChecked ? "line-through" : "none",
                          }}
                        >
                          {item.label}
                        </span>
                        {item.detail && !isChecked && (
                          <p className="font-body text-xs mt-0.5" style={{ color: "#a3abbd" }}>
                            {item.detail}
                          </p>
                        )}
                      </div>
                      <span
                        className="font-label text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0 print:hidden"
                        style={{ background: rc.bg, color: rc.color }}
                      >
                        {rc.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div
        className="mt-10 p-5 rounded-xl print:hidden"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: "#a3abbd" }}>
          Risk Legend
        </h3>
        <div className="flex flex-wrap gap-4">
          {(Object.entries(RISK_CONFIG) as [RiskLevel, typeof RISK_CONFIG[RiskLevel]][]).map(([key, rc]) => (
            <div key={key} className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: rc.color }}
              />
              <span className="font-body text-xs" style={{ color: "#a3abbd" }}>
                <strong style={{ color: rc.color }}>{rc.label}</strong>
                {key === "critical" && " — must check before every dive"}
                {key === "important" && " — strongly recommended"}
                {key === "recommended" && " — best practice"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Related links */}
      <div className="mt-8 flex flex-wrap gap-4 print:hidden">
        <Link href="/learn/rescue" className="fai-btn-ghost text-xs">
          Rescue Guide →
        </Link>
        <Link href="/safety" className="fai-btn-ghost text-xs">
          Full Safety Guide →
        </Link>
        <Link href="/faq#safety" className="fai-btn-ghost text-xs">
          Safety FAQ →
        </Link>
      </div>
    </div>
  );
}
