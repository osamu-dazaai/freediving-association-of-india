import type { Metadata } from "next";
import BreathHoldTrackerClient from "./BreathHoldTrackerClient";

export const metadata: Metadata = {
  title: "Breath-Hold Progress Tracker — Static Apnea Logger | FAI",
  description:
    "Log your static apnea training sessions and track your breath-hold improvement over time. Free browser-based tool — no account required.",
  keywords: [
    "breath hold tracker",
    "static apnea training log",
    "freediving progress tracker",
    "STA training log",
    "breath hold improvement",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/breath-hold-tracker" },
  openGraph: {
    title: "Breath-Hold Progress Tracker | FAI Tools",
    description: "Track your static apnea sessions and chart breath-hold improvement over time.",
    url: "https://freedivingindia.org/tools/breath-hold-tracker",
    type: "website",
  },
};

export default function BreathHoldTrackerPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          FAI Tools
        </span>
        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4">
          Breath-Hold Tracker
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Log every static apnea session, watch your progress chart grow, and celebrate
          personal bests. All data stays in your browser — no account needed.
        </p>
      </div>
      <BreathHoldTrackerClient />
    </main>
  );
}
