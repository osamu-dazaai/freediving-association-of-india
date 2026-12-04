import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Freediving Training Plans & Drills — Beginner to Intermediate | FAI",
  description:
    "Structured freediving training programmes for beginner and intermediate freedivers in India. 4-week beginner plan, CO₂ tolerance training, O₂ training, dry drills, and safety rules.",
  keywords: [
    "freediving training plan India",
    "CO2 tolerance freediving",
    "freediving dry training",
    "breath hold training",
    "freediving drills beginners",
    "freediving training programme",
    "static apnea training",
  ],
  alternates: { canonical: "https://freedivingindia.org/training" },
  openGraph: {
    title: "Freediving Training Plans & Drills | FAI",
    description:
      "4-week beginner programme, CO₂ and O₂ tables, dry drills, and safety rules — everything you need to train smarter.",
    url: "https://freedivingindia.org/training",
    type: "article",
  },
};

interface Phase {
  week: string;
  goal: string;
  activities: string[];
  milestone: string;
}

interface Programme {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  intro: string;
  phases: Phase[];
}

const PROGRAMMES: Programme[] = [
  {
    id: "beginner",
    title: "4-Week Beginner Programme",
    subtitle: "Zero to 10m",
    icon: "emoji_nature",
    color: "#4ade80",
    intro:
      "Designed for freedivers who have completed or are about to complete an AIDA 1 or AIDA 2 course. This programme builds the foundation: relaxation, CO₂ adaptation, and comfort in the water — all before focusing on depth.",
    phases: [
      {
        week: "Week 1",
        goal: "Relaxation & Breathing Mechanics",
        activities: [
          "Daily 10-minute diaphragmatic breathing practice — lie flat, hand on belly",
          "Dry static apnea: 3 × relaxed holds with 2× recovery (aim 1:00–1:30)",
          "Pool session: bubble-free exhale descents to 3m in vertical",
          "Meditation or body-scan session 3×/week (10 min)",
        ],
        milestone: "Dry static hold of 2:00 with no tension in the body",
      },
      {
        week: "Week 2",
        goal: "CO₂ Tolerance Introduction",
        activities: [
          "Beginner CO₂ table: 8 × 1:30 hold / 2:00 recovery — increase hold by 10s each session",
          "Pool: constant weight no-fins (CNF) to 6m — focus on equalisation at every metre",
          "Frenzel technique dry practice: 15 min daily (pinch nose, say 'K' sound)",
          "End-of-session stretch: piriformis, hip flexors, intercostals",
        ],
        milestone: "Comfortable Frenzel equalisation to 8m",
      },
      {
        week: "Week 3",
        goal: "Depth Progression & Efficiency",
        activities: [
          "Open-water session (buddy required): FIM to 10m — focus on glide, not kick",
          "CO₂ table: 8 × 2:00 hold / 2:00 recovery — aim for no urge to breathe in first 45s",
          "Dynamic apnea pool: 3 × 25m with 3-min rest — streamline kick, no splash",
          "Yoga: forward folds and cobra pose for thoracic flexibility",
        ],
        milestone: "FIM descent to 10m with controlled equalisation",
      },
      {
        week: "Week 4",
        goal: "Consolidation & Open Water",
        activities: [
          "Weekend open-water trip: 2 × guided CWT sessions with buddy to 10–12m",
          "O₂ table: 6 × 2:30 hold / 2:00 recovery — tolerance without LMC",
          "Review equalisation: mouthfill introduction from the surface (dry practice only)",
          "Log all dives: depth, time, surface interval, how you felt",
        ],
        milestone: "CWT to 12m with calm, relaxed ascent and no squeeze",
      },
    ],
  },
  {
    id: "co2",
    title: "CO₂ Tolerance Training",
    subtitle: "Extend comfortable breath-hold time",
    icon: "air",
    color: "var(--fai-accent)",
    intro:
      "CO₂ tables train your body to tolerate rising carbon dioxide — the primary trigger for the urge to breathe. Higher CO₂ tolerance means you can remain relaxed longer before feeling the contraction reflex. Do these dry (on land) or in a pool with a buddy present. Never do breath-hold training alone in water.",
    phases: [
      {
        week: "Beginner Table",
        goal: "Constant hold, shrinking rest",
        activities: [
          "8 rounds: 1:30 hold → 2:00 rest",
          "8 rounds: 1:30 hold → 1:45 rest",
          "8 rounds: 1:30 hold → 1:30 rest",
          "Week progression: increase hold by 15s once all 8 rounds feel controlled",
        ],
        milestone: "8 × 2:00 hold / 2:00 rest without distress",
      },
      {
        week: "Intermediate Table",
        goal: "Progressive hold, fixed short rest",
        activities: [
          "Round 1: 1:30 hold / 1:30 rest",
          "Round 2: 2:00 hold / 1:30 rest",
          "Round 3: 2:30 hold / 1:30 rest",
          "Rounds 4–8: 3:00 hold / 1:30 rest",
        ],
        milestone: "5 × 3:00 hold with 1:30 rest — diaphragm contractions present but controlled",
      },
      {
        week: "Advanced Table",
        goal: "High CO₂ stress adaptation",
        activities: [
          "8 rounds: hold to first strong contraction + 20s, then 1:00 rest",
          "This is an uncomfortable table — stay calm during contractions",
          "Do not exceed 8 rounds; rest 72h before repeating",
          "Warm up with 5 min diaphragmatic breathing before starting",
        ],
        milestone: "Controlled response to contractions — calm, no panic, correct recovery",
      },
    ],
  },
  {
    id: "o2",
    title: "O₂ Training",
    subtitle: "Extend maximum breath-hold capacity",
    icon: "bubble_chart",
    color: "#c084fc",
    intro:
      "O₂ tables increase your maximum breath-hold time by training oxygen efficiency. Unlike CO₂ tables, rest periods stay constant while hold times increase. These are taxing — only do O₂ training 2× per week with at least 48h between sessions. Perform with a buddy whenever in water.",
    phases: [
      {
        week: "Foundation",
        goal: "Base-level O₂ adaptation",
        activities: [
          "6 rounds: 2:00 hold / 2:00 rest",
          "Progress when all 6 rounds feel manageable (typically 2–3 weeks)",
          "Breathe slowly during rest — no deep gasping",
          "Track your baseline max hold each week (dry, on land)",
        ],
        milestone: "6 × 2:00 with controlled recovery and no lightheadedness",
      },
      {
        week: "Progressive Load",
        goal: "Systematic hold increase",
        activities: [
          "Week 1: 6 × 2:30 hold / 2:00 rest",
          "Week 2: 6 × 3:00 hold / 2:00 rest",
          "Week 3: 6 × 3:30 hold / 2:00 rest",
          "Increase by 30s only when current hold feels non-maximal",
        ],
        milestone: "6 × 3:30 hold / 2:00 rest — dry max hold should improve by 1–2 minutes",
      },
      {
        week: "Peak Week",
        goal: "Race-day simulation",
        activities: [
          "Session 1: 3 × max hold / 5:00 rest (log each hold time)",
          "Session 2: 6 × 3:30 hold / 2:00 rest",
          "Session 3: Rest — gentle yoga or breathwork only",
          "Log HRV or morning resting HR to monitor recovery",
        ],
        milestone: "Dry max hold exceeds training-table hold by 30–60s",
      },
    ],
  },
];

