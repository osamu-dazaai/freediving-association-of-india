import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Courses in India — Certification Guide",
  description:
    "Compare freediving courses in India across AIDA, Molchanovs, SSI and PADI. Prerequisites, skills, certification requirements, where to train, and 2026 cost ranges.",
  keywords: [
    "Molchanovs freediving course India",
    "Molchanovs Wave 2 India",
    "freediving certification India",
    "freediving course India",
    "learn freediving India",
    "AIDA freediving India",
  ],
  alternates: { canonical: "https://freedivingindia.org/courses" },
  openGraph: {
    title: "Freediving Courses in India — Certification Guide",
    description:
      "Compare freediving courses across AIDA, Molchanovs, SSI and PADI: prerequisites, skills, certification requirements, and where to train in India.",
    url: "https://freedivingindia.org/courses",
    type: "article",
  },
};

interface CourseLevel {
  code: string;
  name: string;
  agency: "AIDA" | "Molchanovs" | "SSI" | "PADI";
  targetDepth: string;
  duration: string;
  prerequisites: string[];
  skills: string[];
  certRequirements: string[];
  costRange: string;
  bestFor: string;
  color: string;
}

const courses: CourseLevel[] = [
  {
    code: "Wave 1",
    name: "Molchanovs Wave 1",
    agency: "Molchanovs",
    targetDepth: "Pool + ~20m open water",
    duration: "2–3 days",
    prerequisites: ["Swim 200m", "18+ (16+ with consent)", "Medical self-declaration"],
    skills: [
      "Breathwork and CO₂/O₂ table theory",
      "Frenzel equalisation",
      "Constant weight and free immersion",
      "Buddy system and safety",
    ],
    certRequirements: [
      "STA: 2 min 30 sec",
      "DYN: 30m",
      "CWT or FIM: 16m",
    ],
    costRange: "₹15,000 – ₹35,000",
    bestFor: "First open-water certification",
    color: "#34C759",
  },
  {
    code: "Wave 2",
    name: "Molchanovs Wave 2",
    agency: "Molchanovs",
    targetDepth: "~30m open water",
    duration: "3–5 days",
    prerequisites: ["Wave 1 certification"],
    skills: [
      "Advanced Frenzel and mouthfill introduction",
      "Streamlining and hydrodynamics",
      "Free fall technique at depth",
      "Performance training programming",
    ],
    certRequirements: [
      "STA: 3 min 30 sec",
      "DYN: 50m",
      "CWT or FIM: 24m",
    ],
    costRange: "₹25,000 – ₹55,000",
    bestFor: "Depth-focused training with a holistic breathwork approach",
    color: "#34C759",
  },
  {
    code: "AIDA 1★",
    name: "Freediver Introductory",
    agency: "AIDA",
    targetDepth: "Pool only",
    duration: "1 day",
    prerequisites: ["Able to swim 25m", "18+ (16+ with consent)"],
    skills: [
      "Freediving safety rules",
      "Basic breath-hold technique",
      "Static apnea introduction",
      "Duck dives in pool",
    ],
    certRequirements: [
      "STA: 90 seconds",
      "DYN: 25 metres",
    ],
    costRange: "₹4,000 – ₹8,000",
    bestFor: "First-time breath-hold explorers and pool sessions",
    color: "var(--fai-accent)",
  },
  {
    code: "AIDA 2★",
    name: "Freediver",
    agency: "AIDA",
    targetDepth: "~20m open water",
    duration: "2–3 days",
    prerequisites: ["Swim 200m non-stop", "18+ (16+ with consent)", "Medical self-declaration"],
    skills: [
      "Freediving physiology & dive reflex",
      "Frenzel equalisation technique",
      "Static, dynamic, constant weight",
      "Buddy system and rescue procedures",
    ],
    certRequirements: [
      "STA: 2 min 45 sec",
      "DYN: 40m (or DYNB 25m)",
      "CWT or FIM: 16m",
    ],
    costRange: "₹15,000 – ₹35,000",
    bestFor: "Recreational freedivers and first open-water certification",
    color: "var(--fai-accent)",
  },
  {
    code: "AIDA 3★",
    name: "Advanced Freediver",
    agency: "AIDA",
    targetDepth: "~30m open water",
    duration: "3–5 days",
    prerequisites: ["AIDA 2★ certification", "Minimum 6 months since AIDA 2"],
    skills: [
      "Mouthfill equalization (30m+)",
      "No-fins diving (DNF)",
      "Advanced physiology: blood shift, lung squeeze prevention",
      "Advanced rescue and safety protocols",
    ],
    certRequirements: [
      "STA: 3 min 30 sec",
      "DYN: 55m (or DYNB 35m)",
      "CWT or FIM: 24m",
    ],
    costRange: "₹25,000 – ₹55,000",
    bestFor: "Serious recreational divers and those pursuing depth",
    color: "#7B61FF",
  },
  {
    code: "AIDA 4★",
    name: "Master Freediver",
    agency: "AIDA",
    targetDepth: "~40m open water",
    duration: "5–7 days",
    prerequisites: [
      "AIDA 3★ certification",
      "Proven depth and time performances",
      "Significant training history",
    ],
    skills: [
      "Competition preparation and warmup",
      "Variable weight and no limits orientation",
      "Advanced rescue at depth",
      "Packing (lung packing) technique",
    ],
    certRequirements: [
      "STA: 4 min 30 sec",
      "DYN: 70m (or DYNB 45m)",
      "CWT or FIM: 32m",
    ],
    costRange: "₹45,000 – ₹90,000",
    bestFor: "Pre-competition athletes and aspiring instructors",
    color: "#FF9500",
  },
];

