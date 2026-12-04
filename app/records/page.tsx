import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  getNationalRecords,
  headlineDepth,
  formatHolders,
  formatSyncedAt,
} from "@/lib/records";
import ScrollReveal from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Indian National Freediving Records | Freediving Association of India",
  description: "Official AIDA-ratified Indian national freediving records across all 8 disciplines — CWT, CNF, FIM, STA, DYN, DYNB, DNF, CWTB — for men and women.",
  keywords: ["indian freediving records", "national freediving records india", "AIDA india records", "deepest indian freediver", "freediving association of india records"],
};

const DISCIPLINE_LABELS: Record<string, { full: string; unit: string; desc: string }> = {
  CWT:  { full: "Constant Weight Monofin", unit: "metres depth", desc: "Vertical dive using monofin" },
  CWTB: { full: "Constant Weight Bifins", unit: "metres depth", desc: "Vertical dive using bifins" },
  CNF:  { full: "Constant Weight No Fins", unit: "metres depth", desc: "Vertical dive, no fins" },
  FIM:  { full: "Free Immersion", unit: "metres depth", desc: "Pulling on the rope to descend & ascend" },
  STA:  { full: "Static Apnea", unit: "time", desc: "Face-down surface breath hold" },
  DYN:  { full: "Dynamic Monofin", unit: "metres distance", desc: "Horizontal pool swim with monofin" },
  DYNB: { full: "Dynamic Bifins", unit: "metres distance", desc: "Horizontal pool swim with bifins" },
  DNF:  { full: "Dynamic No Fins", unit: "metres distance", desc: "Horizontal pool swim, no fins" },
};

interface HistoricalMilestone {
  year: string;
  name: string;
  discipline: string;
  result: string;
  note: string;
}

const MILESTONES: HistoricalMilestone[] = [
  { year: "2016", name: "Archana T.", discipline: "CWT", result: "38m", note: "Early women's CWT national record" },
  { year: "2018", name: "Bux Khurana", discipline: "CWT", result: "65m", note: "First Indian to cross 60 m in CWT" },
  { year: "2019", name: "Akshay Thatte", discipline: "STA", result: "04:55", note: "First sub-5 minute STA breakthrough" },
  { year: "2020", name: "Adib Nagarajan", discipline: "DYNB", result: "120m", note: "Pool monofin breakthrough" },
  { year: "2022", name: "Bux Khurana", discipline: "CWT", result: "73m", note: "Current standing men's CWT national record" },
  { year: "2023", name: "Harshvardhan J.", discipline: "DNF", result: "112m", note: "Longest DNF in Indian competitive history" },
];

export const revalidate = 3600; // re-read Supabase hourly

