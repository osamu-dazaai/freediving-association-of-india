import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Freediving Gear Guide India — Masks, Fins, Wetsuits & More",
  description:
    "Complete freediving gear buyer's guide for India. Best masks, fins, wetsuits, dive computers, and safety gear with INR price ranges for every budget. Updated 2026.",
  keywords: [
    "freediving gear India",
    "freediving mask India",
    "freediving fins India",
    "freediving wetsuit India",
    "freediving equipment India",
    "best freediving fins beginners India",
    "freediving gear price India",
  ],
  alternates: { canonical: "https://freedivingindia.org/gear" },
  openGraph: {
    title: "Freediving Gear Guide India — Masks, Fins, Wetsuits & More",
    description:
      "Best freediving equipment for every budget in India, with INR prices. Masks, fins, wetsuits, computers, and safety gear — all in one guide.",
    url: "https://freedivingindia.org/gear",
    type: "article",
  },
};

interface GearPick {
  name: string;
  priceRange: string;
  note: string;
}

interface GearCategory {
  id: string;
  icon: string;
  title: string;
  intro: string;
  budget: GearPick[];
  intermediate: GearPick[];
  advanced: GearPick[];
  buyingTip: string;
}

const CATEGORIES: GearCategory[] = [
  {
    id: "masks",
    icon: "visibility",
    title: "Freediving Masks",
    intro:
      "Freediving masks must have a low internal volume — less air means less equalisation effort on descent. Never use a scuba mask; the volume is too high.",
    budget: [
      { name: "Cressi F1", priceRange: "₹2,200–₹2,800", note: "Single-lens, ultra-low volume, best entry pick" },
      { name: "Seac Touch", priceRange: "₹1,800–₹2,400", note: "Comfortable silicone skirt, good seal for Indian face shapes" },
    ],
    intermediate: [
      { name: "Omer Alien 2.0", priceRange: "₹4,000–₹5,500", note: "Panoramic view, excellent field of vision" },
      { name: "Salvimar Space", priceRange: "₹5,500–₹7,000", note: "Extremely low volume, popular with Indian freedivers" },
    ],
    advanced: [
      { name: "Salvimar Iris", priceRange: "₹10,000–₹14,000", note: "Mirror lens, minimal drag, competition-ready" },
      { name: "Pathos Falcon", priceRange: "₹12,000–₹16,000", note: "Premium Italian build, ultra-slim profile" },
    ],
    buyingTip:
      "Always test fit with the mask pressed to your face (no strap) — if it stays on by suction alone, the seal is good. A leaky mask is dangerous at depth.",
  },
  {
    id: "fins",
    icon: "pool",
    title: "Freediving Fins",
    intro:
      "Long blade fins are the single biggest efficiency upgrade. Bifins for versatile ocean diving; monofins for pool and competitive depth work. Longer blades = fewer kicks = lower O₂ consumption. For serious training, Molchanovs SPORT Bifins 3 Carbon are the benchmark — the choice of world record holders.",
    budget: [
      { name: "Cressi Gara 3000 HF", priceRange: "₹4,000–₹5,500", note: "Fibreglass-reinforced thermoplastic, great beginner upgrade" },
      { name: "Beuchat Mundial Elite", priceRange: "₹4,500–₹6,000", note: "Soft blade, comfortable for long sessions" },
    ],
    intermediate: [
      { name: "Leaderfins Fibreglass", priceRange: "₹7,500–₹10,000", note: "Pure fibreglass blade, huge performance jump; order online from leaderfins.com" },
      { name: "Salvimar Metal", priceRange: "₹9,000–₹12,000", note: "Fibreglass blade with reliable foot pocket" },
    ],
    advanced: [
      { name: "Molchanovs SPORT Bifins 3 Carbon", priceRange: "₹38,000–₹42,000", note: "Full carbon bifin set (blades + foot pockets) from the world's top freediving brand — FAI's top fin recommendation for serious depth training" },
      { name: "Molchanovs SPORT Bifins Blades 3 Carbon", priceRange: "₹28,000–₹32,000", note: "Blades only — pair with your existing foot pockets, or upgrade blades without replacing pockets" },
      { name: "Leaderfins Pure Carbon", priceRange: "₹18,000–₹28,000", note: "Carbon blade at a lower price point — solid performance for competitive freedivers" },
    ],
    buyingTip:
        "Foot-pocket fit is critical — blisters at depth are a real hazard. Sizes run large; order half a size down. Softer blades are easier for beginners; stiffer carbon blades reward good technique. When ready to invest, the Molchanovs SPORT Bifins 3 Carbon is the gold standard.",
  },
  {
    id: "wetsuits",
    icon: "dry_cleaning",
    title: "Wetsuits",
    intro:
      "Indian waters range from 24°C in the Andamans to 20°C during winter in Netrani. An open-cell wetsuit provides 20–30% better insulation than closed-cell at the same thickness, but requires lubrication to don.",
    budget: [
      { name: "Local 3mm closed-cell", priceRange: "₹2,500–₹4,000", note: "Available at most dive shops; acceptable for Andaman/Goa waters" },
      { name: "Seac Libeccio 3mm", priceRange: "₹5,000–₹7,000", note: "Good entry-level spearfishing/freediving wetsuit" },
    ],
    intermediate: [
      { name: "Cressi Tracina 3mm", priceRange: "₹7,000–₹9,500", note: "Open-cell inside, excellent warmth-to-weight ratio" },
      { name: "Omer Strato 3mm", priceRange: "₹9,000–₹12,000", note: "Smooth skin outside, Italian build quality" },
    ],
    advanced: [
      { name: "Pathos Laser 3mm", priceRange: "₹14,000–₹18,000", note: "High-stretch neoprene, near-zero restriction on breathing muscles" },
      { name: "Omer Tattoo 3D 3mm", priceRange: "₹16,000–₹22,000", note: "Premium open-cell, anatomical cut, top choice for competitive depth" },
    ],
    buyingTip:
      "For Andaman, Goa, and Lakshadweep waters (26–29°C) a 3mm suit is sufficient year-round. Netrani in winter (Nov–Feb) benefits from 5mm. Lubricate open-cell wetsuits with a conditioner/baby soap mix — never pull dry.",
  },
  {
    id: "computers",
    icon: "watch",
    title: "Dive Computers",
    intro:
      "A freediving computer tracks depth, bottom time, and surface interval countdown — essential for safe training. Look for freediving mode (not scuba), an audible alarm at target depth, and a visible surface interval timer.",
    budget: [
      { name: "Suunto Zoop Novo", priceRange: "₹10,000–₹14,000", note: "Reliable entry computer with freediving mode" },
      { name: "Mares Puck Pro +", priceRange: "₹12,000–₹16,000", note: "Large display, easy to read, freedive + scuba modes" },
    ],
    intermediate: [
      { name: "Suunto D4F", priceRange: "₹20,000–₹26,000", note: "Dedicated freediving computer, surface interval alarm, slim profile" },
      { name: "Oceanic F.R.E.E.", priceRange: "₹18,000–₹24,000", note: "Clean freedive-only interface, logbook via Bluetooth" },
    ],
    advanced: [
      { name: "Shearwater TERN", priceRange: "₹55,000–₹70,000", note: "Industry-standard display, extensive logging, best readability at depth" },
      { name: "Garmin Descent Mk3i", priceRange: "₹60,000–₹85,000", note: "Multi-sport smartwatch + full dive computer, GPS surface tracking" },
    ],
    buyingTip:
      "A phone stopwatch and depth gauge (₹3,000) can substitute initially. Invest in a proper computer once training becomes regular — surface interval discipline prevents blackouts.",
  },
  {
    id: "weights",
    icon: "fitness_center",
    title: "Weight Systems",
    intro:
      "Proper weighting keeps you neutrally buoyant at 10–15m so descent and ascent are effortless. In a 3mm wetsuit in warm water, most freedivers need 4–8kg total.",
    budget: [
      { name: "Rubber weight belt + lead", priceRange: "₹1,200–₹2,000", note: "Standard setup; rubber belt stays put unlike nylon" },
      { name: "Marseillaise buckle belt", priceRange: "₹800–₹1,500", note: "Single-hand quick-release — essential safety feature" },
    ],
    intermediate: [
      { name: "Silicone weight belt", priceRange: "₹2,500–₹4,000", note: "Molds to the body, more comfortable for long sessions" },
      { name: "Molded lead weights (0.5kg–2kg)", priceRange: "₹400–₹800 each", note: "Flat profile prevents rolling; buy locally" },
    ],
    advanced: [
      { name: "Riffe weight vest", priceRange: "₹8,000–₹12,000", note: "Distributes weight across shoulders + hips for deep diving" },
      { name: "Custom molded neck weight", priceRange: "₹3,000–₹6,000", note: "Improves trim for no-fins diving" },
    ],
    buyingTip:
      "Always use a Marseillaise (single-hand) quick-release buckle — if you become entangled or experience LMC, your buddy needs to remove your weights instantly. Test the release before every session.",
  },
  {
    id: "safety",
    icon: "emergency",
    title: "Safety Gear",
    intro:
      "A buoy and line are non-negotiable for open water freediving. They mark your position, give your buddy a reference, and provide a rescue grab point. Never freedive in open water without one.",
    budget: [
      { name: "Diving buoy + 30m line + reel", priceRange: "₹1,500–₹2,500", note: "Basic setup adequate for recreational depths to 20m" },
      { name: "Surface marker buoy (SMB)", priceRange: "₹800–₹1,500", note: "For boat diving: signal your ascent position" },
    ],
    intermediate: [
      { name: "Freediving buoy with D-ring", priceRange: "₹3,000–₹5,000", note: "Stable platform your buddy can hold; D-ring for lanyard attachment" },
      { name: "50m dyneema bottom plate line", priceRange: "₹2,000–₹4,000", note: "Plate prevents tangling, essential for training to 20m+" },
    ],
    advanced: [
      { name: "Competition buoy + 100m line + reel", priceRange: "₹8,000–₹15,000", note: "Suitable for competitive training to 40m+" },
      { name: "Stainless lanyard + carabiner", priceRange: "₹1,500–₹3,000", note: "Wrist or ankle attachment for safety line during training" },
    ],
    buyingTip:
      "Carry a dive knife or shears to cut monofilament if entangled. Position the buoy so it's always visible — in Indian coastal waters with boat traffic, a bright orange buoy can save your life.",
  },
];

