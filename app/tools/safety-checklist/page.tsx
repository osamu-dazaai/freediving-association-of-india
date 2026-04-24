import type { Metadata } from "next";
import SafetyChecklistClient from "./SafetyChecklistClient";

export const metadata: Metadata = {
  title: "Pre-Dive Safety Checklist — Freediving | FAI",
  description:
    "Interactive pre-dive safety checklist for freedivers: buddy check, conditions assessment, personal readiness, gear, and emergency preparedness. Printable and saved in your browser.",
  keywords: [
    "freediving safety checklist",
    "pre-dive checklist",
    "freediving buddy check",
    "freediving safety",
    "pre-dive safety",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/safety-checklist" },
  openGraph: {
    title: "Pre-Dive Safety Checklist — Freediving | FAI",
    description:
      "30+ critical safety checks before every freediving session. Interactive, printable, and saved in your browser.",
    url: "https://freedivingindia.org/tools/safety-checklist",
    type: "website",
  },
};

export default function SafetyChecklistPage() {
  return (
    <main className="min-h-screen" style={{ background: "#060e1b" }}>
      <section className="pt-36 pb-10 px-4 text-center max-w-3xl mx-auto">
        <p
          className="font-label text-xs tracking-[0.3em] uppercase mb-4"
          style={{ color: "#ff716c" }}
        >
          Safety Tool
        </p>
        <h1
          className="font-headline font-black tracking-tighter leading-none mb-6"
          style={{ fontSize: "clamp(2.2rem,6vw,4.5rem)", color: "#e8edf5" }}
        >
          Pre-Dive Safety Checklist
        </h1>
        <p className="font-body text-lg leading-relaxed" style={{ color: "#a3abbd" }}>
          Run through every critical check before entering the water. Items marked{" "}
          <span style={{ color: "#ff716c", fontWeight: 700 }}>Critical</span> must be
          checked before any dive — no exceptions.
        </p>
      </section>
      <SafetyChecklistClient />
    </main>
  );
}
