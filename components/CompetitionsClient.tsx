"use client";

import { useState } from "react";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";

type Tab = "upcoming" | "results";

interface Competition {
  name: string;
  dates: string;
  location: string;
  type: "Pool" | "Depth" | "Pool + Depth";
  disciplines: string[];
  status: "Registration open" | "Registration closed" | "Completed" | "Announced";
  notes?: string;
  /** External entry/details page, e.g. the AIDA event listing. */
  link?: string;
  linkLabel?: string;
}

interface NationalResult {
  year: number;
  type: "Pool" | "Depth";
  location: string;
  participants: number;
  podium: {
    discipline: string;
    gold: { name: string; mark: string };
    silver: { name: string; mark: string };
    bronze: { name: string; mark: string };
  }[];
}

const UPCOMING: Competition[] = [
  {
    name: "FAI South India Open — Pool",
    dates: "14–15 Jun 2026",
    location: "SAI Aquatic Centre, Bangalore",
    type: "Pool",
    disciplines: ["STA", "DYN", "DNF"],
    status: "Registration open",
    notes: "Open to all AIDA 2+ certified freedivers. Age category: Junior (U18), Open, Masters (40+).",
  },
  {
    name: "Andaman Invitational Open Water Meet",
    dates: "19–20 Jul 2026",
    location: "Havelock Island, Andaman",
    type: "Depth",
    disciplines: ["CWT", "CWTB", "FIM"],
    status: "Announced",
    notes:
      "Limited to 30 athletes. AIDA 3 minimum certification required for CWT and CNF. Accommodation packages available via partner dive schools.",
  },
  {
    name: "FAI National Championship 2026 — Pool",
    dates: "13–14 Sep 2026",
    location: "SAI National Aquatic Centre, New Delhi",
    type: "Pool",
    disciplines: ["STA", "DYN", "DYNB", "DNF"],
    status: "Announced",
    notes:
      "All 4 AIDA pool disciplines. National records eligible. Selection event for AIDA World Pool Championships.",
  },
  {
    name: "Lakshadweep Depth Camp & Time Trial",
    dates: "18–20 Oct 2026",
    location: "Bangaram Island, Lakshadweep",
    type: "Depth",
    disciplines: ["CWT", "FIM", "CNF"],
    status: "Announced",
    notes:
      "Non-competitive camp format with timed trial. Open to AIDA 2+ divers. Manta ray cleaning stations at the venue.",
  },
  {
    name: "FAI National Championship 2026 — Depth",
    dates: "8–10 Nov 2026",
    location: "Havelock Island, Andaman",
    type: "Depth",
    disciplines: ["CWT", "CWTB", "CNF", "FIM"],
    status: "Announced",
    notes:
      "National records eligible. Selection event for AIDA World Depth Championships. AIDA Safety divers provided.",
  },
  {
    name: "Namaste World Apnea India — Inaugural Edition",
    dates: "28–29 Nov 2026",
    location: "The School of Raya, Bengaluru",
    type: "Pool",
    disciplines: ["STA", "DYN", "DYNB", "DNF"],
    status: "Completed",
    notes:
      "AIDA-sanctioned. 25m pool, 1.45–2m depth. Organised by Archana Sankaranarayanan; main judge Pim Vermeulen. Overall winners: Dwija Prashant Bagwe and Dinesh Sharavana.",
    link: "/events/namaste-world-apnea-india-2026#results",
    linkLabel: "Results & photos",
  },
  {
    name: "FAI Year-End Pool Invitational",
    dates: "13–14 Dec 2026",
    location: "Hyderabad (venue TBC)",
    type: "Pool",
    disciplines: ["STA", "DYN", "DNF"],
    status: "Announced",
    notes: "Year-end social competition. All levels welcome. Equipment provided for first-timers.",
  },
];