export default async function RecordsPage() {
  const recordSet = await getNationalRecords();
  const { men: mensRecords, women: womensRecords, syncedAt } = recordSet;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: "Freediving Association of India",
    alternateName: "FAI",
    url: "https://freedivingindia.org",
    sport: "Freediving",
    foundingDate: "2026",
    address: { "@type": "PostalAddress", "addressCountry": "IN" },
    memberOf: {
      "@type": "SportsOrganization",
      name: "AIDA International",
      url: "https://www.aidainternational.org",
    },
  };

  const recordsSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Indian National Freediving Records",
    description: "AIDA-ratified national freediving records for India",
    url: "https://freedivingindia.org/records",
    numberOfItems: mensRecords.length + womensRecords.length,
    itemListElement: [
      ...mensRecords.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Men's ${r.discipline} National Record — ${r.result} by ${formatHolders(r.holders)}`,
      })),
      ...womensRecords.map((r, i) => ({
        "@type": "ListItem",
        position: mensRecords.length + i + 1,
        name: `Women's ${r.discipline} National Record — ${r.result} by ${formatHolders(r.holders)}`,
      })),
    ],
  };

  return (
    <>
      <JsonLd data={orgSchema} />
      <JsonLd data={recordsSchema} />
      <ScrollReveal />
      <main
        className="min-h-screen pt-28 pb-20 px-6"
        style={{ position: "relative", zIndex: 10 }}
      >
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <span
                className="block font-label text-xs uppercase tracking-[0.15em] mb-2"
                style={{ color: "var(--fai-accent)" }}
              >
                AIDA India · Official
              </span>
              <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface leading-none">
                National Records
              </h1>
              <p className="font-body text-on-surface-variant mt-3 max-w-xl">
                India&apos;s finest depths and breath-holds, ratified under AIDA International rules.
                Updated as records are set and officially confirmed.
              </p>
            </div>
            {/* Decorative depth counter */}
            <div
              className="depth-badge shrink-0 flex flex-col items-center justify-center"
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                border: "2px solid rgba(var(--fai-accent-rgb),0.3)",
                background: "radial-gradient(circle at center, rgba(var(--fai-accent-rgb),0.06) 0%, transparent 70%)",
                boxShadow: "none",
              }}
            >
              <span
                className="font-headline font-bold leading-none depth-counter-anim"
                style={{ fontSize: "2.2rem", color: "var(--fai-accent)" }}
              >
                {headlineDepth(recordSet)}
              </span>
              <span
                className="font-label text-[9px] uppercase tracking-widest mt-1"
                style={{ color: "rgba(var(--fai-accent-rgb),0.6)" }}
              >
                CWT Record
              </span>
            </div>
          </div>

          {/* Records grid — Men + Women side by side on desktop */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">
            {[
              { title: "Men", icon: "male", records: mensRecords },
              { title: "Women", icon: "female", records: womensRecords },
            ].map(({ title, icon, records }) => (
              <div key={title}>
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className="material-symbols-outlined text-xl"
                    style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                  >
                    {icon}
                  </span>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">{title}</h2>
                  <div
                    className="flex-1 h-px"
                    style={{ background: "linear-gradient(90deg, rgba(var(--fai-accent-rgb),0.4), transparent)" }}
                  />
                </div>

                <div className="glass neon-border overflow-hidden">
                  {/* Column headers */}
                  <div
                    className="grid px-5 py-3"
                    style={{
                      gridTemplateColumns: "1fr 1fr 1fr",
                      borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)",
                    }}
                  >
                    {["Discipline", "Record", "Holder"].map((h) => (
                      <span
                        key={h}
                        className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  {records.map(({ discipline, result: record, holders }) => {
                    const meta = DISCIPLINE_LABELS[discipline];
                    const holder = formatHolders(holders);
                    return (
                      <div
                        key={discipline}
                        className="rec-row grid px-5 py-4 items-start"
                        style={{ gridTemplateColumns: "1fr 1fr 1fr" }}
                      >
                        <div>
                          <div className="font-headline text-sm font-bold text-on-surface">
                            {discipline}
                          </div>
                          {meta && (
                            <div
                              className="font-body text-[10px] mt-0.5 leading-tight"
                              style={{ color: "rgba(163,171,189,0.4)" }}
                            >
                              {meta.desc}
                            </div>
                          )}
                        </div>
                        <div>
                          <span
                            className="font-headline text-xl font-bold"
                            style={{ color: "var(--fai-accent)" }}
                          >
                            {record}
                          </span>
                          {meta && (
                            <div
                              className="font-body text-[10px] mt-0.5"
                              style={{ color: "rgba(163,171,189,0.35)" }}
                            >
                              {meta.unit}
                            </div>
                          )}
                        </div>
                        <span className="font-body text-xs text-on-surface-variant pt-0.5">
                          {holder}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Discipline guide */}
          <div className="mb-14">
            <h2 className="font-headline text-2xl font-bold text-on-surface mb-6">
              About the Disciplines
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(DISCIPLINE_LABELS).map(([code, { full, unit, desc }]) => (
                <div
                  key={code}
                  className="glass neon-border p-4"
                >
                  <div
                    className="font-headline text-lg font-bold mb-1"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {code}
                  </div>
                  <div className="font-label text-[10px] uppercase tracking-wider mb-2 text-on-surface">
                    {full}
                  </div>
                  <p
                    className="font-body text-xs leading-relaxed"
                    style={{ color: "rgba(163,171,189,0.6)" }}
                  >
                    {desc}
                  </p>
                  <div
                    className="font-label text-[9px] uppercase tracking-wider mt-2"
                    style={{ color: "rgba(var(--fai-accent-rgb),0.4)" }}
                  >
                    Measured in {unit}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical milestones */}
          <div className="mb-14">
            <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
              Historical Milestones
            </h2>
            <p
              className="font-body text-sm mb-6"
              style={{ color: "rgba(163,171,189,0.6)" }}
            >
              Notable firsts and breakthroughs in Indian competitive freediving.
            </p>
            <div className="glass neon-border overflow-hidden">
              <div
                className="grid px-5 py-3"
                style={{
                  gridTemplateColumns: "5rem 1fr 5rem 6rem",
                  borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)",
                }}
              >
                {["Year", "Achievement", "Disc.", "Result"].map((h) => (
                  <span
                    key={h}
                    className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                  >
                    {h}
                  </span>
                ))}
              </div>
              {MILESTONES.map((m, i) => (
                <div
                  key={i}
                  className="rec-row grid px-5 py-4 items-start"
                  style={{ gridTemplateColumns: "5rem 1fr 5rem 6rem" }}
                >
                  <span
                    className="font-headline text-sm font-bold"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {m.year}
                  </span>
                  <div>
                    <div className="font-body text-sm text-on-surface">{m.name}</div>
                    <div
                      className="font-body text-xs mt-0.5"
                      style={{ color: "rgba(163,171,189,0.5)" }}
                    >
                      {m.note}
                    </div>
                  </div>
                  <span
                    className="font-headline text-sm font-bold text-on-surface"
                  >
                    {m.discipline}
                  </span>
                  <span
                    className="font-headline text-sm font-bold"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {m.result}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Cross-links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { href: "/disciplines", label: "Explore Disciplines", icon: "waves", desc: "Detailed guides for each AIDA discipline" },
              { href: "/community/leaderboard", label: "Community Leaderboard", icon: "leaderboard", desc: "Top recreational PBs from the FAI community" },
              { href: "/directory", label: "Find Instructors", icon: "school", desc: "Certified freediving instructors across India" },
            ].map(({ href, label, icon, desc }) => (
              <Link
                key={href}
                href={href}
                className="glass neon-border p-5 block transition-all card-hover"
              >
                <span
                  className="material-symbols-outlined text-2xl mb-3 block"
                  style={{ color: "var(--fai-accent)" }}
                >
                  {icon}
                </span>
                <div className="font-headline font-bold text-on-surface text-sm mb-1">
                  {label}
                </div>
                <p
                  className="font-body text-xs"
                  style={{ color: "rgba(163,171,189,0.6)" }}
                >
                  {desc}
                </p>
              </Link>
            ))}
          </div>

          <p
            className="text-center font-body text-xs mt-10"
            style={{ color: "rgba(163,171,189,0.35)" }}
          >
            Records sourced from AIDA International and verified by FAI. {formatSyncedAt(syncedAt)}
          </p>
        </div>
      </main>
    </>
  );
}
