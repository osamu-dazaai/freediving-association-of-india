import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "India Freediving Season Planner — Best Time to Dive | FAI",
  description:
    "Month-by-month season guide for every Indian freediving destination: Andaman Islands, Bhogwe, Netrani, Lakshadweep, and Pondicherry. Water temperature, visibility, and crowd levels.",
  keywords: [
    "best time freediving India",
    "freediving season India",
    "Andaman freediving season",
    "Lakshadweep diving season",
    "Netrani freediving best time",
    "Pondicherry freediving season",
    "India diving conditions",
  ],
  alternates: { canonical: "https://freedivingindia.org/plan" },
  openGraph: {
    title: "India Freediving Season Planner | FAI",
    description:
      "Month-by-month conditions for Andaman, Bhogwe, Netrani, Lakshadweep, and Pondicherry. Plan the perfect freediving trip.",
    url: "https://freedivingindia.org/plan",
    type: "website",
  },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Rating = "best" | "good" | "fair" | "avoid";

interface MonthData {
  rating: Rating;
  tempC: number;
  visM: number;
  crowds: "Low" | "Moderate" | "High";
}

interface Location {
  id: string;
  name: string;
  shortName: string;
  state: string;
  bestMonths: string;
  whyBest: string;
  tempRange: string;
  visRange: string;
  depthRange: string;
  months: MonthData[];
}

