import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import DepthCalculator from "./DepthCalculator";

export const metadata: Metadata = {
  title: "Freediving Depth & Pressure Calculator | FAI Tools",
  description:
    "Calculate pressure at depth, lung volume compression, and convert between metres, feet, ATM, bar, and msw. Essential freediving depth planning tool.",
  keywords: [
    "freediving depth calculator",
    "pressure at depth calculator",
    "lung volume freediving",
    "depth conversion meters feet",
    "freediving pressure",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/depth-calculator" },
  openGraph: {
    title: "Freediving Depth & Pressure Calculator | FAI Tools",
    description:
      "Calculate pressure, lung volume compression, and convert depth units for freediving planning.",
    url: "https://freedivingindia.org/tools/depth-calculator",
    type: "website",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does pressure increase with depth in freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Pressure increases by 1 bar (1 ATM) for every 10 metres of depth in seawater. At the surface you experience 1 ATM. At 10m the pressure is 2 ATM, at 20m it is 3 ATM, and so on. This means your lungs compress to half their surface volume at 10m.",
      },
    },
    {
      "@type": "Question",
      name: "What is lung squeeze in freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Lung squeeze (thoracic squeeze) occurs when a freediver descends beyond the depth where their total lung volume compresses below residual volume — the minimum lung volume the body can sustain. At depths below approximately 30–40m, blood shift compensates, but if a diver descends too fast or lacks adequate breathwork, tissue damage in the lungs can occur.",
      },
    },
    {
      "@type": "Question",
      name: "How deep can a beginner freediver safely go?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AIDA 2 certification covers dives to approximately 20m with a trained buddy. Most recreational freedivers dive to 10–20m. Deeper dives (30m+) require advanced training, equalization technique, and an experienced dive partner.",
      },
    },
  ],
};

export default function DepthCalculatorPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={faqSchema} />

      <div className="mb-12">
        <a
          href="/tools"
          className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-widest mb-6"
          style={{ color: "rgba(163,171,189,0.6)" }}
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          All Tools
        </a>
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-3"
          style={{ color: "#7B61FF" }}
        >
          Planning Tool
        </span>
        <h1 className="font-headline text-5xl md:text-6xl font-black tracking-tighter text-on-surface mb-4">
          Depth &amp; Pressure
          <br />Calculator
        </h1>
        <p className="font-body text-lg text-on-surface-variant leading-relaxed max-w-xl">
          Convert depth units and calculate pressure, lung compression, and
          narcosis thresholds for any freediving target depth.
        </p>
      </div>

      <DepthCalculator />

      {/* FAQ */}
      <section className="mt-20">
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-6">
          Depth &amp; Pressure — Key Concepts
        </h2>
        <div className="space-y-4">
          {faqSchema.mainEntity.map((item) => (
            <details key={item.name} className="glass neon-border p-6 group">
              <summary className="font-headline text-base font-bold text-on-surface cursor-pointer list-none flex justify-between items-center gap-4">
                {item.name}
                <span
                  className="material-symbols-outlined text-lg flex-shrink-0 group-open:rotate-180 transition-transform duration-200"
                  style={{ color: "#7B61FF" }}
                >
                  expand_more
                </span>
              </summary>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mt-4">
                {item.acceptedAnswer.text}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
