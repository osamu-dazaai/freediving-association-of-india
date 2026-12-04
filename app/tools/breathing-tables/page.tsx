import type { Metadata } from "next";
import BreathingTables from "@/components/BreathingTables";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Breathing Table Generator — CO₂ & O₂ Tables | FAI",
  description:
    "Free interactive CO₂ and O₂ breathing table generator for freediving. 4 preset protocols (beginner to intermediate) + custom tables from your STA PB. Built-in timer with hook breathing guide, contraction counter, and coach notes. FAI India.",
  keywords: [
    "CO2 table freediving",
    "O2 table freediving",
    "freediving breathing table generator",
    "breath hold training table india",
    "static apnea training programme",
    "freediving breathe up table",
    "apnea training tables India",
    "CO2 tolerance training freediving",
    "freediving timer",
    "hook breathing freediving",
    "freediving training app",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/breathing-tables" },
  openGraph: {
    title: "Freediving Breathing Table Generator | FAI",
    description:
      "Generate CO₂ and O₂ training tables for freediving. Enter your personal best hold time and get a custom 8-round programme.",
    url: "https://freedivingindia.org/tools/breathing-tables",
    type: "article",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a CO2 table in freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A CO2 table is a structured breath-hold training exercise designed to increase your CO2 tolerance. In a CO2 table, the hold time stays constant across 8 rounds while the recovery time decreases. This progressively forces your body to tolerate higher CO2 levels without panicking, extending your comfortable breath-hold duration.",
      },
    },
    {
      "@type": "Question",
      name: "What is an O2 table in freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An O2 table is a structured breath-hold training exercise designed to increase your oxygen efficiency. In an O2 table, the recovery time stays constant while the hold time increases across 8 rounds. This trains your body to function at progressively lower oxygen levels, extending your maximum breath hold.",
      },
    },
    {
      "@type": "Question",
      name: "How long should I practise breathing tables?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "3–4 sessions per week is sufficient for most beginners. More frequent training gives diminishing returns and increases fatigue. Always do tables on land (dry static) or in shallow water with a buddy — never alone in deep water. Allow 48 hours between hard O2 table sessions.",
      },
    },
    {
      "@type": "Question",
      name: "Can I do breathing tables alone?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Dry static tables (on land, lying flat) can be practised alone. Wet static tables in a pool must always have a trained buddy watching, even in shallow water. Never do breath-hold exercises in deep or open water without supervision.",
      },
    },
  ],
};

export default function BreathingTablesPage() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <main className="min-h-screen pt-28 pb-24" style={{ position: "relative", zIndex: 10 }}>
        <section className="px-6 max-w-4xl mx-auto mb-12">
          <span
            className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
            style={{ color: "var(--fai-accent)" }}
          >
            Free Training Tool
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-4 leading-none">
            Breathing<br />Table Generator
          </h1>
          <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
            4 preset protocols (beginner → intermediate) or generate a custom table from your STA PB. Built-in timer with hook breathing guide, contraction counter, and post-session coach note.
          </p>
        </section>

        <BreathingTables />

        {/* Theory section */}
        <section className="px-6 max-w-4xl mx-auto mt-16">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
            Understanding the Tables
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            <div className="glass neon-border p-7">
              <h3 className="font-headline text-xl font-bold mb-3" style={{ color: "var(--fai-accent)" }}>
                CO₂ Table
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-3">
                <strong className="text-on-surface">Goal:</strong> Increase CO₂ tolerance — your ability to remain calm as CO₂ builds during a dive.
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-3">
                <strong className="text-on-surface">Structure:</strong> 8 rounds. Hold time is constant (usually 50–70% of your PB). Recovery time starts at 2× hold and decreases by 15 seconds each round.
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                <strong className="text-on-surface">Result:</strong> By the final rounds your CO₂ is elevated when you begin each hold, training your body not to panic at the urge-to-breathe sensation.
              </p>
            </div>
            <div className="glass neon-border p-7">
              <h3 className="font-headline text-xl font-bold mb-3" style={{ color: "var(--color-secondary)" }}>
                O₂ Table
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-3">
                <strong className="text-on-surface">Goal:</strong> Push your body to function at lower oxygen levels, extending your maximum breath hold.
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-3">
                <strong className="text-on-surface">Structure:</strong> 8 rounds. Recovery time is constant (usually 2 minutes). Hold time starts at 50% of your PB and increases by ~10–15 seconds each round.
              </p>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                <strong className="text-on-surface">Caution:</strong> O₂ tables approach your physiological limits. Always do these in a pool with a buddy, never alone.
              </p>
            </div>
          </div>

          {/* FAQ */}
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "What is a CO₂ table in freediving?",
                a: "A CO₂ table is a structured breath-hold training exercise designed to increase your CO₂ tolerance. In a CO₂ table, the hold time stays constant across 8 rounds while the recovery time decreases. This progressively forces your body to tolerate higher CO₂ levels without panicking, extending your comfortable breath-hold duration.",
              },
              {
                q: "What is an O₂ table in freediving?",
                a: "An O₂ table is a structured breath-hold training exercise designed to increase your oxygen efficiency. In an O₂ table, the recovery time stays constant while the hold time increases across 8 rounds. This trains your body to function at progressively lower oxygen levels, extending your maximum breath hold.",
              },
              {
                q: "How long should I practise breathing tables?",
                a: "3–4 sessions per week is sufficient for most beginners. More frequent training gives diminishing returns and increases fatigue. Always do dry tables on land, or wet statics with a buddy in a pool. Allow 48 hours between hard O₂ table sessions.",
              },
              {
                q: "Can I do breathing tables alone?",
                a: "Dry static tables (on land, lying flat) can be practised alone. Wet static tables in a pool must always have a trained buddy watching, even in shallow water. Never do breath-hold exercises in deep or open water without supervision.",
              },
            ].map(({ q, a }) => (
              <div key={q} className="glass neon-border p-6">
                <h3 className="font-headline text-base font-bold text-on-surface mb-2">{q}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