const locations: Location[] = [
  {
    id: "andaman",
    name: "Andaman Islands",
    shortName: "Andaman",
    state: "Andaman & Nicobar",
    bestMonths: "Nov – Apr",
    whyBest: "Northeast monsoon has passed, seas are calm, visibility peaks at 25–30m, water at 27–29°C. Havelock Island's Elephant Beach and Neil Island sites are at their finest.",
    tempRange: "26–30°C",
    visRange: "10–30m",
    depthRange: "0–40m",
    months: [
      { rating: "good",  tempC: 27, visM: 20, crowds: "High" },
      { rating: "best",  tempC: 27, visM: 25, crowds: "Moderate" },
      { rating: "best",  tempC: 28, visM: 28, crowds: "Low" },
      { rating: "best",  tempC: 29, visM: 25, crowds: "Low" },
      { rating: "good",  tempC: 29, visM: 18, crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 8,  crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 6,  crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 6,  crowds: "Low" },
      { rating: "avoid", tempC: 28, visM: 8,  crowds: "Low" },
      { rating: "fair",  tempC: 28, visM: 15, crowds: "Low" },
      { rating: "good",  tempC: 27, visM: 22, crowds: "Moderate" },
      { rating: "best",  tempC: 27, visM: 25, crowds: "High" },
    ],
  },
  {
    id: "bhogwe",
    name: "Bhogwe / Konkan Coast",
    shortName: "Bhogwe",
    state: "Maharashtra",
    bestMonths: "Oct – Feb",
    whyBest: "Post-monsoon clears the water. The rocky reef wall drops to 25m with good visibility. Cooler water (24–26°C) rewards those who wear a 5mm wetsuit. The Divers of Vingoria run training and guided dives here.",
    tempRange: "22–29°C",
    visRange: "5–20m",
    depthRange: "0–25m",
    months: [
      { rating: "best",  tempC: 24, visM: 18, crowds: "Low" },
      { rating: "best",  tempC: 24, visM: 18, crowds: "Low" },
      { rating: "good",  tempC: 26, visM: 15, crowds: "Low" },
      { rating: "fair",  tempC: 28, visM: 12, crowds: "Low" },
      { rating: "fair",  tempC: 29, visM: 10, crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 3,  crowds: "Low" },
      { rating: "avoid", tempC: 28, visM: 2,  crowds: "Low" },
      { rating: "avoid", tempC: 28, visM: 2,  crowds: "Low" },
      { rating: "avoid", tempC: 27, visM: 4,  crowds: "Low" },
      { rating: "good",  tempC: 26, visM: 14, crowds: "Low" },
      { rating: "best",  tempC: 25, visM: 18, crowds: "Low" },
      { rating: "best",  tempC: 24, visM: 18, crowds: "Low" },
    ],
  },
  {
    id: "netrani",
    name: "Netrani Island",
    shortName: "Netrani",
    state: "Karnataka",
    bestMonths: "Oct – Mar",
    whyBest: "The island's offshore position gives it the best clarity on the Karnataka coast. October–March sees calm seas, visibility up to 20m, and cooler, nutrient-rich water attracting reef fish.",
    tempRange: "24–28°C",
    visRange: "5–20m",
    depthRange: "0–30m",
    months: [
      { rating: "best",  tempC: 25, visM: 18, crowds: "Moderate" },
      { rating: "best",  tempC: 25, visM: 20, crowds: "Low" },
      { rating: "good",  tempC: 27, visM: 15, crowds: "Low" },
      { rating: "fair",  tempC: 28, visM: 10, crowds: "Low" },
      { rating: "fair",  tempC: 28, visM: 8,  crowds: "Low" },
      { rating: "avoid", tempC: 28, visM: 3,  crowds: "Low" },
      { rating: "avoid", tempC: 27, visM: 2,  crowds: "Low" },
      { rating: "avoid", tempC: 27, visM: 2,  crowds: "Low" },
      { rating: "avoid", tempC: 27, visM: 4,  crowds: "Low" },
      { rating: "good",  tempC: 26, visM: 14, crowds: "Low" },
      { rating: "good",  tempC: 25, visM: 16, crowds: "Low" },
      { rating: "best",  tempC: 25, visM: 18, crowds: "Moderate" },
    ],
  },
  {
    id: "lakshadweep",
    name: "Lakshadweep",
    shortName: "Lakshadweep",
    state: "Union Territory",
    bestMonths: "Nov – Apr",
    whyBest: "Crystal-clear lagoon water with 30m+ visibility in peak season. Agatti and Bangaram offer warm, calm, protected freediving. Permit requirements keep crowds low year-round.",
    tempRange: "27–30°C",
    visRange: "15–35m",
    depthRange: "0–40m",
    months: [
      { rating: "best",  tempC: 28, visM: 30, crowds: "Low" },
      { rating: "best",  tempC: 28, visM: 32, crowds: "Low" },
      { rating: "best",  tempC: 29, visM: 30, crowds: "Low" },
      { rating: "best",  tempC: 30, visM: 28, crowds: "Low" },
      { rating: "good",  tempC: 30, visM: 20, crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 8,  crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 6,  crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 6,  crowds: "Low" },
      { rating: "avoid", tempC: 29, visM: 8,  crowds: "Low" },
      { rating: "fair",  tempC: 28, visM: 18, crowds: "Low" },
      { rating: "good",  tempC: 28, visM: 25, crowds: "Low" },
      { rating: "best",  tempC: 28, visM: 30, crowds: "Low" },
    ],
  },
  {
    id: "pondicherry",
    name: "Pondicherry",
    shortName: "Pondy",
    state: "Puducherry",
    bestMonths: "Feb – Jun",
    whyBest: "Pondicherry's season is inverted compared to the west coast. The northeast monsoon (Oct–Dec) is its rough season. Feb–June brings calm Bay of Bengal conditions and visibility up to 15m on the artificial reef sites.",
    tempRange: "25–30°C",
    visRange: "5–15m",
    depthRange: "0–20m",
    months: [
      { rating: "good",  tempC: 26, visM: 10, crowds: "Low" },
      { rating: "best",  tempC: 26, visM: 14, crowds: "Low" },
      { rating: "best",  tempC: 27, visM: 15, crowds: "Low" },
      { rating: "best",  tempC: 28, visM: 14, crowds: "Moderate" },
      { rating: "best",  tempC: 29, visM: 12, crowds: "Moderate" },
      { rating: "good",  tempC: 30, visM: 10, crowds: "Low" },
      { rating: "fair",  tempC: 29, visM: 8,  crowds: "Low" },
      { rating: "fair",  tempC: 29, visM: 8,  crowds: "Low" },
      { rating: "fair",  tempC: 29, visM: 7,  crowds: "Low" },
      { rating: "avoid", tempC: 28, visM: 5,  crowds: "Low" },
      { rating: "avoid", tempC: 27, visM: 4,  crowds: "Low" },
      { rating: "fair",  tempC: 26, visM: 8,  crowds: "Low" },
    ],
  },
];

