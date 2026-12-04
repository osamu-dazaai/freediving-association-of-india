"use client";

import { useState } from "react";
import Link from "next/link";

interface TroubleshootNode {
  id: string;
  question: string;
  options: { label: string; next: string }[];
  answer?: string;
  isLeaf?: boolean;
}

const TROUBLESHOOT: TroubleshootNode[] = [
  {
    id: "start",
    question: "Where does equalisation break down for you?",
    options: [
      { label: "I can't equalize at all, even on the surface", next: "surface_fail" },
      { label: "I can equalize to ~10m then it stops working", next: "depth_10" },
      { label: "I equalize fine going down but get pain on ascent", next: "ascent_pain" },
      { label: "One ear won't equalize", next: "one_ear" },
      { label: "I feel a 'click' but no pressure relief", next: "click_no_relief" },
    ],
  },
  {
    id: "surface_fail",
    question: "Can you make your ears 'click' by swallowing or yawning on the surface?",
    options: [
      { label: "Yes, swallowing works fine", next: "surface_valsalva" },
      { label: "No — ears feel blocked even above water", next: "congestion" },
    ],
  },
  {
    id: "surface_valsalva",
    question: "Are you using Valsalva (blowing against pinched nose) or trying Frenzel?",
    options: [
      { label: "I'm using Valsalva", next: "valsalva_tech" },
      { label: "I'm trying Frenzel but nothing happens", next: "frenzel_learn" },
    ],
  },
  {
    id: "valsalva_tech",
    isLeaf: true,
    question: "Valsalva technique fix",
    answer:
      "Valsalva requires a positive pressure differential between your throat and middle ear. Make sure you: (1) Have taken a full breath before descent. (2) Are pinching the nose firmly — any air leak defeats it. (3) Blow gently — over-pressuring can damage the oval window. If it works on the surface but fails with depth, this is normal for Valsalva and indicates you need to learn Frenzel for depths beyond 15m.",
    options: [],
  },
  {
    id: "frenzel_learn",
    isLeaf: true,
    question: "Frenzel dry-land drill",
    answer:
      "Frenzel relies on tongue movement, not lung pressure. Drill: Pinch your nose, close your glottis (hold breath mid-exhale), then move the back of your tongue sharply upward — like saying 'K' silently. You should feel air click into your ears without any chest movement. Practice this 50 times per day. It often takes 1–3 weeks before the motor pattern clicks. A nose clip instead of fingers makes the drill easier.",
    options: [],
  },
  {
    id: "congestion",
    isLeaf: true,
    question: "Do not dive",
    answer:
      "Blocked Eustachian tubes from congestion, allergies, or a cold make equalisation impossible and increase barotrauma risk significantly. Do not freedive while congested. Decongestants can temporarily open tubes but are not a safe diving solution — they wear off during the dive, causing a 'reverse block' on ascent (very painful and potentially serious). Wait until you are fully clear.",
    options: [],
  },
  {
    id: "depth_10",
    question: "At 10m, are your lungs at roughly half their surface volume (normal) or do they feel very compressed?",
    options: [
      { label: "Normal — I took a full breath before diving", next: "frenzel_depth" },
      { label: "I dive on an exhale (FRC or RV diving)", next: "frc_depth" },
    ],
  },
  {
    id: "frenzel_depth",
    isLeaf: true,
    question: "Increase Frenzel air reservoir",
    answer:
      "At 10m the ambient pressure is 2 ATM and the air in your equalisation reservoir (mouth + upper throat) is compressed to half its surface volume. If your reservoir runs out before completing the dive, you'll hit a 'lock' with no air left to drive into the ears. Fix: (1) Take a Frenzel breath before the last equalization — cheeks puffed, mouth cavity full of air. (2) Use Mouthfill technique: at 15–20m, fill your mouth from your lungs as a one-time reservoir for the rest of the dive. This is the standard technique for 30m+ dives.",
    options: [],
  },
  {
    id: "frc_depth",
    isLeaf: true,
    question: "RV/FRC dives — mouthfill is essential",
    answer:
      "When diving at or below FRC (functional residual capacity), the lungs are already compressed and cannot supply air to the Eustachian tubes. This is where Mouthfill becomes mandatory: before the dive, take a full breath, then at 10–15m transfer a mouthful of air from your lungs into your mouth cavity, close the glottis, and use that trapped air for all subsequent equalisations. This technique allows equalization to 30m, 40m, and beyond without lung air.",
    options: [],
  },
  {
    id: "ascent_pain",
    isLeaf: true,
    question: "Reverse block — ascent barotrauma",
    answer:
      "Pain on ascent (reverse block) occurs when air is trapped in the middle ear or sinuses and cannot escape as pressure decreases. Causes: (1) You over-pressurised on descent, locking air behind a closed Eustachian tube. (2) Decongestant wore off during the dive. Fix: Ascend very slowly; swallow or try gentle jaw movements to release trapped air. Never hold your breath on ascent — exhale slowly. If pain is severe, stop ascending temporarily and wait for the tube to open. If a reverse block occurs regularly, get an ENT evaluation.",
    options: [],
  },
  {
    id: "one_ear",
    isLeaf: true,
    question: "Unilateral equalisation failure",
    answer:
      "One blocked ear usually means asymmetric Eustachian tube anatomy or localised inflammation on that side. Strategies: (1) Tilt your head so the blocked ear faces up on descent — this uses gravity to help open the tube. (2) Try equalising on the surface before duck-diving. (3) If the pattern persists, consult an ENT specialist — a narrow or tortuous tube on one side is common and sometimes treatable. Do not dive if one ear consistently refuses to equalize at depth.",
    options: [],
  },
  {
    id: "click_no_relief",
    isLeaf: true,
    question: "Click without pressure relief — patent Eustachian tube check",
    answer:
      "A click that doesn't relieve pressure is usually the jaw joint (TMJ) or soft palate, not the Eustachian tube opening. Confirm real equalisation: You should feel a small 'pop' AND any pressure sensation in the ear should immediately release. If you hear clicks but the pressure builds anyway, the tube is not actually opening. Re-drill Frenzel from scratch focusing on the T/K tongue motion — ensure it is the tongue piston driving air into the ear, not a jaw or neck movement.",
    options: [],
  },
];

