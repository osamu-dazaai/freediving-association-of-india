"use client";

import Link from "next/link";

const stats = [
  { value: "73m", label: "National Record" },
  { value: "AIDA", label: "Affiliated" },
  { value: "2026", label: "Est." },
  { value: "5+", label: "Locations" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-36 pb-28"
      style={{ zIndex: 10 }}
    >
      {/* Rope depth markers */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: "58%", opacity: 0.55 }}
      >
        <div className="rope-mark">
          <div className="rl" />
        </div>
      </div>
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{ top: "84%", opacity: 0.35 }}
      >
        <div className="rope-mark">
          <div className="rl" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto space-y-8 relative z-10 w-full">
        <div className="reveal">
          <span
            className="block font-label text-xs uppercase tracking-[0.15em] mb-6"
            style={{ color: "var(--fai-accent)", opacity: 0.8 }}
          >
            EST. 2026 · INDIA&apos;S NATIONAL BODY
          </span>
          <h1 className="text-[2.6rem] sm:text-5xl md:text-7xl lg:text-[5.5rem] font-headline font-bold leading-[0.95] tracking-tight text-on-surface">
            Freediving
            <br />
            Association
            <br />
            <span style={{ color: "var(--fai-accent)" }}>of India</span>
          </h1>
        </div>

        <p
          className="text-lg md:text-2xl font-body font-light tracking-wide max-w-2xl mx-auto reveal d2"
          style={{ color: "#9ac7ff" }}
        >
          Dive Deeper. Go Further.
          <br className="hidden sm:block" />
          {" "}Experience the silence of the abyss.
        </p>

        {/* CTA buttons — stack on mobile, row on desktop */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 reveal d4">
          <Link href="/learn" className="btn-primary text-base w-full sm:w-auto">
            Start Freediving →
          </Link>
          <Link
            href="/events"
            className="fai-btn-ghost text-sm w-full sm:w-auto text-center"
          >
            Upcoming Events
          </Link>
        </div>

        {/* Stats strip — hidden on very small screens */}
        <div className="hidden sm:grid grid-cols-4 gap-3 pt-4 reveal d4 max-w-xl mx-auto w-full">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div
                className="font-headline text-2xl font-bold leading-none mb-1"
                style={{ color: "var(--fai-accent)" }}
              >
                {value}
              </div>
              <div className="font-label text-[10px] uppercase tracking-wider" style={{ color: "#a3abbd" }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* Quick links — mobile friendly */}
        <div className="flex flex-wrap justify-center gap-3 pt-2 reveal d4">
          {[
            { href: "/locations", label: "Dive Spots" },
            { href: "/disciplines", label: "Disciplines" },
            { href: "/safety", label: "Safety" },
            { href: "/community/leaderboard", label: "Leaderboard" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="font-label text-[11px] uppercase tracking-widest px-3 py-1.5 transition-colors"
              style={{
                color: "rgba(163,171,189,0.8)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
                borderRadius: 4,
              }}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ opacity: 0.35 }}
      >
        <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
          Scroll to descend
        </span>
        <div
          className="w-px h-8"
          style={{
            background: "linear-gradient(to bottom, rgba(var(--fai-accent-rgb),0.6), transparent)",
          }}
        />
      </div>
    </section>
  );
}
