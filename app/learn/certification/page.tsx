import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Certification Guide India — AIDA, Molchanovs, SSI | FAI",
  description:
    "Complete guide to freediving certifications in India: AIDA 1★–4★, Molchanovs Wave 1–4, SSI, and PADI. Prerequisites, skills, depth limits, INR costs, and where to certify in India.",
  keywords: [
    "freediving certification India",
    "AIDA freediving course India",
    "Molchanovs freediving India",
    "AIDA 2 India",
    "AIDA 3 India",
    "freediving levels India",
    "freediving course cost India",
    "AIDA certification guide",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/certification" },
  openGraph: {
    title: "Freediving Certification Guide India — AIDA, Molchanovs, SSI | FAI",
    description:
      "AIDA 1★–4★, Molchanovs Wave 1–4: prerequisites, skills, depth limits, and INR cost ranges for every freediving certification level in India.",
    url: "https://freedivingindia.org/learn/certification",
    type: "article",
  },
};

interface CertLevel {
  code: string;
  name: string;
  duration: string;
  depthLimit: string;
  costRange: string;
  prerequisites: string[];
  skills: string[];
  bestFor: string;
  color: string;
}

const AIDA_LEVELS: CertLevel[] = [
  {
    code: "AIDA 1★",
    name: "One-Star (Pool)",
    duration: "1 day",
    depthLimit: "Pool only",
    costRange: "₹5,000 – ₹8,000",
    color: "var(--fai-accent)",
    prerequisites: ["Comfortable in water", "Can swim 25m continuously", "Age 12+ (adults: 18+)"],
    skills: [
      "Freediving theory: physiology, equalisation, dive reflex",
      "Relaxation and breathing techniques",
      "Static apnea in the pool (target: 90 seconds)",
      "Dynamic apnea without fins (DNF) — 25m target",
      "Safety rules and buddy protocol overview",
    ],
    bestFor: "Total beginners wanting an introduction before committing to open water",
  },
  {
    code: "AIDA 2★",
    name: "Two-Star (Open Water)",
    duration: "2–3 days",
    depthLimit: "Up to 20m",
    costRange: "₹12,000 – ₹22,000",
    color: "var(--fai-accent)",
    prerequisites: [
      "AIDA 1★ (or equivalent)",
      "Can swim 200m without stopping",
      "Tread water for 10 minutes",
      "Age 18+ (16 with parental consent)",
    ],
    skills: [
      "Frenzel equalization technique",
      "Free Immersion (FIM) and Constant Weight (CWT) to 20m",
      "Static apnea in open water (target: 2:30)",
      "Dynamic apnea with fins (DYN) — 40m target",
      "Buddy rescue: LMC and blackout response, rescue breathing",
      "Duck diving, streamlining, finning technique",
    ],
    bestFor: "Anyone who wants to join guided freediving trips, explore reefs, or dive recreationally to 20m",
  },
  {
    code: "AIDA 3★",
    name: "Three-Star (Advanced)",
    duration: "3–5 days",
    depthLimit: "Up to 40m",
    costRange: "₹18,000 – ₹30,000",
    color: "#7B61FF",
    prerequisites: [
      "AIDA 2★",
      "Minimum 6 months of freediving experience post-2★",
      "20m+ personal best (CWT or FIM)",
      "Static apnea personal best of 2:45",
    ],
    skills: [
      "Advanced equalisation — Frenzel refinement, Mouthfill introduction",
      "Constant Weight Bifins (CWTB) and No Fins (CNF) techniques",
      "Negative pressure diving and lung packing awareness",
      "Depth dives to 30–40m with supervision",
      "Variable Weight (VWT) theory",
      "Advanced rescue scenarios and rope management",
    ],
    bestFor: "Committed freedivers aiming for 30–40m depth, competition prep, or instructor track",
  },
  {
    code: "AIDA 4★",
    name: "Four-Star (Expert)",
    duration: "4–6 days",
    depthLimit: "Up to 60m",
    costRange: "₹30,000 – ₹50,000+",
    color: "#fbbf24",
    prerequisites: [
      "AIDA 3★",
      "40m+ personal best (CWT)",
      "Static apnea personal best of 4:00",
      "DYN: 70m+",
      "Demonstrated log of regular deep dives",
    ],
    skills: [
      "Mouthfill equalisation mastery",
      "No Limit (NLT) and Variable Weight theory",
      "Advanced physiology: squeeze management, narcosis, pack techniques",
      "Solo depth dives in multiple disciplines to 60m",
      "Performance analysis and dry training methods",
      "Advanced rescue and rope management",
    ],
    bestFor: "Serious competitive freedivers or those pursuing the AIDA Instructor path",
  },
];

