import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Freediving Nutrition & Recovery Guide for Indian Freedivers | FAI",
  description:
    "Pre-dive nutrition, hydration, and post-dive recovery for freedivers in India. Timing guide, foods to avoid, India-specific meal examples, and electrolyte guidance.",
  keywords: [
    "freediving nutrition India",
    "what to eat before freediving",
    "freediving diet India",
    "pre-dive nutrition",
    "freediving recovery",
    "breath hold nutrition",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/nutrition" },
  openGraph: {
    title: "Freediving Nutrition & Recovery — India Guide | FAI",
    description:
      "What to eat before and after freediving in India. Timing guide, foods to avoid, hydration tips, and Indian meal examples.",
    url: "https://freedivingindia.org/learn/nutrition",
    type: "article",
  },
};

interface TimingSlot {
  time: string;
  label: string;
  foods: string[];
  color: string;
}

const TIMING: TimingSlot[] = [
  {
    time: "3h before",
    label: "Main Pre-Dive Meal",
    color: "#4ade80",
    foods: [
      "Steamed rice with dal and sabzi (low-oil)",
      "Roti (2–3) with paneer bhurji or egg curry",
      "Poha or upma with vegetables",
      "Banana + a handful of mixed nuts",
      "Avoid: heavy gravies, fried foods, excess oil",
    ],
  },
  {
    time: "1h before",
    label: "Light Top-Up",
    color: "var(--fai-accent)",
    foods: [
      "1 ripe banana (easily digested, potassium-rich)",
      "A small handful of dates (2–3)",
      "Plain yoghurt (100g) — probiotics, no heavy spices",
      "Fresh coconut water (250ml) — hydration + electrolytes",
      "Avoid: protein bars with dairy, citrus, or caffeine",
    ],
  },
  {
    time: "30 min before",
    label: "Final Window",
    color: "#c084fc",
    foods: [
      "Small sip of water or coconut water only",
      "Nothing solid — digestion competes for blood flow",
      "Focus on slow breathing and relaxation",
      "No coffee, no energy drinks",
    ],
  },
];

const AVOID_FOODS = [
  {
    name: "Heavy carbohydrates",
    reason:
      "Biryanis, puris, parathas, or large rice portions eaten within 2h of diving cause sluggishness, bloating, and divert blood flow to the gut — reducing O₂ available for muscles and brain.",
    icon: "no_meals",
  },
  {
    name: "Alcohol",
    reason:
      "Even a single drink the night before impairs sleep quality, dehydrates, and blunts the dive reflex. Never dive with alcohol in your system — it masks hypoxia warning signals.",
    icon: "no_drinks",
  },
  {
    name: "Caffeine (timing matters)",
    reason:
      "Coffee 3h+ before diving is fine for most people. Within 2h, caffeine raises heart rate, increases O₂ consumption, and can cause early diaphragm contractions — shortening comfortable breath-holds.",
    icon: "coffee",
  },
  {
    name: "Dairy within 2h",
    reason:
      "Milk, lassi, and paneer produce mucus in susceptible individuals, which can impair equalisation and feel uncomfortable during inverted equalization attempts. Avoid in the 2h pre-dive window.",
    icon: "egg_alt",
  },
  {
    name: "Legumes and cruciferous vegetables",
    reason:
      "Chana, rajma, kidney beans, cauliflower, and cabbage cause intestinal gas — which is painful and embarrassing at depth as gases compress and expand. Avoid the day before intensive diving.",
    icon: "spa",
  },
  {
    name: "Carbonated drinks",
    reason:
      "Fizzy drinks introduce gas into the digestive system. At depth, this gas compresses. On ascent, it expands — causing pain and potentially a rushed ascent. Even soda water is a bad idea before diving.",
    icon: "water_drop",
  },
];

const INDIA_FOODS = [
  {
    food: "Coconut water",
    why: "Natural electrolyte drink — potassium, sodium, magnesium. Ideal pre- and post-dive hydration. Available fresh near all dive destinations in India.",
  },
  {
    food: "Ripe banana",
    why: "Fast-acting carbohydrate, rich in potassium, easily digested. Perfect 1h pre-dive snack. Available everywhere.",
  },
  {
    food: "Steamed rice + dal",
    why: "Low-oil, easily digestible protein-carbohydrate combination. Light versions (no heavy tadka) eaten 3h before diving are ideal pre-dive meals.",
  },
  {
    food: "Tender coconut meat",
    why: "Medium-chain fats that metabolise quickly, with some carbohydrate. Gentle on the stomach. Abundant in Andaman and Kerala coastal areas.",
  },
  {
    food: "Curd (plain yoghurt)",
    why: "Probiotic, high-protein, easily digested when eaten 2h+ before diving. Good post-dive recovery food — avoid spiced raita immediately before.",
  },
  {
    food: "Idli and sambar",
    why: "Low-fat, fermented, easily digestible. Excellent pre-dive breakfast eaten 3h before the session. Widely available at Andaman and Pondicherry dive destination cafes.",
  },
  {
    food: "Fresh fruit (papaya, mango, watermelon)",
    why: "High water content for hydration, natural sugars for energy. Papaya in particular is easy on the digestive system and widely available in coastal India.",
  },
  {
    food: "Eggs (boiled or scrambled)",
    why: "High-quality protein for muscle recovery post-dive. Easy to digest. Avoid frying in heavy oil pre-dive; boiled or poached is best before sessions.",
  },
];

