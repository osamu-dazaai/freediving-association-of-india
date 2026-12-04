import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Physiology — What Happens to Your Body Underwater",
  description:
    "The complete guide to freediving physiology: mammalian dive reflex, blood shift, lung compression, hypoxia, blackout, and what happens at every depth from 0–100m.",
  keywords: [
    "freediving physiology",
    "mammalian dive reflex",
    "blood shift freediving",
    "lung compression freediving",
    "freediving blackout",
    "hypoxia freediving",
    "breath hold physiology",
    "freediving body response",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/physiology" },
  openGraph: {
    title: "Freediving Physiology — What Happens to Your Body Underwater | FAI",
    description:
      "Understand the mammalian dive reflex, blood shift, lung compression, and hypoxia — the science behind breath-hold diving.",
    url: "https://freedivingindia.org/learn/physiology",
    type: "article",
  },
};

const depthZones = [
  {
    depth: "0 – 5m",
    label: "Surface Zone",
    events: [
      "Dive reflex activates: heart rate begins to slow (5–10 bpm drop)",
      "Peripheral vasoconstriction begins in extremities",
      "Buoyancy is positive — you must fin or pull down",
      "Lung volume near total lung capacity (TLC ~6L adult)",
    ],
    risk: "Low",
    riskColor: "#22c55e",
  },
  {
    depth: "5 – 10m",
    label: "Shallow Dive",
    events: [
      "Heart rate drops 10–25% of resting rate",
      "Spleen contracts, releasing stored red blood cells (+10–15% haematocrit)",
      "Buoyancy neutral — no effort to maintain depth",
      "Lung volume compresses to ~50% of TLC",
    ],
    risk: "Low",
    riskColor: "#22c55e",
  },
  {
    depth: "10 – 20m",
    label: "Intermediate",
    events: [
      "Heart rate reaches 50–60% of resting in trained divers",
      "Blood shift begins: plasma migrates from periphery into pulmonary vessels",
      "Lungs compress below functional residual capacity — diaphragm lifts",
      "Buoyancy becomes negative — you free-fall; freefall is effortless",
    ],
    risk: "Low-Medium",
    riskColor: "#84cc16",
  },
  {
    depth: "20 – 30m",
    label: "Deep Intermediate",
    events: [
      "Blood shift fully established — thorax fills with ~1L of blood plasma",
      "Lung volume ~25% of TLC; alveoli remain intact due to blood fill",
      "Oxygen partial pressure still adequate for consciousness",
      "CO₂ urge to breathe present but manageable; diaphragm contractions begin",
    ],
    risk: "Medium",
    riskColor: "#eab308",
  },
  {
    depth: "30 – 40m",
    label: "Advanced",
    events: [
      "Lung volume approaches residual volume (RV ~1.5L) — squeeze risk zone",
      "PaO₂ around 80–90 mmHg — adequate, but descending curve is steep",
      "Heart rate may reach 30–40 bpm (extreme bradycardia in elite divers)",
      "CNS narcosis is absent (unlike scuba) — mind stays clear",
    ],
    risk: "Medium-High",
    riskColor: "#f97316",
  },
  {
    depth: "40 – 60m",
    label: "Expert Zone",
    events: [
      "Lungs near or at RV; thoracic squeeze possible without mouthfill technique",
      "PaO₂ begins dropping below 60 mmHg — hypoxia window opens on ascent",
      "Blood shift at maximum; thorax rigid with engorged pulmonary vessels",
      "Equalisation requires Frenzel or mouthfill — Valsalva impossible",
    ],
    risk: "High",
    riskColor: "#ef4444",
  },
  {
    depth: "60 – 100m+",
    label: "World-Class",
    events: [
      "PaO₂ at depth may be 120+ mmHg (hyperoxic) — masks hypoxia until ascent",
      "Critical blackout zone: final 10–15m of ascent as PaO₂ plummets",
      "Thoracic squeeze requires years of conditioning; RV effectively zero",
      "Record dives (CWT −253m) require full physiological adaptation over years",
    ],
    risk: "Extreme",
    riskColor: "#dc2626",
  },
];