const MOLCHANOVS_LEVELS: CertLevel[] = [
  {
    code: "Wave 1",
    name: "Freediver",
    duration: "1–2 days",
    depthLimit: "Pool + 20m OW",
    costRange: "₹10,000 – ₹20,000",
    color: "var(--fai-accent)",
    prerequisites: ["Comfortable swimmer", "No prior freediving required", "Age 16+"],
    skills: [
      "Foundational breathwork and CO₂ tolerance",
      "Frenzel equalization basics",
      "Static apnea: 2:30 target",
      "Dynamic apnea: 40m target",
      "Constant Weight (CWT) to 20m in open water",
      "Rescue and buddy protocols",
    ],
    bestFor: "Beginners starting with a Molchanovs instructor",
  },
  {
    code: "Wave 2",
    name: "Advanced Freediver",
    duration: "3–4 days",
    depthLimit: "Up to 32m",
    costRange: "₹20,000 – ₹35,000",
    color: "#7B61FF",
    prerequisites: [
      "Wave 1 or equivalent",
      "Static apnea: 2:45",
      "DYN: 50m",
      "CWT: 20m",
    ],
    skills: [
      "Frenzel refinement and Mouthfill introduction",
      "CWT, FIM, CNF to 32m",
      "Line diving protocols",
      "Spearfishing safety theory (optional module)",
      "Advanced CO₂/O₂ training methods",
    ],
    bestFor: "Wave 1 graduates looking to push beyond 20m and develop competition-ready technique",
  },
  {
    code: "Wave 3",
    name: "Master Freediver",
    duration: "4–6 days",
    depthLimit: "Up to 45m",
    costRange: "₹35,000 – ₹55,000+",
    color: "#fbbf24",
    prerequisites: [
      "Wave 2",
      "Static: 4:00",
      "DYN: 75m",
      "CWT: 32m",
    ],
    skills: [
      "Mouthfill mastery",
      "CWT, FIM, CNF, CWTB to 45m",
      "Performance testing and benchmarking",
      "Mental training — relaxation and visualisation",
    ],
    bestFor: "Dedicated freedivers on a technical progression path toward 40–50m depths",
  },
  {
    code: "Wave 4",
    name: "Elite Freediver",
    duration: "Variable",
    depthLimit: "60m+",
    costRange: "₹55,000+",
    color: "#ff716c",
    prerequisites: [
      "Wave 3",
      "Static: 5:00+",
      "DYN: 100m+",
      "CWT: 45m+",
    ],
    skills: [
      "Elite technique across all AIDA-recognised disciplines",
      "Competition preparation and peak performance",
      "Advanced physiology: pack breathing, extreme depth management",
      "Instructor pathway gateway",
    ],
    bestFor: "Elite-level competitive freedivers pursuing world-class performance",
  },
];

interface ComparisonRow {
  aspect: string;
  aida: string;
  molchanovs: string;
  ssi: string;
}

const COMPARISON: ComparisonRow[] = [
  { aspect: "Global Recognition", aida: "★★★★★ — runs World Championships", molchanovs: "★★★★☆ — growing globally", ssi: "★★★★☆ — strong dive shop network" },
  { aspect: "India Availability", aida: "Widest — most schools certified", molchanovs: "Growing — select schools", ssi: "Moderate — PADI/SSI shops" },
  { aspect: "Technique Focus", aida: "Standardised; varies by instructor", molchanovs: "Highly structured progression", ssi: "Practical and recreational focus" },
  { aspect: "Online Learning", aida: "AIDA theory e-learning available", molchanovs: "Molchanovs online modules", ssi: "SSI digital platform (strong)" },
  { aspect: "Competitive Path", aida: "Direct — AIDA sanctions all major events", molchanovs: "AIDA certs also valid for competitions", ssi: "AIDA certs required for competition" },
  { aspect: "Instructor Track", aida: "AIDA Instructor levels (AI, AII)", molchanovs: "Molchanovs Coach levels", ssi: "SSI Freediving Instructor" },
];