const POST_DIVE = [
  {
    category: "First 30 minutes",
    icon: "water_drop",
    items: [
      "Rehydrate with 500–750ml water or coconut water immediately",
      "Add a pinch of rock salt to water if diving in heat or doing many dives",
      "Eat a banana or a small handful of dates for fast glycogen replenishment",
      "Avoid caffeine for 30 min post-dive — let heart rate and nervous system normalise",
    ],
  },
  {
    category: "Recovery Meal (within 1–2h)",
    icon: "restaurant",
    items: [
      "Protein + carbohydrate combination: rice + fish curry, dal + roti, or eggs on toast",
      "Include vegetables for micronutrients — spinach, tomatoes, or local greens",
      "A glass of fresh lime water with a pinch of salt and sugar for electrolyte balance",
      "Curd or lassi (plain, unsweetened) for probiotics and calcium",
    ],
  },
  {
    category: "Electrolyte Guidance",
    icon: "science",
    items: [
      "Extended dive sessions (5+ dives or 3h+) deplete sodium and potassium",
      "ORS (Oral Rehydration Salts) in water is a practical, cheap electrolyte solution",
      "Coconut water is the most natural and effective electrolyte drink available in India",
      "Avoid commercial sports drinks — most have excess sugar and artificial additives",
    ],
  },
];