const DRY_DRILLS = [
  {
    name: "Diaphragmatic Breathing",
    duration: "10 min daily",
    icon: "self_improvement",
    description:
      "Lie flat, one hand on belly, one on chest. Breathe so only the belly hand moves. Inhale for 4 counts, exhale for 6. Builds breathing efficiency and parasympathetic activation.",
  },
  {
    name: "Intercostal Stretches",
    duration: "5 min daily",
    icon: "accessibility_new",
    description:
      "Seated or standing, raise one arm overhead and lean away from it. Hold 30s each side. Frees the intercostal muscles that restrict full lung volume — directly increases TLC (total lung capacity).",
  },
  {
    name: "Frenzel Technique Practice",
    duration: "15 min, 3×/week",
    icon: "record_voice_over",
    description:
      "Pinch nose. Make a 'K' or 'T' sound with your tongue pressing backward against the soft palate. You should feel air moving into the ears without using your diaphragm. Practice until automatic.",
  },
  {
    name: "Dry Static Apnea",
    duration: "Per CO₂ table above",
    icon: "timer",
    description:
      "Perform CO₂ or O₂ tables on land (sitting or lying down). Safe for solo practice on land — never in water alone. Builds tolerance without needing pool access.",
  },
  {
    name: "Yoga: Forward Folds",
    duration: "10 min, 3×/week",
    icon: "sports_gymnastics",
    description:
      "Seated forward fold (paschimottanasana) and wide-leg forward fold release the hamstrings and lower back — tight posterior chain restricts streamline position and increases drag underwater.",
  },
  {
    name: "Cobra & Backbend",
    duration: "5 min daily",
    icon: "swap_vert",
    description:
      "Cobra pose and sphinx gently open the thoracic spine and anterior chest. Combined with intercostal stretching, this can improve your total lung volume pack by 10–15% over months of consistent practice.",
  },
];

