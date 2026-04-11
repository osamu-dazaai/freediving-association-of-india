"use client";

import Link from "next/link";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20"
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

      <div className="max-w-5xl mx-auto space-y-8 relative z-10">
        <div className="reveal">
          <span
            className="block font-label text-xs uppercase tracking-[0.4em] mb-6"
            style={{ color: "#00F0FF", opacity: 0.8 }}
          >
            ESTABLISHED 2026 · INDIA&apos;S NATIONAL BODY
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-headline font-black leading-[0.88] tracking-tighter text-on-surface uppercase glow">
            Freediving
            <br />
            Association
            <br />
            <span style={{ color: "#00F0FF" }}>of India</span>
          </h1>
        </div>

        <p
          className="text-xl md:text-2xl font-body font-light tracking-wide max-w-2xl mx-auto reveal d2"
          style={{ color: "#9ac7ff" }}
        >
          Dive Deeper. Go Further.
          <br />
          Experience the silence of the abyss.
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-4 reveal d4">
          <a
            href="https://forms.gle/ahcqe9SZi84e8ksJ7"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-base"
          >
            Dive In ↓
          </a>
          <Link
            href="#about"
            className="group flex items-center gap-2 font-headline font-bold transition-colors text-sm uppercase tracking-widest"
            style={{ color: "#a3abbd" }}
          >
            Learn More
          </Link>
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
            background: "linear-gradient(to bottom, rgba(0,240,255,0.6), transparent)",
          }}
        />
      </div>
    </section>
  );
}