const FAQ = [
  {
    q: "Can I freedive immediately after eating?",
    a: "No. Wait at least 2–3 hours after any substantial meal before breath-hold diving. A full stomach occupies space in the abdominal cavity, restricts diaphragm movement, and diverts blood flow to the gut — reducing performance and safety. For a light snack (banana, coconut water), wait 45–60 minutes.",
  },
  {
    q: "Does coffee affect freediving?",
    a: "Caffeine raises heart rate and increases oxygen consumption — both counterproductive for freediving. Taken 2h or less before diving, it can cause early diaphragm contractions and reduce comfortable breath-hold time. A cup of coffee in the morning is fine if you dive in the afternoon. Avoid caffeine in the 2 hours before any dive session.",
  },
  {
    q: "Is coconut water actually good for hydration while freediving?",
    a: "Yes — it is one of the best natural electrolyte drinks available. It contains potassium, sodium, magnesium, and natural sugars at ratios close to the body's needs. For Indian freedivers in the Andamans, Goa, or Kerala, fresh tender coconut water is cheap, local, and effective. Avoid bottled versions — they are processed and lower in electrolytes.",
  },
  {
    q: "What should I eat the night before a full day of freediving?",
    a: "A simple, easily digestible dinner the night before: steamed rice with dal, roti with sabzi, or idli with sambar. Avoid heavy biryanis, fried foods, or alcohol. Go to bed well-hydrated. The night-before meal matters more than most freedivers realise — gut transit time means what you eat at dinner affects how you feel on the dive site the next morning.",
  },
  {
    q: "How much water should I drink on a dive day?",
    a: "Aim for 2–3 litres of water on a full day of diving, plus electrolytes (coconut water or ORS) after extended sessions. Dehydration impairs the dive reflex, increases heart rate, and reduces O₂ efficiency. In the heat of Andaman or Goa, you lose fluid rapidly — drink before you feel thirsty.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function NutritionPage() {
  return (
    <>
      <JsonLd data={faqSchema} />
      <ScrollReveal />
      <main className="min-h-screen pt-28 pb-24" style={{ background: "#060e1b" }}>
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-6 mb-16 text-center reveal">
          <p className="font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
            Nutrition & Recovery
          </p>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            Freediving Nutrition
            <span style={{ color: "var(--fai-accent)" }}> for Indian Freedivers</span>
          </h1>
          <p className="font-body text-xl max-w-2xl mx-auto leading-relaxed text-on-surface-variant">
            What you eat before diving directly affects your breath-hold, equalization, and safety.
            This guide covers timing, foods to avoid, India-specific options, and post-dive recovery.
          </p>
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            {[
              { href: "#timing", label: "Timing Guide" },
              { href: "#avoid", label: "Foods to Avoid" },
              { href: "#india", label: "Indian Foods" },
              { href: "#recovery", label: "Recovery" },
              { href: "#faq", label: "FAQ" },
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="glass px-4 py-2 font-label text-xs uppercase tracking-wider transition-colors hover:text-primary"
                style={{ color: "#a3abbd", borderRadius: 8, border: "1px solid rgba(var(--fai-accent-rgb),0.10)" }}
              >
                {label}
              </a>
            ))}
          </div>
        </section>

        {/* Timing guide */}
        <section id="timing" className="max-w-5xl mx-auto px-6 mb-24 reveal">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">Pre-Dive Nutrition Timing</h2>
          <p className="font-body mb-10" style={{ color: "#a3abbd", maxWidth: "60ch" }}>
            The timing of your last meal is as important as what you eat. Too soon and you compete
            with digestion; too long and energy is depleted.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {TIMING.map((slot) => (
              <div
                key={slot.time}
                className="glass p-6"
                style={{ borderRadius: 12, border: `1px solid ${withAlpha(slot.color, "25")}` }}
              >
                <div
                  className="font-headline text-3xl font-bold mb-1"
                  style={{ color: slot.color }}
                >
                  {slot.time}
                </div>
                <div className="font-label text-xs uppercase tracking-widest mb-4" style={{ color: slot.color }}>
                  {slot.label}
                </div>
                <ul className="space-y-2">
                  {slot.foods.map((food) => (
                    <li key={food} className="font-body text-sm leading-relaxed flex gap-2" style={{ color: "#a3abbd" }}>
                      <span style={{ color: slot.color, flexShrink: 0 }}>›</span>
                      {food}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Foods to avoid */}
        <section id="avoid" className="max-w-5xl mx-auto px-6 mb-24 reveal">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">Foods That Impair Breath-Hold</h2>
          <p className="font-body mb-10" style={{ color: "#a3abbd", maxWidth: "60ch" }}>
            These foods either restrict lung volume, increase O₂ consumption, mask warning signals,
            or cause digestive discomfort at depth. Avoid them before dive sessions.
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {AVOID_FOODS.map((item) => (
              <div
                key={item.name}
                className="glass p-6"
                style={{ borderRadius: 12, border: "1px solid rgba(255,113,108,0.15)" }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-xl shrink-0" style={{ color: "#ff716c" }}>
                    {item.icon}
                  </span>
                  <h3 className="font-headline font-bold text-white">{item.name}</h3>
                </div>
                <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* India-specific foods */}
        <section id="india" className="max-w-5xl mx-auto px-6 mb-24 reveal">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">
            Indian Foods That Work Well
          </h2>
          <p className="font-body mb-10" style={{ color: "#a3abbd", maxWidth: "60ch" }}>
            Freediving nutrition does not require imported supplements or Western meal plans.
            These widely available Indian foods are excellent choices for dive days.
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {INDIA_FOODS.map((item) => (
              <div
                key={item.food}
                className="glass p-5"
                style={{ borderRadius: 12, border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
              >
                <h3 className="font-headline font-bold text-white mb-2" style={{ color: "var(--fai-accent)" }}>
                  {item.food}
                </h3>
                <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                  {item.why}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Post-dive recovery */}
        <section id="recovery" className="max-w-5xl mx-auto px-6 mb-24">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">Post-Dive Recovery</h2>
          <p className="font-body mb-10" style={{ color: "#a3abbd", maxWidth: "60ch" }}>
            Recovery nutrition replaces glycogen, restores electrolytes, and repairs muscle tissue
            stressed by repeated breath-holds and pressure changes.
          </p>
          <div className="space-y-6">
            {POST_DIVE.map((section) => (
              <div
                key={section.category}
                className="glass p-6"
                style={{ borderRadius: 12, border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="material-symbols-outlined text-2xl" style={{ color: "var(--fai-accent)" }}>
                    {section.icon}
                  </span>
                  <h3 className="font-headline text-lg font-bold text-white">{section.category}</h3>
                </div>
                <ul className="space-y-2">
                  {section.items.map((item) => (
                    <li key={item} className="flex gap-2 font-body text-sm" style={{ color: "#a3abbd" }}>
                      <span style={{ color: "var(--fai-accent)", flexShrink: 0 }}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-6 mb-24 reveal">
          <h2 className="font-headline text-3xl font-bold text-white mb-10 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-5">
            {FAQ.map(({ q, a }) => (
              <div
                key={q}
                className="glass p-6"
                style={{ borderRadius: 12, border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
              >
                <h3 className="font-headline font-bold text-white mb-2">{q}</h3>
                <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                  {a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-6 text-center">
          <div className="glass neon-border p-10" style={{ borderRadius: 12 }}>
            <h2 className="font-headline text-2xl font-bold text-white mb-4">
              Dive Deeper into Your Training
            </h2>
            <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
              Nutrition is one part of the picture. Combine it with structured training and proper
              safety knowledge for your best dives.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/training" className="fai-btn">
                Training Plans & Drills
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Rules →
              </Link>
              <Link href="/learn" className="fai-btn-ghost">
                Beginner&apos;s Guide →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