interface AgencyOverview {
  name: string;
  about: string;
  levels: string[];
}

const AGENCY_OVERVIEW: AgencyOverview[] = [
  {
    name: "AIDA International",
    about: "AIDA (Association Internationale pour le Développement de l'Apnée) is the world's oldest freediving organisation and runs the World Freediving Championships. AIDA certifications are recognised globally and required for AIDA competition entry.",
    levels: ["AIDA 1★", "AIDA 2★", "AIDA 3★", "AIDA 4★"],
  },
  {
    name: "Molchanovs",
    about: "Molchanovs was founded by world record freediver Alexey Molchanov and carries on the teaching of his mother, Natalia Molchanova. Its curriculum is built around technique, relaxation and progressive depth training.",
    levels: ["Wave 1", "Wave 2", "Wave 3", "Wave 4"],
  },
  {
    name: "PADI",
    about: "PADI, the largest scuba training organisation, also teaches freediving through its dive centres. Its freediving courses are recognised internationally and are easy to find wherever PADI shops operate.",
    levels: ["Basic Freediver", "Freediver", "Advanced Freediver", "Master Freediver"],
  },
  {
    name: "SSI",
    about: "SSI (Scuba Schools International) runs freediving courses through its dive centre network, with a strong digital learning platform. SSI certifications are recognised internationally.",
    levels: ["Level 1", "Level 2", "Level 3"],
  },
];