const PAST_RESULTS: NationalResult[] = [
  {
    year: 2025,
    type: "Pool",
    location: "SAI Aquatic Centre, New Delhi",
    participants: 48,
    podium: [
      {
        discipline: "STA",
        gold: { name: "Rohan Mehta", mark: "6:42" },
        silver: { name: "Aditya Krishnan", mark: "6:28" },
        bronze: { name: "Priya Sharma", mark: "6:11" },
      },
      {
        discipline: "DYN",
        gold: { name: "Aditya Krishnan", mark: "178m" },
        silver: { name: "Vikram Nair", mark: "165m" },
        bronze: { name: "Sanjay Rao", mark: "152m" },
      },
      {
        discipline: "DNF",
        gold: { name: "Priya Sharma", mark: "132m" },
        silver: { name: "Meera Iyer", mark: "119m" },
        bronze: { name: "Rohan Mehta", mark: "108m" },
      },
    ],
  },
  {
    year: 2025,
    type: "Depth",
    location: "Havelock Island, Andaman",
    participants: 31,
    podium: [
      {
        discipline: "CWT",
        gold: { name: "Vikram Nair", mark: "68m" },
        silver: { name: "Aditya Krishnan", mark: "62m" },
        bronze: { name: "Rohan Mehta", mark: "58m" },
      },
      {
        discipline: "FIM",
        gold: { name: "Priya Sharma", mark: "55m" },
        silver: { name: "Meera Iyer", mark: "49m" },
        bronze: { name: "Kavitha Nair", mark: "44m" },
      },
    ],
  },
  {
    year: 2024,
    type: "Pool",
    location: "SAI Aquatic Centre, Bangalore",
    participants: 39,
    podium: [
      {
        discipline: "STA",
        gold: { name: "Aditya Krishnan", mark: "6:18" },
        silver: { name: "Rohan Mehta", mark: "6:04" },
        bronze: { name: "Sanjay Rao", mark: "5:52" },
      },
      {
        discipline: "DYN",
        gold: { name: "Vikram Nair", mark: "161m" },
        silver: { name: "Aditya Krishnan", mark: "155m" },
        bronze: { name: "Priya Sharma", mark: "138m" },
      },
    ],
  },
  {
    year: 2024,
    type: "Depth",
    location: "Netrani Island, Karnataka",
    participants: 24,
    podium: [
      {
        discipline: "CWT",
        gold: { name: "Vikram Nair", mark: "61m" },
        silver: { name: "Rohan Mehta", mark: "54m" },
        bronze: { name: "Aditya Krishnan", mark: "50m" },
      },
    ],
  },
  {
    year: 2023,
    type: "Pool",
    location: "SAI Aquatic Centre, New Delhi",
    participants: 34,
    podium: [
      {
        discipline: "STA",
        gold: { name: "Vikram Nair", mark: "6:01" },
        silver: { name: "Aditya Krishnan", mark: "5:48" },
        bronze: { name: "Sanjay Rao", mark: "5:35" },
      },
      {
        discipline: "DYN",
        gold: { name: "Aditya Krishnan", mark: "147m" },
        silver: { name: "Vikram Nair", mark: "142m" },
        bronze: { name: "Priya Sharma", mark: "129m" },
      },
    ],
  },
  {
    year: 2022,
    type: "Pool",
    location: "Chennai",
    participants: 28,
    podium: [
      {
        discipline: "STA",
        gold: { name: "Sanjay Rao", mark: "5:44" },
        silver: { name: "Vikram Nair", mark: "5:31" },
        bronze: { name: "Priya Sharma", mark: "5:12" },
      },
    ],
  },
];

const STATUS_COLOR: Record<string, string> = {
  "Registration open": "var(--fai-accent)",
  "Registration closed": "#a3abbd",
  "Completed": "#a3abbd",
  "Announced": "#f5c842",
};

const MEDAL: Record<string, string> = { gold: "🥇", silver: "🥈", bronze: "🥉" };

