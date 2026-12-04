import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import WeightCalculatorClient from "./WeightCalculatorClient";

export const metadata: Metadata = {
  title: "Freediving Weight Calculator — How Much Ballast Do You Need? | FAI",
  description:
    "Calculate the ideal ballast weight for freediving based on your body weight, wetsuit thickness, and water type. Plus: wetsuit thickness guide for Indian dive sites.",
  keywords: [
    "freediving weight calculator",
    "freediving ballast weight",
    "how much weight for freediving",
    "freediving wetsuit guide India",
    "freediving wetsuit thickness",
    "freediving buoyancy India",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/weight-calculator" },
  openGraph: {
    title: "Freediving Weight Calculator | FAI Tools",
    description:
      "Calculate ideal ballast weight for freediving. Wetsuit thickness guide for Andaman, Bhogwe, Netrani & more.",
    url: "https://freedivingindia.org/tools/weight-calculator",
    type: "website",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How much weight do I need for freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A common starting point is 1–2 kg for every mm of wetsuit thickness, adjusted for body composition. A 3mm wetsuit freediver weighing 70 kg typically needs 3–5 kg in salt water.",
      },
    },
    {
      "@type": "Question",
      name: "What wetsuit thickness should I use in the Andaman Islands?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Andaman waters range from 26–30°C year-round. A 2–3mm full suit or shorty is ideal. During October–November when water cools slightly to 26°C, a 3mm full suit provides comfort on longer sessions.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need more weight in fresh water or salt water?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Salt water is denser, so you are more buoyant. You typically need 1–2 kg more weight in salt water than fresh water for the same wetsuit.",
      },
    },
    {
      "@type": "Question",
      name: "What wetsuit thickness do I need for Netrani Island?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Netrani (Pigeon Island) sees water temperatures of 24–29°C. A 3mm full suit is recommended, especially deeper than 15m where it gets noticeably cooler.",
      },
    },
    {
      "@type": "Question",
      name: "Is Yamamoto neoprene worth it for Indian conditions?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yamamoto neoprene is warmer and more buoyant per mm than standard neoprene. In Indian warm waters, a 3mm Yamamoto provides similar warmth to a 4–5mm standard suit, meaning you can dive with less weight.",
      },
    },
    {
      "@type": "Question",
      name: "How do I check if my weighting is correct?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "After a full exhale at the surface you should sink slowly at around 5–10m. At 10m with empty lungs you should be neutrally buoyant. If you sink fast, remove 0.5–1 kg; if you struggle to descend, add weight.",
      },
    },
  ],
};

const locationTemps: { location: string; range: string; recommended: string }[] = [
  { location: "Andaman Islands", range: "26–30°C", recommended: "2–3mm full suit or shorty" },
  { location: "Lakshadweep", range: "27–30°C", recommended: "2–3mm full suit or shorty" },
  { location: "Pondicherry / Auroville", range: "25–29°C", recommended: "3mm full suit" },
  { location: "Netrani Island, Karnataka", range: "24–29°C", recommended: "3mm full suit" },
  { location: "Bhogwe / Tarkarli, Maharashtra", range: "22–28°C", recommended: "3–5mm full suit" },
];

export default function WeightCalculatorPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={faqJsonLd} />

      <div className="mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          FAI Tools
        </span>
        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4">
          Weight &amp; Wetsuit Calculator
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Find your ideal ballast weight for freediving and choose the right wetsuit for
          Indian conditions — from Andaman tropics to the cooler Maharashtra coast.
        </p>
      </div>

      <WeightCalculatorClient />

      {/* Wetsuit Guide Section */}
      <section className="mt-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-2">
          Wetsuit Thickness Guide — Indian Dive Sites
        </h2>
        <p className="font-body text-on-surface-variant mb-8 text-sm">
          Water temperature data based on seasonal averages. Always check local conditions before diving.
        </p>
        <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ background: "rgba(var(--fai-accent-rgb),0.06)" }}>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Location</th>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Water Temp</th>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Recommended Suit</th>
              </tr>
            </thead>
            <tbody>
              {locationTemps.map((row, i) => (
                <tr
                  key={row.location}
                  style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : undefined }}
                >
                  <td className="px-5 py-4 text-on-surface font-medium">{row.location}</td>
                  <td className="px-5 py-4" style={{ color: "var(--fai-accent)" }}>{row.range}</td>
                  <td className="px-5 py-4 text-on-surface-variant">{row.recommended}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Neoprene Comparison */}
      <section className="mt-14 grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
          <h3 className="font-headline text-xl font-bold text-on-surface mb-3">Standard Neoprene</h3>
          <ul className="font-body text-sm text-on-surface-variant space-y-2">
            <li>• More affordable (₹3,000–₹12,000 for a freediving cut)</li>
            <li>• Widely available in India</li>
            <li>• Good durability with proper care</li>
            <li>• Higher buoyancy per mm — needs more weight</li>
            <li>• Best for: beginners, pool training, warm sites</li>
          </ul>
        </div>
        <div className="p-6 rounded-xl" style={{ background: "rgba(123,97,255,0.06)", border: "1px solid rgba(123,97,255,0.2)" }}>
          <h3 className="font-headline text-xl font-bold text-on-surface mb-3">Yamamoto Neoprene</h3>
          <ul className="font-body text-sm text-on-surface-variant space-y-2">
            <li>• Warmer and more stretchy per mm</li>
            <li>• 3mm Yamamoto ≈ 4–5mm standard warmth</li>
            <li>• Lower water absorption — stays warm longer</li>
            <li>• Higher cost (₹15,000–₹40,000+)</li>
            <li>• Best for: serious freediving, deeper dives, longer sessions</li>
          </ul>
        </div>
      </section>

      {/* Weighting Tips */}
      <section className="mt-14">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          Weighting Tips & Safety
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              icon: "check_circle",
              title: "Neutral at 10m",
              body: "With empty lungs at 10m you should be neutrally buoyant. Too light = you float back up. Too heavy = you sink without kicking.",
              color: "var(--fai-accent)",
            },
            {
              icon: "warning",
              title: "Never Over-Weight",
              body: "Excessive ballast means you can't ascend easily if you black out. Aim for the minimum weight that lets you descend comfortably on a full exhale.",
              color: "#ff716c",
            },
            {
              icon: "straighten",
              title: "Fine-tune in 0.5 kg",
              body: "Adjust weighting in 0.5 kg increments. Salt vs fresh water, wetsuit age, and body composition all affect buoyancy — re-check each trip.",
              color: "#22c55e",
            },
          ].map((tip) => (
            <div
              key={tip.title}
              className="p-6 rounded-xl"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span
                className="material-symbols-outlined text-3xl mb-3 block"
                style={{ color: tip.color }}
              >
                {tip.icon}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{tip.title}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqJsonLd.mainEntity.map((q) => (
            <div
              key={q.name}
              className="p-6 rounded-xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <h3 className="font-headline text-base font-bold text-on-surface mb-2">{q.name}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {q.acceptedAnswer.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-16 p-8 rounded-xl text-center" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-3">
          Find a Course Near You
        </h2>
        <p className="font-body text-on-surface-variant text-sm mb-6 max-w-md mx-auto">
          An experienced instructor will help you dial in your weighting during your first session.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href="/courses" className="fai-btn">Browse Courses</a>
          <a href="/tools" className="fai-btn-ghost">All Tools</a>
        </div>
      </section>
    </main>
  );
}