const faqs = [
  {
    question: "Do I need scuba experience to take a freediving course?",
    answer:
      "No. Freediving and scuba diving are independent skill sets. A scuba background is neither required nor especially helpful for freediving — the breath-hold and equalization techniques are completely different.",
  },
  {
    question: "Which certification should I choose?",
    answer:
      "FAI does not recommend one agency over another. AIDA, Molchanovs, SSI and PADI all teach internationally recognised freediving courses, and their entry levels cover much the same ground. AIDA certification is needed to compete at AIDA events. Beyond that, the instructor matters more than the agency — choose someone you trust, who teaches in water you can get to.",
  },
  {
    question: "Can I do Molchanovs Wave 1 without prior experience?",
    answer:
      "Yes — Molchanovs Wave 1 has no prerequisite beyond swimming ability and the medical self-declaration. It is designed as the entry point to the Molchanovs curriculum and covers both pool and open water.",
  },
  {
    question: "How long does it take to get to Molchanovs Wave 2?",
    answer:
      "Wave 2 requires Wave 1 certification. Most freedivers progress within 3–6 months of completing Wave 1 once they have built consistent pool and open-water practice.",
  },
  {
    question: "Where in India can I take a Molchanovs course?",
    answer:
      "Havelock Island (Andaman) is the best location for Molchanovs open-water training due to visibility and depth access. Check the FAI Directory for verified Molchanovs instructors near you.",
  },
];