const faqs = [
  {
    q: "Which certification is best for beginners in India — AIDA or Molchanovs?",
    a: "Either is excellent. AIDA has wider school availability across India, so you'll have more options for where to learn. Molchanovs tends to have a more structured technique curriculum. If there's a Molchanovs school near you, it's worth considering. Otherwise, start with AIDA — you can cross-train later if needed.",
  },
  {
    q: "Are AIDA and Molchanovs certifications interchangeable?",
    a: "They are generally accepted interchangeably by dive operators. For competition, AIDA certifications are the standard, though Molchanovs schools typically teach AIDA-aligned standards for depth and time minimums. Check with your destination operator if you have specific requirements.",
  },
  {
    q: "How long should I wait between AIDA 2★ and AIDA 3★?",
    a: "AIDA recommends a minimum of 6 months of regular diving experience after your 2★ before attempting 3★. You also need to demonstrate minimum personal bests in static, dynamic, and depth. Don't rush — diving comfortably to 20–25m with strong technique is more important than the cert card.",
  },
  {
    q: "Can I teach freediving with an AIDA 3★?",
    a: "No. To teach freediving you need an AIDA Instructor 1 (AI) certification at minimum, which requires AIDA 3★ plus an instructor course. Some instructor training pathways accept AIDA 4★ for higher instructor grades. The Molchanovs and SSI instructor tracks have similar prerequisites.",
  },
  {
    q: "Is PADI freediving certification good?",
    a: "PADI Freediver certifications (Basic, Freediver, Advanced) are recognised internationally. However, PADI certification is less common in India — most schools here run AIDA or Molchanovs programmes. PADI Freediver is generally equivalent to AIDA 2★ for recreational purposes.",
  },
  {
    q: "Where can I get certified in India?",
    a: "The Andaman Islands (Havelock/Neil Island) have the highest concentration of certified schools. Bhogwe on the Konkan coast also has year-round instruction. Pondicherry, Lakshadweep, and Netrani also have trained instructors. See our full instructor directory at /directory.",
  },
  {
    q: "Do certifications expire?",
    a: "AIDA, Molchanovs, and SSI certifications do not expire. However, if you haven't dived for 12+ months, most reputable dive operators will ask you to do a refresher dive before joining a deep dive trip. The skills decay — don't skip the refresh.",
  },
  {
    q: "What is the cheapest way to get certified in India?",
    a: "Pondicherry and the Konkan coast (Bhogwe) generally offer lower prices than the Andamans, partly because accommodation and travel are cheaper. An AIDA 2★ in Pondicherry can cost ₹12,000–₹15,000 all-in. Budget an additional ₹3,000–₹8,000 for travel and stay. Group courses are often cheaper per person than private instruction.",
  },
];

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Get Freediving Certified in India",
  description: "Step-by-step guide to choosing and completing a freediving certification in India — from AIDA 1★ to advanced levels.",
  step: [
    { "@type": "HowToStep", name: "Choose your agency (AIDA or Molchanovs)", text: "AIDA has wider India availability; Molchanovs has a structured technique focus. Both are globally recognised." },
    { "@type": "HowToStep", name: "Book a beginner course (AIDA 1★/2★ or Wave 1)", text: "Most beginners do a combined 1★+2★ package over 2–3 days in the Andamans, Bhogwe, or Pondicherry." },
    { "@type": "HowToStep", name: "Complete pool and open water sessions", text: "Theory, pool practice (static + dynamic), then open water depth dives. Equalization is the key skill." },
    { "@type": "HowToStep", name: "Pass the assessments", text: "Each level has minimum depth, static time, and dynamic distance requirements. Instructors guide you through each." },
    { "@type": "HowToStep", name: "Progress through levels with regular practice", text: "Gaps of 6+ months between levels are recommended. Regular dives between courses accelerate your progression." },
  ],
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