const TECHNIQUES = [
  {
    name: "Valsalva",
    ease: "Easy to learn",
    depthLimit: "~15m",
    curve: "1–2 sessions",
    usedBy: "Scuba divers, beginners",
    how: "Close mouth, pinch nose, blow gently. Lung pressure forces air through Eustachian tubes.",
    limit: "Fails when lungs compress too much (below ~15m). Risk of oval window damage if over-pressured.",
    colour: "#a3abbd",
  },
  {
    name: "Frenzel",
    ease: "Moderate",
    depthLimit: "~25–30m",
    curve: "2–8 weeks dry-land",
    usedBy: "AIDA 2+ freedivers",
    how: "Pinch nose, close glottis, drive tongue upward (T/K motion). Tongue acts as a piston, independent of lung pressure.",
    limit: "Limited by air reservoir in mouth/pharynx. Runs out around 25–30m on a full breath.",
    colour: "var(--fai-accent)",
  },
  {
    name: "Mouthfill",
    ease: "Advanced",
    depthLimit: "40m+",
    curve: "3–12 months",
    usedBy: "AIDA 3+ and competitive freedivers",
    how: "At 15–20m, transfer a full mouthful of air from lungs into the buccal cavity. Close glottis. Use that trapped air as the sole source for all deeper equalisations.",
    limit: "Requires good Frenzel first. Mouthfill capacity runs out around 50–60m for most divers.",
    colour: "#f5c842",
  },
  {
    name: "BTV (Hands-Free)",
    ease: "Very advanced",
    depthLimit: "Unlimited",
    curve: "Years of practice",
    usedBy: "Competitive depth athletes",
    how: "Voluntary opening of the Eustachian tube by muscle contraction alone — no nose-pinch, no hands. Used in no-limits and constant ballast competition.",
    limit: "Extremely rare ability — fewer than 5% of divers achieve reliable BTV.",
    colour: "#c49bff",
  },
];

