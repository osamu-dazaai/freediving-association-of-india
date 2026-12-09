"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CARD_COLOR, fmtDateRange, hasRole, JURY_ROLES, ORGANISER_ROLES, type CompPublic, type ResultRow } from "@/lib/competition";

type Tab = "overview" | "board" | "me" | "manage" | "judge";

/** Page frame for one competition: title, and links to the views this person can use. */
export default function CompShell({
  comp, tab, loading, notFound, error, children, wide,
}: {
  comp: CompPublic | null;
  tab: Tab;
  loading: boolean;
  notFound: boolean;
  error: string | null;
  children: ReactNode;
  wide?: boolean;
}) {
  const width = wide ? "max-w-7xl" : "max-w-5xl";
  if (loading) {
    return <main className={`min-h-screen pt-28 pb-20 px-6 ${width} mx-auto`}><p className="font-body text-on-surface-variant">Loading…</p></main>;
  }
  if (notFound || !comp) {
    return (
      <main className={`min-h-screen pt-28 pb-20 px-6 ${width} mx-auto`}>
        <h1 className="font-headline text-3xl font-bold text-on-surface">Competition not found</h1>
        <p className="font-body text-on-surface-variant mt-2">Check the link you were sent.</p>
        {error && <p className="mt-4 text-sm font-body" style={{ color: "#ff716c" }}>{error}</p>}
      </main>
    );
  }

  const base = `/comp/${comp.slug}`;
  const tabs: { id: Tab; label: string; href: string; show: boolean }[] = [
    { id: "overview", label: "Start lists & results", href: base, show: true },
    { id: "board", label: "Countdown board", href: `${base}/board`, show: true },
    { id: "me", label: "My entry", href: `${base}/me`, show: true },
    { id: "judge", label: "Judging", href: `${base}/judge`, show: hasRole(comp, JURY_ROLES) },
    { id: "manage", label: "Organise", href: `${base}/manage`, show: hasRole(comp, ORGANISER_ROLES) },
  ];

  return (
    <main className={`min-h-screen pt-28 pb-20 px-4 sm:px-6 ${width} mx-auto`} style={{ position: "relative", zIndex: 10 }}>
      <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
        AIDA competition{comp.venue ? ` · ${comp.venue}` : ""}
      </span>
      <h1 className="font-headline text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">{comp.title}</h1>
      <p className="font-body text-sm mt-1 text-on-surface-variant">{fmtDateRange(comp.starts_on, comp.ends_on)} · times in IST</p>

      <nav className="flex flex-wrap gap-2 mt-6 mb-8">
        {tabs.filter((t) => t.show).map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className="font-label text-[11px] uppercase tracking-wider px-3 py-2 transition-all"
            style={t.id === tab
              ? { background: "rgba(var(--fai-accent-rgb),0.15)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.5)" }
              : { color: "#a3abbd", border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {error && <p className="mb-6 text-sm font-body" style={{ color: "#ff716c" }}>{error}</p>}
      {children}
    </main>
  );
}

export function Panel({ title, children, right }: { title?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="glass neon-border p-5 sm:p-6 mb-6">
      {(title || right) && (
        <div className="flex items-center justify-between gap-3 mb-4">
          {title && <h2 className="font-headline text-xl font-bold text-on-surface">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Msg({ ok, text }: { ok?: boolean; text: string | null }) {
  if (!text) return null;
  return <p className="text-sm font-body mt-3" style={{ color: ok ? "var(--fai-accent)" : "#ff716c" }}>{text}</p>;
}

export const smallBtn = "font-label text-[10px] uppercase tracking-wider px-3 py-1.5 transition-all disabled:opacity-40";
export const smallBtnStyle = { color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.35)" };
export const labelCls = "block font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1";

export function Card({ card }: { card: ResultRow["card"] }) {
  return (
    <span
      className="inline-block w-4 h-5 align-middle"
      title={`${card} card`}
      style={{ background: CARD_COLOR[card], borderRadius: 2, boxShadow: "0 0 0 1px rgba(0,0,0,0.3)" }}
    />
  );
}