const faqs = [
  {
    q: "What is the mammalian dive reflex?",
    a: "The mammalian dive reflex (MDR) is an involuntary physiological response triggered by cold water on the face and breath-holding. It causes bradycardia (heart rate slowing), peripheral vasoconstriction (blood redirected from limbs to core), and — in trained divers — spleen contraction that releases stored red blood cells. This reflex is present in all mammals and allows the body to conserve oxygen during a dive.",
  },
  {
    q: "What is blood shift in freediving?",
    a: "Blood shift is the movement of blood plasma from peripheral blood vessels into the pulmonary (lung) blood vessels as a freediver descends. As pressure compresses the lungs below their residual volume, the engorgement of blood vessels in the thorax prevents lung tissue from collapsing or tearing. This protective mechanism allows freedivers to reach depths that would otherwise cause fatal thoracic squeeze.",
  },
  {
    q: "Why do freedivers blackout on the way up, not on the way down?",
    a: "At depth, the increased pressure raises the partial pressure of oxygen (PaO₂) in the blood, keeping the diver conscious even with reduced O₂ reserves. As the diver ascends, pressure drops sharply — and PaO₂ drops with it. In the final 10–15 metres of ascent, O₂ partial pressure can fall below the threshold for consciousness (≈35 mmHg) very rapidly, causing sudden blackout without warning. This is called shallow-water blackout.",
  },
  {
    q: "What is residual volume and why does it matter?",
    a: "Residual volume (RV) is the amount of air remaining in the lungs after a maximal exhalation — typically 1–1.5L in adults. In freediving, this is the theoretical depth limit beyond which the lungs cannot compress further. Without blood shift, diving past the RV depth would cause thoracic squeeze. Blood shift effectively extends functional capacity by filling lung space with fluid, allowing elite freedivers to exceed what Boyle's law predicts.",
  },
  {
    q: "What is a Loss of Motor Control (LMC)?",
    a: "LMC is a partial blackout — the diver loses voluntary muscle control, often showing rhythmic arm or facial convulsions, but remains semi-conscious. It typically occurs within 7 metres of the surface as oxygen levels drop. LMC requires immediate buddy rescue: support the airway above water, remove the mask, stimulate and command the diver to breathe. LMC left unsupported can progress to full blackout.",
  },
  {
    q: "Does freediving cause nitrogen narcosis?",
    a: "No — nitrogen narcosis is a scuba phenomenon caused by breathing compressed gas at high partial pressure. Freedivers breathe no compressed gas and therefore cannot suffer nitrogen narcosis. However, freedivers can experience hypoxia (oxygen depletion) and oxygen toxicity at extreme depths — entirely different conditions with different causes.",
  },
  {
    q: "How does training improve freediving physiology?",
    a: "Regular freediving develops several physiological adaptations: a stronger dive reflex (lower resting heart rate, faster bradycardia onset), a larger spleen (more stored red blood cells available), increased tolerance to CO₂ (delayed urge to breathe), improved blood buffering, and greater diaphragm flexibility. Most improvements are measurable within 3–6 months of consistent training.",
  },
  {
    q: "What is thoracic squeeze?",
    a: "Thoracic squeeze (pulmonary barotrauma) occurs when the lungs compress below residual volume and blood shift is insufficient to fill the remaining space. The result is tearing of alveolar capillaries, causing coughing blood, pain, and in severe cases pulmonary oedema. It is rare in recreational freediving but becomes a risk below 40m without proper technique and conditioning.",
  },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Freediving Physiology — What Happens to Your Body Underwater",
  description:
    "Complete guide to freediving physiology: mammalian dive reflex, blood shift, lung compression, and depth-by-depth breakdown of physiological events.",
  author: { "@type": "Organization", name: "Freediving Association of India" },
  publisher: { "@type": "Organization", name: "FAI", url: "https://freedivingindia.org" },
  url: "https://freedivingindia.org/learn/physiology",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function PhysiologyPage() {
  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <main
        className="min-h-screen pt-28 pb-24"
        style={{ position: "relative", zIndex: 10 }}
      >
        {/* Hero */}
        <section className="px-6 max-w-4xl mx-auto mb-20">
          <span
            className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
            style={{ color: "var(--fai-accent)" }}
          >
            Freediving Science
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            What Happens to<br />Your Body Underwater
          </h1>
          <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
            From the moment your face hits the water, a cascade of ancient reflexes
            transforms your body into a diving machine. Understanding this physiology
            makes you a safer, deeper, and more aware freediver.
          </p>
          <div className="flex gap-4 mt-8 flex-wrap">
            <Link href="/safety" className="fai-btn">
              Safety Protocols →
            </Link>
            <Link href="/learn/rescue" className="fai-btn-ghost">
              Rescue Guide →
            </Link>
          </div>
        </section>

        {/* Section 1: Mammalian Dive Reflex */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            1. The Mammalian Dive Reflex
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            The mammalian dive reflex (MDR) is evolution&apos;s gift to aquatic breath-holders.
            It is triggered by cold water contact on the face and apnea (breath-hold), and activates
            three protective mechanisms simultaneously.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            {[
              {
                title: "Bradycardia",
                icon: "favorite",
                body: "Heart rate slows by 10–25% in recreational divers and up to 50% in elite athletes. Slower heart rate means the heart consumes less oxygen, extending the dive window.",
              },
              {
                title: "Peripheral Vasoconstriction",
                icon: "water_drop",
                body: "Blood vessels in the limbs and skin constrict, redirecting oxygen-rich blood to the brain, heart, and lungs — the vital organs that need it most.",
              },
              {
                title: "Spleen Contraction",
                icon: "hexagon",
                body: "The spleen stores up to 200mL of oxygen-saturated red blood cells. During a dive it contracts and releases them into circulation, increasing haematocrit by 10–15%.",
              },
            ].map(({ title, icon, body }) => (
              <div key={title} className="glass neon-border p-6">
                <span
                  className="material-symbols-outlined text-3xl mb-3 block"
                  style={{ color: "var(--fai-accent)" }}
                >
                  {icon}
                </span>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-3">{title}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <div
            className="p-5 rounded-lg"
            style={{ background: "rgba(var(--fai-accent-rgb),0.06)", border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
          >
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              <strong className="text-on-surface">Training tip:</strong> Splashing cold water on
              your face before a pool dive activates the reflex faster. Regular training deepens
              all three responses — most divers see measurable bradycardia improvement within
              3 months.
            </p>
          </div>
        </section>

        {/* Section 2: Blood Shift */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            2. Blood Shift
          </h2>
          <p className="font-body text-on-surface-variant mb-6 max-w-3xl leading-relaxed">
            Below approximately 10–15m, lung volume compresses below the body&apos;s functional
            residual capacity. Without a protective mechanism, the lung walls would tear. Instead,
            blood plasma migrates from peripheral blood vessels into the dense network of pulmonary
            capillaries, filling the remaining space.
          </p>
          <div className="glass neon-border p-7 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-headline text-base font-bold text-on-surface mb-4">
                  How it works
                </h3>
                <ul className="space-y-3">
                  {[
                    "Increased thoracic pressure drives fluid from systemic circulation into pulmonary vessels",
                    "Up to 1 litre of plasma fills the lung space that air once occupied",
                    "Alveoli remain intact — no tearing or barotrauma",
                    "Thorax becomes rigid, protecting against external pressure",
                  ].map((item) => (
                    <li key={item} className="flex gap-3 items-start font-body text-sm text-on-surface-variant">
                      <span style={{ color: "var(--fai-accent)" }} className="mt-0.5 flex-shrink-0">▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-headline text-base font-bold text-on-surface mb-4">
                  Limits
                </h3>
                <ul className="space-y-3">
                  {[
                    "Blood shift has a physiological ceiling — beyond it, thoracic squeeze occurs",
                    "Poorly conditioned divers face squeeze risk above 40m",
                    "Mouthfill technique introduces air from the mouth into the lungs to supplement blood shift at extreme depths",
                    "Training increases the depth at which blood shift activates and the volume it can supply",
                  ].map((item) => (
                    <li key={item} className="flex gap-3 items-start font-body text-sm text-on-surface-variant">
                      <span style={{ color: "#f97316" }} className="mt-0.5 flex-shrink-0">▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Lung Compression */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            3. Lung Compression & Boyle&apos;s Law
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            Boyle&apos;s Law states that at constant temperature, the volume of a gas is inversely
            proportional to pressure. For a freediver, every 10m of depth adds one atmosphere of
            pressure — cutting lung volume roughly in half with each doubling of absolute pressure.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { depth: "Surface", pressure: "1 ATM", lungVol: "~6L (TLC)", note: "Full inhale" },
              { depth: "10m", pressure: "2 ATM", lungVol: "~3L", note: "Half of TLC" },
              { depth: "30m", pressure: "4 ATM", lungVol: "~1.5L", note: "Near RV" },
              { depth: "70m", pressure: "8 ATM", lungVol: "~0.75L", note: "Blood shift fills gap" },
            ].map(({ depth, pressure, lungVol, note }) => (
              <div key={depth} className="glass neon-border p-5 text-center">
                <div className="font-headline text-xl font-bold mb-1" style={{ color: "var(--fai-accent)" }}>
                  {depth}
                </div>
                <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-2">
                  {pressure}
                </div>
                <div className="font-body text-sm font-semibold text-on-surface mb-1">{lungVol}</div>
                <div className="font-body text-xs text-on-surface-variant">{note}</div>
              </div>
            ))}
          </div>
          <div
            className="p-5 rounded-lg"
            style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}
          >
            <p className="font-body text-sm leading-relaxed" style={{ color: "#fca5a5" }}>
              <strong>Squeeze Risk:</strong> When lung volume approaches residual volume (RV ≈ 1.5L)
              and blood shift cannot compensate, thoracic squeeze occurs — alveolar capillaries
              rupture, causing coughing of blood. Never push depth limits rapidly; physiological
              adaptation takes months of consistent training.
            </p>
          </div>
        </section>

        {/* Section 4: Hypoxia & Blackout */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            4. Hypoxia, LMC & Blackout
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            Hypoxia — insufficient oxygen to the brain — is the central safety challenge in
            freediving. It is silent and fast: a freediver can be conscious at depth and
            unconscious within seconds of surfacing. Understanding the mechanism is the first
            step to preventing it.
          </p>
          <div className="glass neon-border p-7 mb-6">
            <h3 className="font-headline text-base font-bold text-on-surface mb-4">
              Why blackout happens on the way UP, not down
            </h3>
            <div className="space-y-4">
              {[
                {
                  phase: "At depth",
                  desc: "High pressure raises PaO₂ artificially — diver feels fine even with depleted O₂ reserves. At 30m (4 ATM), a PaO₂ of 30 mmHg at surface appears as 120 mmHg at depth.",
                  ok: true,
                },
                {
                  phase: "Final 10–15m ascent",
                  desc: "Pressure drops sharply. PaO₂ falls below 35 mmHg — the blackout threshold. The diver loses consciousness with no warning. This zone is the most dangerous in all of freediving.",
                  ok: false,
                },
                {
                  phase: "Surface",
                  desc: "An unconscious freediver face-down in water will drown in minutes. An attentive buddy who performs immediate rescue is the only line of defence.",
                  ok: false,
                },
              ].map(({ phase, desc, ok }) => (
                <div key={phase} className="flex gap-4 items-start">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0 mt-2"
                    style={{ background: ok ? "#22c55e" : "#ef4444" }}
                  />
                  <div>
                    <div className="font-headline text-sm font-bold text-on-surface mb-1">{phase}</div>
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                title: "Loss of Motor Control (LMC)",
                color: "#f97316",
                items: [
                  "Semi-conscious — eyes may be open but unfocused",
                  "Rhythmic convulsions of arms, face, or whole body",
                  "Usually within 7m of surface",
                  "Requires immediate buddy rescue — airway above water, stimulate breathing",
                ],
              },
              {
                title: "Blackout (BO)",
                color: "#ef4444",
                items: [
                  "Full unconsciousness — no voluntary response",
                  "Can occur at depth or on the surface",
                  "Body may be limp or convulsing",
                  "Buddy must bring diver to surface, support airway, call for help if no recovery in 30s",
                ],
              },
            ].map(({ title, color, items }) => (
              <div key={title} className="glass p-6" style={{ border: `1px solid ${withAlpha(color, "30")}` }}>
                <h3 className="font-headline text-base font-bold mb-4" style={{ color }}>
                  {title}
                </h3>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item} className="flex gap-3 items-start font-body text-sm text-on-surface-variant">
                      <span className="mt-0.5 flex-shrink-0" style={{ color }}>▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Depth Zone Table */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            5. Depth Zones — What Happens When
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            A depth-by-depth breakdown of the physiological events occurring during a freedive.
            Times are approximate and vary by diver conditioning and water temperature.
          </p>
          <div className="space-y-4">
            {depthZones.map(({ depth, label, events, risk, riskColor }) => (
              <div key={depth} className="glass neon-border p-6">
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div
                    className="font-headline text-2xl font-bold"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {depth}
                  </div>
                  <div className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
                    {label}
                  </div>
                  <div
                    className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 ml-auto"
                    style={{
                      background: `${withAlpha(riskColor, "15")}`,
                      border: `1px solid ${withAlpha(riskColor, "40")}`,
                      borderRadius: 3,
                      color: riskColor,
                    }}
                  >
                    Risk: {risk}
                  </div>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {events.map((e) => (
                    <li key={e} className="flex gap-3 items-start font-body text-sm text-on-surface-variant">
                      <span style={{ color: "var(--fai-accent)" }} className="mt-0.5 flex-shrink-0 text-xs">▸</span>
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Section 6: Training Adaptations */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            6. How Training Changes Your Body
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            Consistent freediving training produces measurable physiological adaptations. Most
            improvements are noticeable within 3–6 months of regular practice.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                adaptation: "Stronger dive reflex",
                timeline: "4–8 weeks",
                detail: "Bradycardia onset becomes faster and deeper. Peripheral vasoconstriction activates earlier in the dive.",
              },
              {
                adaptation: "Enlarged spleen",
                timeline: "3–6 months",
                detail: "Spleen volume increases with regular training, releasing more stored RBCs per dive — measurable by ultrasound.",
              },
              {
                adaptation: "Higher CO₂ tolerance",
                timeline: "2–6 weeks",
                detail: "The urge-to-breathe threshold rises with CO₂ table training. Diaphragm contractions start later and feel less urgent.",
              },
              {
                adaptation: "Blood buffering capacity",
                timeline: "3–6 months",
                detail: "The body becomes better at managing lactic acid and CO₂ accumulation, allowing more efficient oxygen use.",
              },
              {
                adaptation: "Diaphragm flexibility",
                timeline: "2–4 weeks",
                detail: "Yoga-based stretching and packing exercises increase diaphragm range of motion, delaying the mechanical urge to breathe.",
              },
              {
                adaptation: "Improved lung elasticity",
                timeline: "3–12 months",
                detail: "Regular full packs and stretches increase total lung capacity and the RV/TLC ratio, extending the safe depth range.",
              },
            ].map(({ adaptation, timeline, detail }) => (
              <div key={adaptation} className="glass neon-border p-6">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h3 className="font-headline text-base font-bold text-on-surface">{adaptation}</h3>
                  <span
                    className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 flex-shrink-0"
                    style={{
                      background: "rgba(var(--fai-accent-rgb),0.08)",
                      border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                      borderRadius: 3,
                      color: "var(--fai-accent)",
                    }}
                  >
                    {timeline}
                  </span>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="px-6 max-w-4xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
            Physiology FAQ
          </h2>
          <div className="space-y-5">
            {faqs.map(({ q, a }) => (
              <div key={q} className="glass neon-border p-7">
                <h3 className="font-headline text-base font-bold text-on-surface mb-3">{q}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 max-w-4xl mx-auto text-center">
          <div className="glass neon-border p-12" style={{ borderRadius: 12 }}>
            <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
              Put the Science Into Practice
            </h2>
            <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
              Understanding your body is step one. Learn how to rescue a buddy, practise with
              our breathing tools, and find a certified instructor to guide your training.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/learn/rescue" className="fai-btn">
                Rescue Guide →
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Protocols →
              </Link>
              <Link href="/tools/breathing-tables" className="fai-btn-ghost">
                Breathing Tables →
              </Link>
              <Link href="/directory" className="fai-btn-ghost">
                Find an Instructor →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