const ratingStyle: Record<Rating, { bg: string; text: string; label: string }> = {
  best:  { bg: "rgba(34,197,94,0.18)",   text: "#22c55e", label: "Best" },
  good:  { bg: "rgba(var(--fai-accent-rgb),0.14)",   text: "var(--fai-accent)", label: "Good" },
  fair:  { bg: "rgba(245,158,11,0.14)",  text: "#f59e0b", label: "Fair" },
  avoid: { bg: "rgba(255,113,108,0.12)", text: "#ff716c", label: "Avoid" },
};

const faqs = [
  {
    q: "When is the best time to go freediving in India overall?",
    a: "November to April is the prime window for most Indian freediving destinations. The northeast monsoon ends by November on the Andaman and Lakshadweep coasts, while the southwest monsoon (June–September) affects the west coast and Konkan. For year-round diving, the Andaman Islands and Lakshadweep offer the longest peak seasons.",
  },
  {
    q: "How does underwater visibility compare across Indian freediving locations?",
    a: "It depends on the place and the month. In their best months, Lakshadweep's lagoons reach 30–40m, the Andaman Islands 20–30m, and Netrani and Bhogwe on the mainland coast 15–20m. Lakshadweep and the Andamans need permits and advance planning; the mainland sites are easier to reach. Use the month-by-month guide above to compare.",
  },
  {
    q: "Can I freedive in India during the monsoon season?",
    a: "Most dive sites in India are unsafe or inaccessible during the southwest monsoon (June–September). The Andaman Sea and Lakshadweep experience rough swells, strong currents, and zero visibility. Pondicherry, on the Bay of Bengal, has its rough season during the northeast monsoon (October–December) instead. There is no Indian site with good year-round conditions.",
  },
  {
    q: "Is the water warm enough to freedive in India without a thick wetsuit?",
    a: "Indian waters are generally warm — 26–30°C in most dive sites during peak season. A 3mm wetsuit or shorty is sufficient for the Andamans and Lakshadweep. The Konkan coast (Bhogwe, Netrani) drops to 22–24°C in winter, where a 5mm wetsuit is recommended, especially for multiple dives.",
  },
  {
    q: "How do I get a permit to freedive in Lakshadweep?",
    a: "Foreign nationals require a special entry permit for Lakshadweep issued by the UT administration, obtained before arrival. Indian nationals do not need a special permit but must book through an authorised tour operator. Only designated islands are open to tourists — Agatti, Bangaram, Kadmat, and Minicoy are the main diving destinations.",
  },
  {
    q: "What are the best months for freediving in Andaman?",
    a: "December to April is the prime Andaman freediving season — water is calm, visibility peaks at 25–30m, and the northeast monsoon has fully cleared. March and April see the warmest water (28–29°C). December and January are the peak tourist months — expect more boats and people at popular sites.",
  },
  {
    q: "Is Pondicherry good for freediving beginners?",
    a: "Yes. Pondicherry (Auroville Beach area) has gentle, calm conditions from February to May, with an artificial reef at 10–12m depth that is suitable for AIDA 1–2 level divers. Visibility is lower than the Andamans (10–15m maximum) but conditions are predictable and several certified instructors are based there year-round.",
  },
  {
    q: "What is the water temperature like for freediving in Netrani Island?",
    a: "Netrani Island off the Karnataka coast has water temperatures between 24–28°C. October to March is the best season — calm seas, visibility up to 20m. It is a day trip from Murdeshwar or Gokarna. The island has no accommodation — you travel by boat and return the same day.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function PlanPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-4 md:px-6 max-w-6xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={faqSchema} />

      {/* Header */}
      <div className="mb-16">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Trip Planning
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          India Season Planner
        </h1>
        <p className="font-body text-xl text-on-surface-variant max-w-2xl leading-relaxed">
          Month-by-month conditions for every major Indian freediving destination.
          Plan around the monsoons and book at peak season for the best
          underwater experience.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-12">
        {(Object.entries(ratingStyle) as [Rating, typeof ratingStyle[Rating]][]).map(([key, s]) => (
          <div
            key={key}
            className="flex items-center gap-2 px-3 py-1.5 rounded"
            style={{ background: s.bg, border: `1px solid ${withAlpha(s.text, "30")}` }}
          >
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.text }} />
            <span className="font-label text-[11px] uppercase tracking-wider" style={{ color: s.text }}>
              {s.label}
            </span>
          </div>
        ))}
        <span className="font-body text-xs text-on-surface-variant self-center ml-2">
          Based on typical conditions — always check local weather before travel.
        </span>
      </div>

      {/* Season grid per location */}
      {locations.map((loc) => (
        <section
          key={loc.id}
          className="mb-16 glass p-6 md:p-8"
          style={{ border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-2xl font-bold text-on-surface">
                {loc.name}
              </h2>
              <p className="font-body text-sm text-on-surface-variant mt-1">{loc.state}</p>
            </div>
            <div className="flex flex-wrap gap-3 md:text-right">
              {[
                { label: "Water temp", value: loc.tempRange },
                { label: "Visibility", value: loc.visRange },
                { label: "Depth range", value: loc.depthRange },
              ].map((s) => (
                <div
                  key={s.label}
                  className="text-center px-3 py-2 rounded"
                  style={{ background: "rgba(var(--fai-accent-rgb),0.06)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
                >
                  <div className="font-body text-sm font-bold text-on-surface">{s.value}</div>
                  <div className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-6 md:grid-cols-12 gap-1.5 mb-6">
            {loc.months.map((m, i) => {
              const s = ratingStyle[m.rating];
              return (
                <div
                  key={i}
                  className="rounded p-2 text-center"
                  style={{ background: s.bg, border: `1px solid ${withAlpha(s.text, "25")}` }}
                  title={`${MONTHS[i]}: ${m.tempC}°C, ${m.visM}m vis, ${m.crowds} crowds`}
                >
                  <div className="font-label text-[9px] uppercase tracking-wide text-on-surface-variant mb-1">
                    {MONTHS[i]}
                  </div>
                  <div className="font-body text-xs font-bold" style={{ color: s.text }}>
                    {m.tempC}°
                  </div>
                  <div className="font-label text-[9px] text-on-surface-variant">
                    {m.visM}m
                  </div>
                </div>
              );
            })}
          </div>

          {/* Best months callout */}
          <div
            className="flex gap-3 p-4 rounded-lg"
            style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.2)" }}
          >
            <span className="material-symbols-outlined text-xl flex-shrink-0 mt-0.5" style={{ color: "#22c55e" }}>
              star
            </span>
            <div>
              <strong className="font-body text-sm text-on-surface">
                Best season: {loc.bestMonths}
              </strong>
              <p className="font-body text-sm text-on-surface-variant mt-1 leading-relaxed">
                {loc.whyBest}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-5">
            <Link
              href={`/locations/${loc.id}`}
              className="font-label text-xs uppercase tracking-wider transition-opacity hover:opacity-70"
              style={{ color: "var(--fai-accent)" }}
            >
              Full location guide →
            </Link>
            <Link
              href="/courses"
              className="font-label text-xs uppercase tracking-wider transition-opacity hover:opacity-70"
              style={{ color: "rgba(163,171,189,0.6)" }}
            >
              Find a course here →
            </Link>
          </div>
        </section>
      ))}

      {/* Quick decision table */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Where to Go Each Month
        </h2>
        <div className="overflow-x-auto rounded-lg" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
          <table className="w-full font-body text-sm">
            <thead>
              <tr style={{ background: "rgba(var(--fai-accent-rgb),0.06)" }}>
                <th className="px-4 py-3 text-left font-label text-[10px] uppercase tracking-widest text-on-surface-variant">Month</th>
                {locations.map((l) => (
                  <th key={l.id} className="px-4 py-3 text-center font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                    {l.shortName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTHS.map((month, mi) => (
                <tr
                  key={month}
                  style={{
                    background: mi % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                    borderTop: "1px solid rgba(255,255,255,0.04)",
                  }}
                >
                  <td className="px-4 py-3 font-label text-xs text-on-surface-variant">{month}</td>
                  {locations.map((loc) => {
                    const m = loc.months[mi];
                    const s = ratingStyle[m.rating];
                    return (
                      <td key={loc.id} className="px-4 py-3 text-center">
                        <span
                          className="font-label text-[10px] uppercase tracking-wide px-2 py-0.5 rounded"
                          style={{ background: s.bg, color: s.text }}
                        >
                          {s.label}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Packing tips by season */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          What to Pack by Season
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              season: "Peak Season (Nov – Apr)",
              color: "#22c55e",
              items: [
                "3mm shortie or full wetsuit",
                "Low-volume freediving mask",
                "Carbon or fibreglass fins",
                "Rash guard for sun (surface intervals)",
                "Weight belt + 2–4kg weights",
                "Safety lanyard",
                "Reef-safe sunscreen",
              ],
            },
            {
              season: "Shoulder Season (May, Oct)",
              color: "#f59e0b",
              items: [
                "5mm wetsuit (Konkan coast)",
                "3mm for Andaman shoulder",
                "Check local weather 48h ahead",
                "Expect variable visibility",
                "Boat trips may be weather-dependent",
                "Flexible itinerary recommended",
              ],
            },
            {
              season: "Monsoon (Jun – Sep)",
              color: "#ff716c",
              items: [
                "Most sites closed or inaccessible",
                "Use this time for pool training",
                "Focus on dry equalization practice",
                "Indoor CO₂/O₂ table sessions",
                "Study physiology and technique",
                "Pondicherry is open (Bay of Bengal)",
              ],
            },
          ].map((s) => (
            <div
              key={s.season}
              className="glass p-6"
              style={{ border: `1px solid ${withAlpha(s.color, "25")}` }}
            >
              <h3
                className="font-headline text-base font-bold mb-4"
                style={{ color: s.color }}
              >
                {s.season}
              </h3>
              <ul className="space-y-2">
                {s.items.map((item) => (
                  <li key={item} className="flex gap-2 font-body text-sm text-on-surface-variant">
                    <span style={{ color: s.color }}>›</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Season FAQ
        </h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="glass p-6 group"
              style={{ border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <summary className="font-headline text-base font-bold text-on-surface cursor-pointer list-none flex justify-between items-start gap-4">
                {faq.q}
                <span
                  className="material-symbols-outlined text-xl flex-shrink-0 transition-transform group-open:rotate-180"
                  style={{ color: "var(--fai-accent)" }}
                >
                  expand_more
                </span>
              </summary>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mt-4">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="glass neon-border p-10 text-center">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Ready to Book Your Trip?
        </h2>
        <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto">
          Find certified instructors and schools near your chosen destination, or
          explore what each location has to offer underwater.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/courses" className="fai-btn">
            Find a Course
          </Link>
          <Link href="/locations" className="fai-btn" style={{ background: "transparent", border: "1px solid rgba(var(--fai-accent-rgb),0.4)" }}>
            Location Guides
          </Link>
          <Link href="/tools/safety-checklist" className="fai-btn" style={{ background: "transparent", border: "1px solid rgba(var(--fai-accent-rgb),0.4)" }}>
            Pre-Dive Checklist
          </Link>
        </div>
      </section>
    </main>
  );
}