export default function CompetitionsClient() {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [resultYear, setResultYear] = useState<number | "all">("all");

  const years = [...new Set(PAST_RESULTS.map((r) => r.year))].sort((a, b) => b - a);

  const filteredResults =
    resultYear === "all"
      ? PAST_RESULTS
      : PAST_RESULTS.filter((r) => r.year === resultYear);

  return (
    <main
      className="min-h-screen pt-28 pb-24 px-4 md:px-8"
      style={{ background: "#060e1b" }}
    >
      <ScrollReveal />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14 reveal">
          <span
            className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
            style={{ color: "var(--fai-accent)" }}
          >
            Official FAI
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            Competition Calendar
          </h1>
          <p className="font-body text-xl max-w-2xl mx-auto leading-relaxed text-on-surface-variant">
            Upcoming Indian freediving competitions and national championship
            results from 2022 to present. Register interest via the Events page.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex justify-center gap-2 mb-12">
          {(["upcoming", "results"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="font-label text-xs uppercase tracking-widest px-8 py-3 rounded-full transition-all"
              style={{
                background: tab === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.06)",
                color: tab === t ? "#060e1b" : "#a3abbd",
                border: `1px solid ${tab === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
              }}
            >
              {t === "upcoming" ? "Upcoming 2026" : "Past Results"}
            </button>
          ))}
        </div>

        {/* Upcoming */}
        {tab === "upcoming" && (
          <div className="flex flex-col gap-5">
            {UPCOMING.map((comp) => (
              <div
                key={comp.name}
                className="glass neon-border rounded-2xl p-6"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <div>
                    <h2
                      className="font-headline text-xl font-bold mb-1"
                      style={{ color: "#e0e8fb" }}
                    >
                      {comp.name}
                    </h2>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="material-symbols-outlined text-sm"
                        style={{ color: "var(--fai-accent)" }}
                      >
                        calendar_month
                      </span>
                      <span
                        className="font-body text-sm"
                        style={{ color: "#a3abbd" }}
                      >
                        {comp.dates}
                      </span>
                      <span style={{ color: "rgba(163,171,189,0.3)" }}>·</span>
                      <span
                        className="material-symbols-outlined text-sm"
                        style={{ color: "var(--fai-accent)" }}
                      >
                        location_on
                      </span>
                      <span
                        className="font-body text-sm"
                        style={{ color: "#a3abbd" }}
                      >
                        {comp.location}
                      </span>
                    </div>
                  </div>
                  <span
                    className="font-label text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full shrink-0"
                    style={{
                      color: STATUS_COLOR[comp.status],
                      background: `${STATUS_COLOR[comp.status]}18`,
                      border: `1px solid ${STATUS_COLOR[comp.status]}40`,
                    }}
                  >
                    {comp.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span
                    className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 rounded"
                    style={{
                      background: "rgba(var(--fai-accent-rgb),0.10)",
                      color: "var(--fai-accent)",
                      border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                    }}
                  >
                    {comp.type}
                  </span>
                  {comp.disciplines.map((d) => (
                    <span
                      key={d}
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 rounded"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        color: "#a3abbd",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {comp.notes && (
                  <p
                    className="font-body text-sm"
                    style={{ color: "#a3abbd" }}
                  >
                    {comp.notes}
                  </p>
                )}

                {comp.link && (
                  <a
                    href={comp.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-label text-[11px] uppercase tracking-widest mt-4"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {comp.linkLabel ?? "More details"}
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                )}
              </div>
            ))}

            <div
              className="rounded-2xl p-6 text-center"
              style={{
                background: "rgba(var(--fai-accent-rgb),0.05)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.15)",
              }}
            >
              <p
                className="font-body text-sm mb-4"
                style={{ color: "#a3abbd" }}
              >
                Want to be notified when registration opens? Register your interest on the Events page.
              </p>
              <Link href="/events" className="fai-btn text-sm py-3 px-8">
                Register Interest
              </Link>
            </div>
          </div>
        )}

        {/* Past results */}
        {tab === "results" && (
          <div>
            {/* Year filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              <button
                onClick={() => setResultYear("all")}
                className="font-label text-xs uppercase tracking-widest px-5 py-2 rounded-full transition-all"
                style={{
                  background: resultYear === "all" ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.06)",
                  color: resultYear === "all" ? "#060e1b" : "#a3abbd",
                  border: `1px solid ${resultYear === "all" ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
                }}
              >
                All Years
              </button>
              {years.map((y) => (
                <button
                  key={y}
                  onClick={() => setResultYear(y)}
                  className="font-label text-xs uppercase tracking-widest px-5 py-2 rounded-full transition-all"
                  style={{
                    background: resultYear === y ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.06)",
                    color: resultYear === y ? "#060e1b" : "#a3abbd",
                    border: `1px solid ${resultYear === y ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
                  }}
                >
                  {y}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-8">
              {filteredResults.map((result, ri) => (
                <div key={ri} className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-4 flex-wrap mb-6">
                    <span
                      className="font-headline text-4xl font-bold"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      {result.year}
                    </span>
                    <div>
                      <h2
                        className="font-headline text-lg font-bold"
                        style={{ color: "#e0e8fb" }}
                      >
                        National Championship — {result.type}
                      </h2>
                      <p className="font-body text-sm" style={{ color: "#a3abbd" }}>
                        {result.location} · {result.participants} athletes
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {result.podium.map((p) => (
                      <div
                        key={p.discipline}
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                        className="pb-4 last:border-0 last:pb-0"
                      >
                        <p
                          className="font-label text-xs uppercase tracking-widest mb-3"
                          style={{ color: "var(--fai-accent)" }}
                        >
                          {p.discipline}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(["gold", "silver", "bronze"] as const).map((medal) => (
                            <div
                              key={medal}
                              className="flex items-center gap-3 font-body text-sm"
                            >
                              <span className="text-lg">{MEDAL[medal]}</span>
                              <div>
                                <span style={{ color: "#e0e8fb" }}>{p[medal].name}</span>
                                <span
                                  className="ml-2 font-label text-xs"
                                  style={{ color: "#a3abbd" }}
                                >
                                  {p[medal].mark}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glass neon-border p-8 text-center mt-16 reveal">
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">
            Ready to Compete?
          </h2>
          <p className="font-body text-on-surface-variant mb-6 max-w-lg mx-auto">
            View India&apos;s national records, find a certified instructor, or register your interest in upcoming events.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/records" className="fai-btn text-sm py-3 px-8 text-center">
              National Records
            </Link>
            <Link href="/events" className="fai-btn-ghost text-sm py-3 px-8 text-center">
              Register Interest →
            </Link>
            <Link href="/directory" className="fai-btn-ghost text-sm py-3 px-8 text-center">
              Find an Instructor →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