const SAFETY_CHECKLIST = [
  "Never train alone in water — always have a trained buddy watching from the surface",
  "No hyperventilation before any breath-hold — 3 slow relaxed breaths maximum",
  "Minimum surface interval: at least twice the duration of your dive",
  "Stop the session if you feel tingling in hands or face (hypocapnia sign)",
  "LMC (loss of motor control) during a session → stop, rest, debrief with buddy",
  "Never push through headache, dizziness, or chest squeeze",
  "Inform your buddy of your target depth and time before each dive",
  "Never train with breath-hold to failure alone, even dry on land",
  "Wait at least 3 hours after eating before breath-hold training in water",
  "Stop all CO₂ tables if experiencing extreme diaphragm spasms or distress",
];

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "Freediving Training Plan — 4-Week Beginner Programme",
  description:
    "A structured 4-week training programme to take a new freediver from first breath-hold to comfortable 10m dives.",
  step: PROGRAMMES[0].phases.map((p) => ({
    "@type": "HowToStep",
    name: p.week,
    text: p.goal + ": " + p.activities.join(". "),
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How often should I train for freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "3–4 sessions per week is ideal for progression. Each week should include 1–2 dry CO₂ or O₂ table sessions, 1 pool or open-water dive session, and 2–3 daily dry drill sessions (breathing, stretching, Frenzel practice). More is not always better — rest is when adaptation happens.",
      },
    },
    {
      "@type": "Question",
      name: "Can I do breath-hold training alone at home?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Dry static apnea (on land, not in water) is safe to practice solo. CO₂ and O₂ tables on land carry minimal risk. Never do any breath-hold training in water, bath, or pool without a trained buddy watching you at the surface.",
      },
    },
    {
      "@type": "Question",
      name: "What is LMC and how do I respond to it?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "LMC (Loss of Motor Control) is a sign of hypoxia — the diver's muscles begin to twitch or shake as they surface. It is a pre-blackout warning. If your buddy shows signs of LMC: pull them to the surface immediately, support their airway, give the rescue breathing signal, call for help. LMC during training means the session ends — no more dives that day.",
      },
    },
  ],
};