const FAQ = [
  {
    q: "Where can I buy freediving gear in India?",
    a: "Specialist dive shops exist in Port Blair (Andaman), Goa (multiple), Pondicherry, and Mumbai. Online, DiveSports India, ScubaGearIndia, and international sites like Leaderfins.com ship to India. For fins and wetsuits, measuring carefully before ordering online is critical.",
  },
  {
    q: "Do I pay customs duty on freediving gear ordered from abroad?",
    a: "Orders above ₹5,000 (approx.) are subject to Indian customs — typically 15–25% on dive equipment. Factor this into total cost when ordering from overseas. Splitting orders or shipping via courier services like DHL with customs pre-payment can simplify clearance.",
  },
  {
    q: "What gear do I absolutely need as a beginner?",
    a: "The essentials are: low-volume mask, long blade fins, a rubber weight belt with quick-release buckle, and a dive buoy + line. A wetsuit is useful in cooler months but optional in Andaman/Goa in summer. Everything else can wait until you've completed at least a Molchanovs Wave 2 course.",
  },
  {
    q: "Carbon vs fibreglass fins — which should I start with?",
    a: "Start with fibreglass. They're significantly cheaper, durable, and forgive imperfect technique better than stiff carbon blades. Carbon fins reward a long, relaxed kick; if your kick is still developing, carbon offers no advantage and is harder on your ankles.",
  },
  {
    q: "What wetsuit thickness do I need for Indian waters?",
    a: "3mm is the workhorse for India: Andaman, Goa, and Lakshadweep year-round. Netrani (Karnataka) and Pondicherry in winter (Oct–Feb) can drop to 20–22°C, where 5mm provides more comfort for repeated dives. No wetsuit is workable in peak Andaman summer (28–30°C) for short sessions.",
  },
  {
    q: "Is a dive computer necessary or can I use a phone?",
    a: "A phone cannot go underwater. A basic depth gauge and timer are the bare minimum. A dedicated freediving computer is strongly recommended once you're training regularly — surface interval tracking and depth alarms are critical safety tools, not luxuries.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Freediving Gear Categories — India Guide",
  numberOfItems: CATEGORIES.length,
  itemListElement: CATEGORIES.map((cat, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: cat.title,
    url: `https://freedivingindia.org/gear#${cat.id}`,
  })),
};