const EXERCISES = [
  {
    phase: "Week 1–2",
    title: "Discover your soft palate",
    description:
      "Sit comfortably. Inhale half a breath. Pinch your nose firmly. Try to blow very gently while keeping your mouth closed. Notice the air pressure build behind your nose — that's Valsalva. Now, without blowing from the lungs, try to say a silent 'K' sound. Feel the back of the tongue arch upward? That tongue movement, repeated while pinching the nose, is the start of Frenzel.",
    duration: "10 min/day",
    icon: "self_improvement",
  },
  {
    phase: "Week 2–3",
    title: "Isolate the tongue piston",
    description:
      "Using a nose clip (hands-free practice): take a half-breath, close your glottis (hold your breath mid-exhale — feel how the throat seals), then drive your tongue body upward with a 'T', 'K', or 'G' sound. You should feel clicks in your ears. No chest movement should occur. If your chest moves, you are using Valsalva, not Frenzel. Practice 50 reps.",
    duration: "10 min/day",
    icon: "fitness_center",
  },
  {
    phase: "Week 3–5",
    title: "FRC (half-breath) equalisation",
    description:
      "Exhale half your breath before practising — this simulates the lung volume at 10m. With reduced air in the lungs, Valsalva will fail (no lung pressure), but Frenzel should still work. Confirming equalisation at FRC on dry land is the key milestone before attempting it underwater.",
    duration: "5 min/day",
    icon: "air",
  },
  {
    phase: "Week 5–8",
    title: "Pool duck-dive at 2–3m",
    description:
      "In a pool, duck-dive to 2–3m using Frenzel only — no Valsalva backup. Equalise every 30 cm of descent. Return to the surface between each descent. Keep the glottis closed throughout. If anything feels sharp, return to the surface immediately.",
    duration: "Pool session 2×/week",
    icon: "pool",
  },
  {
    phase: "Month 2–3",
    title: "Rope descent to 5m–10m",
    description:
      "Using a descent line in open water, descend feet-first to 5m then 10m, equalising every 30–50 cm before any pressure is felt. This trains the habitual, anticipatory equalisation pattern that protects ears on all dives going forward. When 10m is solid, Frenzel is established.",
    duration: "Open-water session 2×/week",
    icon: "water",
  },
];