export default function TrainingPage() {
  return (
    <>
      <JsonLd data={howToSchema} />
      <JsonLd data={faqSchema} />
      <ScrollReveal />
      <main className="min-h-screen pt-28 pb-24" style={{ background: "#060e1b" }}>
        {/* Hero */}
        <section className="max-w-4xl mx-auto px-6 mb-20 text-center reveal">
          <p className="font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
            Training
          </p>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            Freediving Training Plans
            <span style={{ color: "var(--fai-accent)" }}> & Drills</span>
          </h1>
          <p className="font-body text-xl max-w-2xl mx-auto leading-relaxed text-on-surface-variant">
            Structured programmes for beginner and intermediate freedivers. Follow these plans to
            build CO₂ tolerance, increase your breath-hold, and dive deeper — safely.
          </p>
          {/* Quick nav */}
          <div className="flex flex-wrap gap-3 justify-center mt-8">
            {[
              { href: "#beginner", label: "4-Week Plan" },
              { href: "#co2", label: "CO₂ Tables" },
              { href: "#o2", label: "O₂ Tables" },
              { href: "#drills", label: "Dry Drills" },
              { href: "#safety", label: "Safety Rules" },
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

        {/* Safety banner */}
        <div className="max-w-4xl mx-auto px-6 mb-16">
          <div
            className="flex gap-4 p-5"
            style={{
              background: "rgba(255,113,108,0.07)",
              border: "1px solid rgba(255,113,108,0.3)",
              borderRadius: 10,
            }}
          >
            <span className="material-symbols-outlined text-2xl shrink-0 mt-0.5" style={{ color: "#ff716c" }}>
              warning
            </span>
            <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
              <span className="font-bold text-white">Never train in water alone.</span> All breath-hold
              training in a pool or open water requires a trained buddy watching from the surface. Dry
              static apnea on land is the only solo breath-hold practice that is safe.
            </p>
          </div>
        </div>

        {/* Programmes */}
        {PROGRAMMES.map((prog) => (
          <section key={prog.id} id={prog.id} className="max-w-5xl mx-auto px-6 mb-24 reveal">
            <div className="flex items-center gap-3 mb-3">
              <span className="material-symbols-outlined text-3xl" style={{ color: prog.color }}>
                {prog.icon}
              </span>
              <div>
                <h2 className="font-headline text-2xl md:text-3xl font-bold text-white">{prog.title}</h2>
                <span className="font-label text-xs uppercase tracking-wider" style={{ color: prog.color }}>
                  {prog.subtitle}
                </span>
              </div>
            </div>
            <p className="font-body leading-relaxed mb-10" style={{ color: "#a3abbd", maxWidth: "65ch" }}>
              {prog.intro}
            </p>

            <div className="space-y-6">
              {prog.phases.map((phase) => (
                <div
                  key={phase.week}
                  className="glass p-6"
                  style={{ borderRadius: 12, border: `1px solid ${withAlpha(prog.color, "20")}` }}
                >
                  <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                    <div>
                      <span
                        className="font-label text-xs uppercase tracking-widest px-2 py-0.5 inline-block mb-2"
                        style={{
                          background: `${withAlpha(prog.color, "15")}`,
                          border: `1px solid ${withAlpha(prog.color, "30")}`,
                          borderRadius: 4,
                          color: prog.color,
                        }}
                      >
                        {phase.week}
                      </span>
                      <h3 className="font-headline text-lg font-bold text-white">{phase.goal}</h3>
                    </div>
                  </div>
                  <ul className="space-y-2 mb-5">
                    {phase.activities.map((act) => (
                      <li key={act} className="flex gap-2 font-body text-sm" style={{ color: "#a3abbd" }}>
                        <span style={{ color: prog.color, flexShrink: 0 }}>›</span>
                        {act}
                      </li>
                    ))}
                  </ul>
                  <div
                    className="flex gap-2 items-center p-3"
                    style={{
                      background: `${withAlpha(prog.color, "08")}`,
                      borderLeft: `3px solid ${prog.color}`,
                      borderRadius: "0 6px 6px 0",
                    }}
                  >
                    <span className="material-symbols-outlined text-base shrink-0" style={{ color: prog.color }}>
                      flag
                    </span>
                    <p className="font-body text-xs" style={{ color: "#a3abbd" }}>
                      <span className="font-semibold text-white">Milestone: </span>
                      {phase.milestone}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Dry Drills */}
        <section id="drills" className="max-w-5xl mx-auto px-6 mb-24 reveal">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">Dry Training Drills</h2>
          <p className="font-body mb-10" style={{ color: "#a3abbd", maxWidth: "60ch" }}>
            Land-based training you can do anywhere. These drills build the physical foundation — lung
            capacity, thoracic flexibility, and equalisation mechanics — that pool time cannot replace.
          </p>
          <div className="grid md:grid-cols-2 gap-5">
            {DRY_DRILLS.map((drill) => (
              <div
                key={drill.name}
                className="glass p-6"
                style={{ borderRadius: 12, border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-2xl" style={{ color: "var(--fai-accent)" }}>
                    {drill.icon}
                  </span>
                  <div>
                    <h3 className="font-headline font-bold text-white">{drill.name}</h3>
                    <span className="font-label text-xs" style={{ color: "var(--fai-accent)" }}>
                      {drill.duration}
                    </span>
                  </div>
                </div>
                <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                  {drill.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Checklist */}
        <section id="safety" className="max-w-4xl mx-auto px-6 mb-24">
          <h2 className="font-headline text-3xl font-bold text-white mb-3">
            Training Safety Checklist
          </h2>
          <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
            Follow these rules at every session — no exceptions.
          </p>
          <div
            className="glass p-8"
            style={{ borderRadius: 12, border: "1px solid rgba(255,113,108,0.15)" }}
          >
            <ul className="space-y-4">
              {SAFETY_CHECKLIST.map((rule, i) => (
                <li key={i} className="flex gap-3 items-start">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                    style={{ background: "rgba(255,113,108,0.15)", color: "#ff716c" }}
                  >
                    {i + 1}
                  </span>
                  <p className="font-body text-sm leading-relaxed" style={{ color: "#a3abbd" }}>
                    {rule}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-6 text-center">
          <div className="glass neon-border p-10" style={{ borderRadius: 12 }}>
            <h2 className="font-headline text-2xl font-bold text-white mb-4">
              Track Your Progress
            </h2>
            <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
              Use our breathing table generator to time your sessions, log your personal bests,
              and connect with the FAI community.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/tools/breathing-tables" className="fai-btn">
                Open Breathing Table Generator
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Rules →
              </Link>
              <Link href="/learn/equalisation" className="fai-btn-ghost">
                Equalisation Guide →
              </Link>
              <Link href="/learn/mental-training" className="fai-btn-ghost">
                Mental Training →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
