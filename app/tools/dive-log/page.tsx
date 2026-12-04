import type { Metadata } from "next";
import Link from "next/link";
import DiveLogClient from "./DiveLogClient";

export const metadata: Metadata = {
  title: "Dive Log — Track Your Freediving Sessions | FAI Tools",
  description:
    "Free browser-based freediving dive log. Record depth, duration, discipline, location, and notes. All data stored locally on your device — no account needed.",
  keywords: [
    "freediving dive log",
    "freediving session tracker",
    "breath hold log",
    "freediving training log",
    "dive log app India",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/dive-log" },
  openGraph: {
    title: "Dive Log — Track Your Freediving Sessions | FAI",
    description: "Log your freediving sessions, track PBs per discipline, and export your history as CSV.",
    url: "https://freedivingindia.org/tools/dive-log",
    type: "website",
  },
};

export default function DiveLogPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-24 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      {/* Header */}
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          <Link
            href="/tools"
            className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors"
          >
            ← Tools
          </Link>
        </div>
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Free Tool · Browser-only
        </span>
        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4 leading-none">
          Dive Log
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Track your freediving sessions, monitor personal bests per discipline, and
          export your history as CSV. All data is stored privately in your browser —
          nothing is sent to any server.
        </p>
      </div>

      {/* Privacy notice */}
      <div
        className="p-4 rounded-lg mb-10 flex gap-3 items-start"
        style={{ background: "rgba(var(--fai-accent-rgb),0.05)", border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
      >
        <span className="material-symbols-outlined text-lg flex-shrink-0 mt-0.5" style={{ color: "var(--fai-accent)" }}>
          lock
        </span>
        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
          Your dive log lives in <strong className="text-on-surface">your browser&apos;s localStorage</strong>.
          It is not synced, not backed up, and not visible to FAI. Use the CSV export to back up your data
          before clearing your browser cache.
        </p>
      </div>

      {/* Client interactive section */}
      <DiveLogClient />

      {/* Footer links */}
      <div
        className="mt-16 p-8 text-center"
        style={{
          background: "rgba(var(--fai-accent-rgb),0.04)",
          border: "1px solid rgba(var(--fai-accent-rgb),0.1)",
          borderRadius: 12,
        }}
      >
        <p className="font-body text-sm text-on-surface-variant mb-4">
          Improve your next session with structured training tools.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/tools/breathing-tables" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
            Breathing Tables →
          </Link>
          <Link href="/tools/depth-calculator" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
            Depth Calculator →
          </Link>
          <Link href="/training" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
            Training Plans →
          </Link>
          <Link href="/learn/physiology" className="font-label text-xs uppercase tracking-wider" style={{ color: "rgba(163,171,189,0.6)" }}>
            Physiology Guide →
          </Link>
        </div>
      </div>
    </main>
  );
}