export default function EqualilsationClient() {
  const [nodeId, setNodeId] = useState("start");
  const [history, setHistory] = useState<string[]>([]);
  const [showTroubleshooter, setShowTroubleshooter] = useState(false);

  const node = TROUBLESHOOT.find((n) => n.id === nodeId)!;

  const handleOption = (nextId: string) => {
    setHistory((h) => [...h, nodeId]);
    setNodeId(nextId);
  };

  const handleBack = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setNodeId(prev);
  };

  const handleReset = () => {
    setHistory([]);
    setNodeId("start");
  };

  return (
    <main
      className="min-h-screen pt-28 pb-24 px-4 md:px-8"
      style={{ background: "#060e1b" }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <p
            className="font-label text-xs uppercase tracking-[0.15em] mb-4"
            style={{ color: "var(--fai-accent)" }}
          >
            Technique Guide
          </p>
          <h1
            className="font-headline text-4xl md:text-6xl font-bold mb-5"
            style={{ color: "#e0e8fb" }}
          >
            Equalisation
          </h1>
          <p
            className="font-body text-lg max-w-2xl mx-auto leading-relaxed"
            style={{ color: "#a3abbd" }}
          >
            The single most important skill in freediving — and the reason most
            beginners plateau. Valsalva, Frenzel, Mouthfill, and BTV compared.
            Plus a 5-step learning programme and interactive troubleshooter.
          </p>
        </div>

        {/* Technique comparison */}
        <section className="mb-16">
          <h2
            className="font-headline text-2xl font-bold mb-8"
            style={{ color: "#e0e8fb" }}
          >
            Technique Comparison
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] font-body text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}>
                  {["Technique", "Depth limit", "Learning curve", "Used by"].map((h) => (
                    <th
                      key={h}
                      className="text-left pb-3 pr-4 font-label text-xs uppercase tracking-widest"
                      style={{ color: "#a3abbd" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TECHNIQUES.map((t) => (
                  <tr
                    key={t.name}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    <td className="py-4 pr-4 font-bold" style={{ color: t.colour }}>
                      {t.name}
                    </td>
                    <td className="py-4 pr-4" style={{ color: "#e0e8fb" }}>
                      {t.depthLimit}
                    </td>
                    <td className="py-4 pr-4" style={{ color: "#a3abbd" }}>
                      {t.curve}
                    </td>
                    <td className="py-4" style={{ color: "#a3abbd" }}>
                      {t.usedBy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Technique detail cards */}
        <section className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-5">
          {TECHNIQUES.map((t) => (
            <div
              key={t.name}
              className="glass rounded-2xl p-6"
              style={{ borderLeft: `3px solid ${t.colour}` }}
            >
              <h3
                className="font-headline text-xl font-bold mb-1"
                style={{ color: t.colour }}
              >
                {t.name}
              </h3>
              <p
                className="font-label text-[11px] uppercase tracking-widest mb-4"
                style={{ color: "rgba(163,171,189,0.5)" }}
              >
                Up to {t.depthLimit} · {t.ease}
              </p>
              <p className="font-body text-sm mb-3" style={{ color: "#e0e8fb" }}>
                {t.how}
              </p>
              <p className="font-body text-xs" style={{ color: "#a3abbd" }}>
                <span style={{ color: "#ff716c" }}>Limit: </span>
                {t.limit}
              </p>
            </div>
          ))}
        </section>

        {/* 5-step exercise programme */}
        <section className="mb-16">
          <h2
            className="font-headline text-2xl font-bold mb-2"
            style={{ color: "#e0e8fb" }}
          >
            5-Phase Frenzel Learning Programme
          </h2>
          <p
            className="font-body text-sm mb-8"
            style={{ color: "#a3abbd" }}
          >
            Follow these phases in order. Do not skip phases — each one builds the
            neurological pattern that the next phase relies on.
          </p>
          <div className="flex flex-col gap-4">
            {EXERCISES.map((ex, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-6 flex gap-5"
              >
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-headline font-bold text-sm"
                    style={{ background: "rgba(var(--fai-accent-rgb),0.12)", color: "var(--fai-accent)" }}
                  >
                    {i + 1}
                  </div>
                  {i < EXERCISES.length - 1 && (
                    <div
                      className="flex-1 w-px"
                      style={{ background: "rgba(var(--fai-accent-rgb),0.12)" }}
                    />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-3 flex-wrap mb-2">
                    <h3
                      className="font-headline text-base font-bold"
                      style={{ color: "#e0e8fb" }}
                    >
                      {ex.title}
                    </h3>
                    <span
                      className="font-label text-[10px] uppercase tracking-widest"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      {ex.phase}
                    </span>
                  </div>
                  <p
                    className="font-body text-sm leading-relaxed mb-3"
                    style={{ color: "#a3abbd" }}
                  >
                    {ex.description}
                  </p>
                  <span
                    className="font-label text-[10px] uppercase tracking-widest"
                    style={{ color: "rgba(163,171,189,0.5)" }}
                  >
                    {ex.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Warning section */}
        <section
          className="mb-16 rounded-2xl p-6"
          style={{
            background: "rgba(255,113,108,0.06)",
            border: "1px solid rgba(255,113,108,0.2)",
          }}
        >
          <h2
            className="font-headline text-xl font-bold mb-4"
            style={{ color: "#ff716c" }}
          >
            When NOT to Dive
          </h2>
          <ul className="flex flex-col gap-3">
            {[
              "Any ear pain on the previous dive — dive with pain only once, and you may dive with pain forever",
              "Cold, congestion, or allergies — swollen Eustachian tubes make equalization impossible and barotrauma near-certain",
              "After recent ear surgery or perforated eardrum — consult an ENT, not a dive instructor",
              "Feeling of fullness or pressure in the ears before you've even entered the water",
              "You've already failed to equalize twice on the same descent — the tube is swollen, rest is the only solution",
            ].map((warning) => (
              <li key={warning} className="flex gap-3 items-start">
                <span
                  className="material-symbols-outlined text-base mt-0.5 shrink-0"
                  style={{ color: "#ff716c" }}
                >
                  warning
                </span>
                <p className="font-body text-sm" style={{ color: "#a3abbd" }}>
                  {warning}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Interactive troubleshooter */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <h2
              className="font-headline text-2xl font-bold"
              style={{ color: "#e0e8fb" }}
            >
              Interactive Troubleshooter
            </h2>
            {!showTroubleshooter && (
              <button
                onClick={() => setShowTroubleshooter(true)}
                className="btn-primary text-sm py-2.5 px-6"
              >
                Open Troubleshooter
              </button>
            )}
          </div>

          {showTroubleshooter && (
            <div
              className="glass neon-border rounded-2xl p-6"
            >
              <p
                className="font-label text-xs uppercase tracking-widest mb-4"
                style={{ color: "var(--fai-accent)" }}
              >
                {node.isLeaf ? "Diagnosis" : "Question"}
              </p>
              <h3
                className="font-headline text-lg font-bold mb-5"
                style={{ color: "#e0e8fb" }}
              >
                {node.question}
              </h3>

              {node.isLeaf ? (
                <div>
                  <p
                    className="font-body text-sm leading-relaxed mb-6"
                    style={{ color: "#a3abbd" }}
                  >
                    {node.answer}
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    {history.length > 0 && (
                      <button
                        onClick={handleBack}
                        className="btn-outline text-sm py-2 px-5"
                      >
                        ← Back
                      </button>
                    )}
                    <button
                      onClick={handleReset}
                      className="btn-primary text-sm py-2 px-5"
                    >
                      Start over
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {node.options.map((opt) => (
                    <button
                      key={opt.next}
                      onClick={() => handleOption(opt.next)}
                      className="text-left font-body text-sm p-4 rounded-xl transition-all"
                      style={{
                        background: "rgba(var(--fai-accent-rgb),0.06)",
                        border: "1px solid rgba(var(--fai-accent-rgb),0.15)",
                        color: "#e0e8fb",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background =
                          "rgba(var(--fai-accent-rgb),0.12)";
                        (e.currentTarget as HTMLButtonElement).style.borderColor =
                          "rgba(var(--fai-accent-rgb),0.4)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background =
                          "rgba(var(--fai-accent-rgb),0.06)";
                        (e.currentTarget as HTMLButtonElement).style.borderColor =
                          "rgba(var(--fai-accent-rgb),0.15)";
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                  {history.length > 0 && (
                    <button
                      onClick={handleBack}
                      className="self-start font-label text-xs uppercase tracking-widest mt-2 transition-colors"
                      style={{ color: "rgba(163,171,189,0.5)" }}
                    >
                      ← Back
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/courses" className="btn-primary text-sm py-3 px-8 text-center">
            Find an AIDA Course in India
          </Link>
          <Link href="/learn" className="btn-outline text-sm py-3 px-8 text-center">
            Back to Learn
          </Link>
        </div>
      </div>
    </main>
  );
}