function CertCard({ cert, agency }: { cert: CertLevel; agency: string }) {
  return (
    <div
      className="rounded-2xl p-6 flex flex-col"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${withAlpha(cert.color, "30")}`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <span
            className="font-headline font-bold text-2xl block leading-none"
            style={{ color: cert.color }}
          >
            {cert.code}
          </span>
          <span className="font-label text-xs uppercase tracking-wider" style={{ color: "#a3abbd" }}>
            {agency} · {cert.name}
          </span>
        </div>
        <div className="text-right shrink-0">
          <div className="font-headline font-bold text-sm" style={{ color: "#e8edf5" }}>
            {cert.costRange}
          </div>
          <div className="font-body text-xs" style={{ color: "#a3abbd" }}>{cert.duration}</div>
        </div>
      </div>

      <div
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-4 self-start"
        style={{ background: `${withAlpha(cert.color, "15")}`, border: `1px solid ${withAlpha(cert.color, "30")}` }}
      >
        <span className="material-symbols-outlined text-sm" style={{ color: cert.color }}>
          straighten
        </span>
        <span className="font-label text-xs" style={{ color: cert.color }}>{cert.depthLimit}</span>
      </div>

      <div className="mb-4">
        <p className="font-label text-[10px] uppercase tracking-widest mb-2" style={{ color: "#a3abbd" }}>
          Prerequisites
        </p>
        <ul className="space-y-1">
          {cert.prerequisites.map((p) => (
            <li key={p} className="flex items-start gap-2">
              <span className="material-symbols-outlined text-sm shrink-0 mt-0.5" style={{ color: "#a3abbd" }}>
                check
              </span>
              <span className="font-body text-xs" style={{ color: "#a3abbd" }}>{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-4 flex-1">
        <p className="font-label text-[10px] uppercase tracking-widest mb-2" style={{ color: "#e8edf5" }}>
          Skills Taught
        </p>
        <ul className="space-y-1">
          {cert.skills.map((s) => (
            <li key={s} className="flex items-start gap-2">
              <span className="material-symbols-outlined text-sm shrink-0 mt-0.5" style={{ color: cert.color }}>
                arrow_right
              </span>
              <span className="font-body text-xs" style={{ color: "#e8edf5" }}>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="mt-auto pt-4"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <p className="font-label text-[10px] uppercase tracking-widest mb-1" style={{ color: "#a3abbd" }}>
          Best For
        </p>
        <p className="font-body text-xs leading-relaxed" style={{ color: "#e8edf5" }}>
          {cert.bestFor}
        </p>
      </div>
    </div>
  );
}

export default function CertificationPage() {
  return (
    <>
      <JsonLd data={howToSchema} />
      <JsonLd data={faqSchema} />

      <main className="min-h-screen" style={{ background: "#060e1b" }}>
        {/* Hero */}
        <section className="pt-36 pb-16 px-4 text-center max-w-3xl mx-auto">
          <p
            className="font-label text-xs tracking-[0.15em] uppercase mb-4"
            style={{ color: "var(--fai-accent)" }}
          >
            Certification Guide
          </p>
          <h1
            className="font-headline font-bold tracking-tight leading-none mb-6"
            style={{ fontSize: "clamp(2.5rem,7vw,5rem)", color: "#e8edf5" }}
          >
            Freediving<br />Certifications
            <br /><span style={{ color: "var(--fai-accent)" }}>in India</span>
          </h1>
          <p className="text-xl font-body leading-relaxed" style={{ color: "#a3abbd" }}>
            Every AIDA and Molchanovs level explained — prerequisites, skills, depth limits,
            INR costs, and where to certify across India.
          </p>
          <div className="flex gap-4 mt-8 justify-center flex-wrap">
            <Link href="/directory" className="fai-btn">
              Find a School
            </Link>
            <Link href="/courses" className="fai-btn-ghost">
              Course Listings →
            </Link>
          </div>
        </section>

        {/* AIDA Path */}
        <section className="px-4 pb-20 max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-1 h-8 rounded-full"
              style={{ background: "var(--fai-accent)" }}
            />
            <h2 className="font-headline font-bold text-3xl" style={{ color: "#e8edf5" }}>
              AIDA International Path
            </h2>
          </div>
          <p className="font-body mb-8 max-w-2xl" style={{ color: "#a3abbd" }}>
            AIDA (Association Internationale pour le Développement de l&apos;Apnée) is the world&apos;s
            oldest and most recognised freediving agency, sanction all major competitions.
            Most schools in India run AIDA programmes.
          </p>

          {/* Progress arrows */}
          <div className="hidden md:flex items-center gap-2 mb-6">
            {AIDA_LEVELS.map((l, i) => (
              <div key={l.code} className="flex items-center gap-2 flex-1">
                <div
                  className="flex-1 text-center px-3 py-1.5 rounded-full font-headline font-bold text-xs"
                  style={{ background: `${withAlpha(l.color, "15")}`, border: `1px solid ${withAlpha(l.color, "30")}`, color: l.color }}
                >
                  {l.code}
                </div>
                {i < AIDA_LEVELS.length - 1 && (
                  <span className="material-symbols-outlined text-sm" style={{ color: "rgba(163,171,189,0.4)" }}>
                    arrow_forward
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {AIDA_LEVELS.map((cert) => (
              <CertCard key={cert.code} cert={cert} agency="AIDA" />
            ))}
          </div>
        </section>

        {/* Molchanovs Path */}
        <section className="px-4 pb-20 max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-1 h-8 rounded-full"
              style={{ background: "#7B61FF" }}
            />
            <h2 className="font-headline font-bold text-3xl" style={{ color: "#e8edf5" }}>
              Molchanovs Path
            </h2>
          </div>
          <p className="font-body mb-8 max-w-2xl" style={{ color: "#a3abbd" }}>
            Molchanovs was founded by the family of legendary world record holder Natalia Molchanova.
            It has a highly structured technique curriculum and is growing in India, particularly
            in the Andamans and Bhogwe.
          </p>

          <div className="hidden md:flex items-center gap-2 mb-6">
            {MOLCHANOVS_LEVELS.map((l, i) => (
              <div key={l.code} className="flex items-center gap-2 flex-1">
                <div
                  className="flex-1 text-center px-3 py-1.5 rounded-full font-headline font-bold text-xs"
                  style={{ background: `${withAlpha(l.color, "15")}`, border: `1px solid ${withAlpha(l.color, "30")}`, color: l.color }}
                >
                  {l.code}
                </div>
                {i < MOLCHANOVS_LEVELS.length - 1 && (
                  <span className="material-symbols-outlined text-sm" style={{ color: "rgba(163,171,189,0.4)" }}>
                    arrow_forward
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {MOLCHANOVS_LEVELS.map((cert) => (
              <CertCard key={cert.code} cert={cert} agency="Molchanovs" />
            ))}
          </div>
        </section>

        {/* Agency Comparison */}
        <section className="px-4 pb-20 max-w-5xl mx-auto">
          <h2 className="font-headline font-bold text-2xl mb-2" style={{ color: "#e8edf5" }}>
            Agency Comparison
          </h2>
          <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
            AIDA vs Molchanovs vs SSI — how they stack up for Indian freedivers.
          </p>
          <div
            className="rounded-2xl overflow-hidden"
            style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ background: "rgba(var(--fai-accent-rgb),0.08)" }}>
                    <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest" style={{ color: "#a3abbd" }}>
                      Aspect
                    </th>
                    <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>
                      AIDA
                    </th>
                    <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest" style={{ color: "#7B61FF" }}>
                      Molchanovs
                    </th>
                    <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest" style={{ color: "#22c55e" }}>
                      SSI / PADI
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row, i) => (
                    <tr
                      key={row.aspect}
                      style={{
                        background: i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                      }}
                    >
                      <td className="px-5 py-3 font-label text-xs font-bold" style={{ color: "#e8edf5" }}>
                        {row.aspect}
                      </td>
                      <td className="px-5 py-3 font-body text-xs" style={{ color: "#a3abbd" }}>{row.aida}</td>
                      <td className="px-5 py-3 font-body text-xs" style={{ color: "#a3abbd" }}>{row.molchanovs}</td>
                      <td className="px-5 py-3 font-body text-xs" style={{ color: "#a3abbd" }}>{row.ssi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* India Notes */}
        <section className="px-4 pb-20 max-w-5xl mx-auto">
          <h2 className="font-headline font-bold text-2xl mb-6" style={{ color: "#e8edf5" }}>
            Where to Certify in India
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                location: "Andaman Islands",
                slug: "andaman",
                season: "Oct – May",
                levels: "All levels: AIDA 1★–3★, Molchanovs Wave 1–2",
                notes: "India's best freediving destination — 20–25m+ visibility, 28°C water year-round. Highest concentration of certified schools in India.",
                color: "var(--fai-accent)",
                icon: "waves",
              },
              {
                location: "Bhogwe, Konkan",
                slug: null,
                season: "Oct – Mar",
                levels: "AIDA 2★–3★, Molchanovs Wave 1–2",
                notes: "Divers of Vingoria runs highly regarded courses from Bhogwe. Less crowded than the Andamans with excellent training conditions on the rocky Konkan coast.",
                color: "#7B61FF",
                icon: "location_on",
              },
              {
                location: "Pondicherry",
                slug: "pondicherry",
                season: "Nov – Apr",
                levels: "AIDA 1★–2★, intro courses",
                notes: "Most budget-friendly option in south India. Good for AIDA 1★ and 2★ beginners. Visibility lower than Andamans but conditions are safe and manageable.",
                color: "#22c55e",
                icon: "anchor",
              },
            ].map((loc) => (
              <div
                key={loc.location}
                className="rounded-2xl p-6"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${withAlpha(loc.color, "25")}`,
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-xl" style={{ color: loc.color }}>
                    {loc.icon}
                  </span>
                  <h3 className="font-headline font-bold text-lg" style={{ color: "#e8edf5" }}>
                    {loc.slug ? (
                      <Link href={`/locations/${loc.slug}`} className="hover:underline" style={{ color: "#e8edf5" }}>
                        {loc.location}
                      </Link>
                    ) : loc.location}
                  </h3>
                </div>
                <p className="font-label text-[10px] uppercase tracking-wider mb-1" style={{ color: loc.color }}>
                  {loc.season}
                </p>
                <p className="font-body text-xs font-semibold mb-3" style={{ color: "#e8edf5" }}>
                  {loc.levels}
                </p>
                <p className="font-body text-xs leading-relaxed" style={{ color: "#a3abbd" }}>
                  {loc.notes}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/directory" className="fai-btn-ghost text-sm">
              Browse All Certified Instructors →
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 pb-20 max-w-3xl mx-auto">
          <h2 className="font-headline font-bold text-2xl mb-8" style={{ color: "#e8edf5" }}>
            Certification FAQ
          </h2>
          <div className="space-y-3">
            {faqs.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-xl overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <summary
                  className="px-5 py-4 font-headline font-semibold text-sm cursor-pointer flex items-center justify-between gap-4"
                  style={{ color: "#e8edf5", listStyle: "none" }}
                >
                  <span>{q}</span>
                  <span className="material-symbols-outlined text-lg shrink-0" style={{ color: "var(--fai-accent)" }}>
                    expand_more
                  </span>
                </summary>
                <div className="px-5 pb-5">
                  <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                    {a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-24 max-w-4xl mx-auto">
          <div
            className="glass neon-border rounded-2xl p-10 text-center"
            style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.25)" }}
          >
            <h2 className="font-headline font-bold text-2xl mb-3" style={{ color: "#e8edf5" }}>
              Ready to get certified?
            </h2>
            <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
              Find a certified AIDA or Molchanovs instructor near you, or explore dive locations
              to plan your first course.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/directory" className="fai-btn">
                Find an Instructor
              </Link>
              <Link href="/courses" className="fai-btn-ghost">
                Course Listings →
              </Link>
              <Link href="/faq#courses" className="fai-btn-ghost">
                More FAQs →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