export default function CoursesPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Freediving Certification Courses in India",
    description: "Freediving courses available in India from AIDA, Molchanovs, SSI and PADI instructors",
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${c.code} — ${c.name}`,
      description: c.bestFor,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-6xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={itemListSchema} />
      <JsonLd data={faqSchema} />

      {/* Hero */}
      <div className="mb-16 max-w-3xl">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Certification Guide
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          Freediving Courses in India
        </h1>
        <p className="font-body text-lg text-on-surface-variant leading-relaxed">
          Compare freediving certification levels — prerequisites, what
          you&apos;ll learn, certification requirements, and where to train in India.
        </p>
      </div>

      {/* Agency overview — every agency taught in India, alphabetical, styled alike */}
      <section className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {AGENCY_OVERVIEW.map((a) => (
            <div key={a.name} className="glass neon-border p-8">
              <h2 className="font-headline text-2xl font-bold text-on-surface mb-3">{a.name}</h2>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4">{a.about}</p>
              <div className="flex gap-2 flex-wrap">
                {a.levels.map((l) => (
                  <span
                    key={l}
                    className="font-label text-xs px-3 py-1"
                    style={{
                      background: "rgba(var(--fai-accent-rgb),0.1)",
                      border: "1px solid rgba(var(--fai-accent-rgb),0.3)",
                      borderRadius: 4,
                      color: "var(--fai-accent)",
                    }}
                  >
                    {l}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Course cards */}
      <section className="mb-20">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Certification Levels
        </h2>
        <div className="space-y-8">
          {courses.map((course) => (
            <div key={course.code} className="glass neon-border overflow-hidden">
              <div
                className="px-8 py-4 flex items-center justify-between flex-wrap gap-4"
                style={{ background: `${withAlpha(course.color, "12")}`, borderBottom: `1px solid ${withAlpha(course.color, "30")}` }}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="font-headline text-2xl font-bold"
                    style={{ color: course.color }}
                  >
                    {course.code}
                  </span>
                  <div>
                    <span className="font-headline text-lg font-bold text-on-surface block">
                      {course.name}
                    </span>
                    <span className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
                      {course.agency}
                    </span>
                  </div>
                </div>
                <div className="flex gap-6 text-right">
                  <div>
                    <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block">
                      Target Depth
                    </span>
                    <span className="font-body text-sm font-semibold text-on-surface">
                      {course.targetDepth}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block">
                      Duration
                    </span>
                    <span className="font-body text-sm font-semibold text-on-surface">
                      {course.duration}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block">
                      Cost (India)
                    </span>
                    <span className="font-body text-sm font-semibold" style={{ color: course.color }}>
                      {course.costRange}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: course.color }}>
                    Prerequisites
                  </h3>
                  <ul className="space-y-1">
                    {course.prerequisites.map((p) => (
                      <li key={p} className="font-body text-sm text-on-surface-variant flex gap-2">
                        <span style={{ color: course.color }}>›</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: course.color }}>
                    What You Learn
                  </h3>
                  <ul className="space-y-1">
                    {course.skills.map((s) => (
                      <li key={s} className="font-body text-sm text-on-surface-variant flex gap-2">
                        <span style={{ color: course.color }}>›</span> {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: course.color }}>
                    Certification Requirements
                  </h3>
                  <ul className="space-y-1">
                    {course.certRequirements.map((r) => (
                      <li key={r} className="font-body text-sm text-on-surface-variant flex gap-2">
                        <span style={{ color: course.color }}>✓</span> {r}
                      </li>
                    ))}
                  </ul>
                  <p className="font-body text-xs text-on-surface-variant mt-4 italic">
                    Best for: {course.bestFor}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Where to train */}
      <section className="mb-20">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Where to Train in India
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              location: "Andaman Islands",
              detail: "Havelock Island — best open-water conditions in India",
              season: "Nov – Apr",
              courses: ["Molchanovs Wave 1", "Molchanovs Wave 2", "AIDA 2★", "AIDA 3★", "PADI Freediver"],
              operators: ["DIVEIndia", "ScubaLov", "Ocean School Andaman"],
              highlight: "Premier",
            },
            {
              location: "Bhogwe, Maharashtra",
              detail: "Divers of Vingoria — personalised one-on-one instruction on the Konkan coast",
              season: "Oct – May",
              courses: ["SSI Freediving", "Guided freediving"],
              operators: ["Divers of Vingoria"],
              highlight: "Konkan",
            },
            {
              location: "Pondicherry",
              detail: "Calm inshore conditions, shallower sites (max ~20m)",
              season: "Nov – Mar",
              courses: ["Molchanovs Wave 1", "AIDA 2★", "PADI Freediver"],
              operators: ["Temple Adventures", "Dive Pondicherry"],
              highlight: "Beginner-Friendly",
            },
          ].map((loc) => (
            <div key={loc.location} className="glass neon-border p-7">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-headline text-xl font-bold text-on-surface">{loc.location}</h3>
                <span
                  className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                  style={{
                    background: "rgba(var(--fai-accent-rgb),0.1)",
                    border: "1px solid rgba(var(--fai-accent-rgb),0.25)",
                    borderRadius: 3,
                    color: "var(--fai-accent)",
                  }}
                >
                  {loc.highlight}
                </span>
              </div>
              <p className="font-body text-sm text-on-surface-variant mb-4">{loc.detail}</p>
              <div className="mb-3">
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                  Best Season
                </span>
                <span className="font-body text-sm text-on-surface">{loc.season}</span>
              </div>
              <div className="mb-3">
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                  Courses Available
                </span>
                <div className="flex flex-wrap gap-1">
                  {loc.courses.map((c) => (
                    <span
                      key={c}
                      className="font-label text-[10px] px-2 py-0.5"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 3,
                        color: "#a3abbd",
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-16">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="glass neon-border p-6 group"
            >
              <summary className="font-headline text-lg font-bold text-on-surface cursor-pointer list-none flex justify-between items-center gap-4">
                {faq.question}
                <span
                  className="material-symbols-outlined text-xl flex-shrink-0 group-open:rotate-180 transition-transform duration-200"
                  style={{ color: "var(--fai-accent)" }}
                >
                  expand_more
                </span>
              </summary>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mt-4">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="glass neon-border p-10 text-center">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Ready to Get Certified?
        </h2>
        <p className="font-body text-on-surface-variant mb-8 max-w-lg mx-auto">
          Find a verified FAI instructor near you or at the Andaman Islands —
          India&apos;s premier freediving destination.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/directory" className="fai-btn">Find an Instructor</Link>
          <Link href="/locations/andaman" className="fai-btn-ghost">Plan an Andaman Trip</Link>
          <Link href="/learn/certification" className="fai-btn-ghost">Certification Path Guide →</Link>
          <Link href="/gear" className="fai-btn-ghost">Gear Guide →</Link>
          <a href="/plan" className="fai-btn-ghost">Season Planner →</a>
        </div>
      </section>
    </main>
  );
}