const TIERS = [
  { key: "budget" as const, label: "Beginner", sub: "< ₹5k", color: "#4ade80" },
  { key: "intermediate" as const, label: "Intermediate", sub: "₹5k–₹20k", color: "var(--fai-accent)" },
  { key: "advanced" as const, label: "Advanced", sub: "₹20k+", color: "#c084fc" },
];

export default function GearPage() {
  return (
    <>
      <JsonLd data={faqJsonLd} />
      <JsonLd data={itemListJsonLd} />
      <ScrollReveal />
      <main className="min-h-screen pt-28 pb-24" style={{ background: "#060e1b" }}>
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-6 mb-16 text-center reveal">
          <p className="font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
            Equipment
          </p>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            Freediving Gear Guide
            <span style={{ color: "var(--fai-accent)" }}> India</span>
          </h1>
          <p className="font-body text-xl max-w-2xl mx-auto leading-relaxed text-on-surface-variant">
            The right gear makes every dive safer and more efficient. This guide covers every category
            with INR prices for three budgets — so you know exactly what to buy and why.
          </p>
          <div className="flex justify-center gap-6 mt-8 flex-wrap">
            {TIERS.map((t) => (
              <div key={t.key} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full inline-block" style={{ background: t.color }} />
                <span className="font-label text-xs uppercase tracking-wider" style={{ color: t.color }}>
                  {t.label}
                </span>
                <span className="font-body text-xs" style={{ color: "rgba(163,171,189,0.6)" }}>
                  {t.sub}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Quick nav */}
        <section className="max-w-5xl mx-auto px-6 mb-16">
          <div className="flex flex-wrap gap-3 justify-center">
            {CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="glass px-4 py-2 font-label text-xs uppercase tracking-wider transition-colors hover:text-primary"
                style={{ color: "#a3abbd", borderRadius: 8, border: "1px solid rgba(var(--fai-accent-rgb),0.10)" }}
              >
                <span className="material-symbols-outlined text-sm align-middle mr-1" style={{ color: "var(--fai-accent)" }}>
                  {cat.icon}
                </span>
                {cat.title}
              </a>
            ))}
          </div>
        </section>

        {/* Gear categories */}
        <div className="max-w-5xl mx-auto px-6 space-y-20">
          {CATEGORIES.map((cat) => (
            <section key={cat.id} id={cat.id} className="reveal">
              <div className="flex items-center gap-3 mb-4">
                <span className="material-symbols-outlined text-3xl" style={{ color: "var(--fai-accent)" }}>
                  {cat.icon}
                </span>
                <h2 className="font-headline text-2xl md:text-3xl font-bold text-white">{cat.title}</h2>
              </div>
              <p className="font-body leading-relaxed mb-8" style={{ color: "#a3abbd", maxWidth: "65ch" }}>
                {cat.intro}
              </p>

              {/* Tier columns */}
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                {TIERS.map((tier) => (
                  <div
                    key={tier.key}
                    className="glass p-5"
                    style={{ borderRadius: 12, border: `1px solid ${withAlpha(tier.color, "22")}` }}
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <span
                        className="w-2 h-2 rounded-full inline-block"
                        style={{ background: tier.color }}
                      />
                      <span className="font-label text-xs uppercase tracking-wider" style={{ color: tier.color }}>
                        {tier.label}
                      </span>
                      <span className="font-body text-xs ml-auto" style={{ color: "rgba(163,171,189,0.5)" }}>
                        {tier.sub}
                      </span>
                    </div>
                    <ul className="space-y-4">
                      {cat[tier.key].map((pick) => (
                        <li key={pick.name}>
                          <p className="font-headline font-bold text-sm text-white">{pick.name}</p>
                          <p className="font-label text-xs mt-0.5" style={{ color: tier.color }}>
                            {pick.priceRange}
                          </p>
                          <p className="font-body text-xs mt-1 leading-relaxed" style={{ color: "#a3abbd" }}>
                            {pick.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Buying tip */}
              <div
                className="flex gap-3 p-4"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.05)",
                  borderLeft: "3px solid var(--fai-accent)",
                  borderRadius: "0 8px 8px 0",
                }}
              >
                <span className="material-symbols-outlined text-sm mt-0.5 shrink-0" style={{ color: "var(--fai-accent)" }}>
                  lightbulb
                </span>
                <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                  {cat.buyingTip}
                </p>
              </div>
            </section>
          ))}
        </div>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-6 mt-24">
          <h2 className="font-headline text-3xl font-bold text-white mb-10 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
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
        <section className="max-w-4xl mx-auto px-6 mt-20 text-center">
          <div className="glass neon-border p-10" style={{ borderRadius: 12 }}>
            <h2 className="font-headline text-2xl font-bold text-white mb-4">
              Ready to Get in the Water?
            </h2>
            <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
              Once you have your mask and fins, the next step is a certified course — the best investment you can make in your freediving.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/courses" className="fai-btn">
                View Courses in India
              </Link>
              <Link href="/directory" className="fai-btn-ghost">
                Find an Instructor →
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Rules →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
