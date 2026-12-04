import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import FaqAccordion from "./FaqAccordion";

export const metadata: Metadata = {
  title: "Freediving FAQ India — All Your Questions Answered | FAI",
  description:
    "Answers to 40+ frequently asked questions about freediving in India: how to start, which courses to take, safety rules, gear, best locations, and training tips.",
  keywords: [
    "freediving FAQ India",
    "freediving questions India",
    "how to start freediving India",
    "freediving course FAQ",
    "freediving safety questions",
    "freediving gear India FAQ",
    "freediving beginner questions India",
  ],
  alternates: { canonical: "https://freedivingindia.org/faq" },
  openGraph: {
    title: "Freediving FAQ India — All Your Questions Answered | FAI",
    description:
      "Answers to 40+ frequently asked questions about freediving in India: courses, safety, gear, locations, and training.",
    url: "https://freedivingindia.org/faq",
    type: "article",
  },
};

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  label: string;
  icon: string;
  questions: FaqItem[];
}

const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "getting-started",
    label: "Getting Started",
    icon: "water",
    questions: [
      {
        question: "What is freediving?",
        answer:
          "Freediving is the practice of diving underwater on a single breath — without scuba equipment. You descend on one breath and return to the surface before breathing again. People freedive for photography, spearfishing, meditation, competition, yoga, and the unique feeling of silent, unencumbered movement underwater.",
      },
      {
        question: "Do I need to be a strong swimmer to start freediving?",
        answer:
          "You need to be comfortable in open water and able to swim 200 metres continuously without stopping, plus tread water for 10 minutes. You don't need to be a competitive swimmer — relaxation is far more important than raw swimming fitness. Most people who are comfortable in the ocean can start a beginner freediving course.",
      },
      {
        question: "What is the minimum age for freediving?",
        answer:
          "Most freediving courses require participants to be at least 18 years old, though some agencies allow 16-year-olds with written parental consent. Children as young as 12 can take junior-specific introduction courses under appropriate supervision. Always check with your chosen school before booking.",
      },
      {
        question: "Is freediving dangerous?",
        answer:
          "Freediving is safe when practised with proper training, a qualified buddy, and correct technique. The number-one rule is: never freedive alone. Trained freedivers follow strict protocols — buddy systems, surface supervision, safe depth progression — that make the sport safer than many casual water activities. Untrained solo breath-hold swimming is where accidents happen.",
      },
      {
        question: "What is the difference between freediving and snorkelling?",
        answer:
          "Snorkelling is surface-based — you breathe through a tube and observe underwater life from above. Freediving involves actively descending underwater on a breath-hold to explore depth. Freediving requires specific training (equalization, breath-hold techniques, safety protocols) and should not be confused with recreational snorkelling.",
      },
      {
        question: "Can people with medical conditions freedive?",
        answer:
          "Many medical conditions are contraindicated for freediving — including asthma, cardiac conditions, epilepsy, and perforated eardrums. Before enrolling in any course, complete a medical questionnaire and consult a doctor familiar with dive medicine. Reputable schools will not let you enter the water without medical clearance if you have relevant conditions.",
      },
      {
        question: "How fit do I need to be to start freediving?",
        answer:
          "General good health is more important than athletic fitness. You should be able to hold your breath for at least 30–45 seconds before a course (you'll extend this quickly). Yoga practitioners, swimmers, and surfers often take to freediving quickly. Extreme obesity or severe cardiovascular conditions are genuine barriers; average fitness is not.",
      },
    ],
  },
  {
    id: "courses",
    label: "Courses & Certification",
    icon: "school",
    questions: [
      {
        question: "Which freediving certification should I get in India?",
        answer:
          "AIDA, Molchanovs, SSI and PADI all teach freediving in India, and all four are globally recognised. Their entry-level courses cover much the same ground, so the instructor matters more than the agency. If you want to compete at AIDA events, you will need an AIDA certification.",
      },
      {
        question: "What is AIDA 1★ vs AIDA 2★?",
        answer:
          "AIDA 1★ is a one-day pool course covering theory, basic breath-hold, and static apnea. It's a foundation cert — you learn the science but do not dive in open water. AIDA 2★ is the first open water certification: 2–3 days, depth dives to 20m, rescue techniques, and duck diving. Most dive trips require at least AIDA 2★ (or equivalent).",
      },
      {
        question: "How much does a freediving course cost in India?",
        answer:
          "AIDA 1★: ₹5,000–₹8,000. AIDA 2★: ₹12,000–₹18,000. Combined AIDA 1★ + 2★: ₹15,000–₹22,000. AIDA 3★: ₹18,000–₹28,000. Prices vary by location — the Andaman Islands are slightly more expensive than Goa or Pondicherry. Most courses include equipment rental; certification fees (~₹3,000–₹5,000) are sometimes charged separately.",
      },
      {
        question: "How long does it take to get freediving certified?",
        answer:
          "AIDA 1★ takes one day. AIDA 2★ takes 2–3 days (including pool and open water sessions). AIDA 3★ typically takes 3–5 days and requires prior AIDA 2★ certification plus a minimum of 6 months of diving experience. Most people complete their first two levels in a single 3-day course package.",
      },
      {
        question: "Where can I learn freediving in India?",
        answer:
          "Certified instructors teach in several parts of India: the Andaman Islands, Pondicherry, Goa, Netrani, Lakshadweep, and Bhogwe on the Konkan coast, where the Divers of Vingoria run freediving training and guided dives. Many cities also have pool sessions. See our directory at /directory for verified instructors near you.",
      },
      {
        question: "Is my freediving certification valid internationally?",
        answer:
          "Yes. AIDA, Molchanovs, SSI, and PADI freediving certifications are globally recognised. You can join guided freediving trips anywhere in the world with an Indian cert card. Most dive operators worldwide accept AIDA 2★ as the minimum entry-level cert for guided dives.",
      },
      {
        question: "Can I learn freediving without getting certified?",
        answer:
          "You can attend supervised introductory sessions ('Discover Freediving' or 'Try Freediving' programmes) without a cert card. However, for independent diving, buddy dives on your own, or joining most dive trips, a recognised certification is required. Certification also gives you structured safety training that protects you and your buddy.",
      },
    ],
  },
  {
    id: "safety",
    label: "Safety",
    icon: "health_and_safety",
    questions: [
      {
        question: "What is the number-one rule in freediving?",
        answer:
          "Never freedive alone. Even highly experienced freedivers always dive with a trained buddy who stays at the surface to monitor and, if necessary, rescue. Most freediving fatalities involve solo diving. This rule is non-negotiable, regardless of your experience level.",
      },
      {
        question: "What is a shallow water blackout?",
        answer:
          "Shallow water blackout (SWB) is an unconsciousness event that occurs on ascent, typically in the last 10–15 metres, as blood-oxygen drops critically after expanding lungs can no longer sustain oxygen delivery to the brain. It happens suddenly, with no warning sensation. An alert buddy can prevent it from becoming fatal by rescuing the diver immediately.",
      },
      {
        question: "What is an LMC vs a blackout?",
        answer:
          "LMC (Loss of Motor Control) is a pre-blackout state where the diver is still conscious but shows involuntary muscle spasms or loss of control — a warning sign requiring immediate intervention. A Blackout (BO) is full loss of consciousness. Both require the same response: get the diver's face out of the water immediately, establish an airway, and apply rescue breathing if needed.",
      },
      {
        question: "How deep can a beginner freediver go?",
        answer:
          "AIDA 2★ certifies you to 20m. Depth should be progressed gradually — 5m, then 10m, then 15m, 20m, over multiple sessions. Never attempt depth beyond your training. Uncontrolled depth progression risks lung squeeze, equalisation injuries, and blackout. Depth records are meaningless if achieved unsafely.",
      },
      {
        question: "How long after eating should I wait before freediving?",
        answer:
          "Wait at least 2.5–3 hours after a full meal before depth diving. A heavy stomach restricts diaphragm movement, impairs equalization, and increases the risk of nausea underwater. A light snack (banana, coconut water) 60–90 minutes before is fine. See our full nutrition guide at /learn/nutrition.",
      },
      {
        question: "Can I freedive with a cold or congestion?",
        answer:
          "No. Never freedive with any congestion, cold, sinus infection, or ear infection. Blocked airways make equalisation impossible — forcing the issue causes barotrauma (ear or sinus squeeze), which can cause permanent hearing damage. If your ears don't clear easily on the surface, do not dive that day.",
      },
      {
        question: "What should I do if my buddy blacks out?",
        answer:
          "Immediately bring the diver's face out of the water, support their head above the surface, call for help, open the airway, and check for breathing. Tap and shout to stimulate recovery. If no spontaneous breathing within 30 seconds, begin rescue breathing. Call emergency services. See our full rescue guide at /learn/rescue.",
      },
    ],
  },
  {
    id: "gear",
    label: "Gear",
    icon: "scuba_diving",
    questions: [
      {
        question: "What gear do I need to start freediving?",
        answer:
          "For a course, the school provides everything. Once you progress: a low-volume freediving mask (~₹3,500–₹12,000), long freediving fins (fibreglass or carbon, ₹8,000–₹40,000), a wetsuit (2–3mm for Indian tropical waters, ₹4,000–₹15,000), a weight belt (₹1,500–₹3,000), and a safety lanyard for depth training. Start with the mask and fins — they make the biggest difference.",
      },
      {
        question: "What is a low-volume freediving mask and why does it matter?",
        answer:
          "A low-volume mask sits close to your face, enclosing less air space. The advantage: you use less air equalising the mask at depth, which preserves your breath-hold capacity and reduces sinus strain. Regular scuba masks have large air volumes that waste precious breath on equalisation. If you buy only one piece of gear, make it a proper freediving mask.",
      },
      {
        question: "What are the best freediving fins for beginners in India?",
        answer:
          "For beginners, quality fibreglass blade fins (e.g., Cressi Gara Modular, Mares Razor Pro, Leaderfins fibreglass) in the ₹8,000–₹18,000 range offer the best value. Carbon blades (₹20,000–₹50,000+) provide better efficiency but are fragile and unnecessary for entry-level diving. See our full fins guide at /gear.",
      },
      {
        question: "Do I need a wetsuit in India?",
        answer:
          "In most Indian waters (Andamans, Goa, Pondicherry), a 2–3mm suit is comfortable. The Andamans stay at 27–30°C year-round. Netrani and deeper Karnataka waters can drop to 22–24°C — a 3–5mm suit is advisable. Even in warm water, a thin suit protects against jellyfish, coral, and UV exposure.",
      },
      {
        question: "Can I buy freediving gear in India?",
        answer:
          "Availability is improving. Major cities have a few dive shops (Mumbai, Bangalore, Chennai, Delhi). Online options through international brands' Indian distributors or sites like Scubamodo, Dive India, or SeaQuest are more reliable. Budget 4–6 weeks for import delivery on speciality items. Customs duty adds 18–30% on imports.",
      },
      {
        question: "Do I need a dive computer for freediving?",
        answer:
          "A freediving-specific dive computer (e.g., Suunto D4F, Garmin Descent, Mares Smart Apnea) is highly recommended for any diver going beyond 10m regularly. It tracks depth, bottom time, surface interval, and warns of unsafe ascent rates. Scuba dive computers are unsuitable for freediving — they're designed for continuous breathing. Entry-level freediving computers start at around ₹15,000.",
      },
    ],
  },
  {
    id: "locations",
    label: "Locations",
    icon: "location_on",
    questions: [
      {
        question: "Where can I freedive in India?",
        answer:
          "India has freediving on both coasts and its islands, and each place is different. The Andaman Islands have warm water and 20m+ visibility in season; Lakshadweep's lagoons are very clear but access is restricted; Netrani off Karnataka has steep walls and seasonal whale sharks; Bhogwe on the Konkan coast is home to the Divers of Vingoria; and Pondicherry and Goa are easy to reach from nearby cities. The right choice depends on your level, the season and where you live.",
      },
      {
        question: "Is it possible to freedive in Goa?",
        answer:
          "Goa's visibility is generally poor due to seasonal monsoon silt and boat traffic. For clearer water, many divers head to Bhogwe (Sindhudurg District), a few hours' drive south, where the Divers of Vingoria run freediving training and guided dives among the Konkan coast's rock formations.",
      },
      {
        question: "Can I freedive in Lakshadweep?",
        answer:
          "Yes — Lakshadweep has some of India's clearest water (40m+ visibility) and pristine coral atolls. However, access is restricted and requires an entry permit for Indian nationals and a special permit for foreigners. Agatti and Bangaram are the main accessible islands with freediving opportunities. Plan 3–4 months in advance for permits.",
      },
      {
        question: "What is Netrani Island for freediving?",
        answer:
          "Netrani (also called Pigeon Island) off Karnataka's coast near Murudeshwar is known for deep drop-offs, large schools of fish, and the occasional whale shark sighting. It's a day-trip destination — no overnight stays. Water can be cold (22–24°C at depth) and currents can be strong, making it more suitable for intermediate to advanced divers.",
      },
      {
        question: "When is the best time to freedive in India?",
        answer:
          "Andamans: October–May (peak November–April; avoid June–September monsoon). Lakshadweep: October–April. Goa/Konkan/Netrani: October–May. Pondicherry: November–April. The Indian monsoon dramatically reduces visibility and creates unsafe conditions across the west coast and Andamans. The Andamans receive the northeast monsoon in November–December — conditions remain diveable but less ideal.",
      },
    ],
  },
  {
    id: "training",
    label: "Training",
    icon: "fitness_center",
    questions: [
      {
        question: "How can I improve my breath-hold time?",
        answer:
          "Consistent CO₂ and O₂ table training is the most effective method. CO₂ tables train your tolerance to the urge to breathe (by repeatedly approaching your limit with short rest). O₂ tables extend your absolute breath-hold ceiling. Combine this with daily diaphragmatic breathing exercises, yoga pranayama, and cardiovascular fitness. See our /tools/breathing-tables and /training pages for structured plans.",
      },
      {
        question: "Can I train for freediving without access to water?",
        answer:
          "Yes — dry training is a major component of freediving. Diaphragmatic breathing practice, CO₂ tables (static apnea in a controlled dry environment), yoga (Yin, pranayama), and physical conditioning can all be done on land. Many top freedivers do daily dry static sessions. Pool access helps but is not always required for off-season training.",
      },
      {
        question: "How often should I freedive to improve?",
        answer:
          "2–3 water sessions per week is optimal for structured improvement. Daily dry training (breath-hold practice, yoga) accelerates gains. Quality matters more than quantity — an unfocused 90-minute pool session is less valuable than a structured 60-minute session with defined goals. Rest days are essential: over-training without recovery leads to plateaus.",
      },
      {
        question: "What is a CO₂ table vs an O₂ table?",
        answer:
          "CO₂ tables: constant breath-hold duration with progressively shrinking rest periods — trains your brain to tolerate rising CO₂ and delay the urge to breathe. O₂ tables: constant rest with progressively increasing breath-hold durations — trains actual oxygen utilisation and pushes your static apnea ceiling. Both are tools, not daily limits — use with a buddy or in a supervised pool setting. Use our table generator at /tools/breathing-tables.",
      },
      {
        question: "How important is relaxation in freediving?",
        answer:
          "Relaxation is arguably the most important skill in freediving. A calm diver uses far less oxygen and experiences a stronger mammalian dive reflex (heart rate drop). Tension burns O₂ rapidly. Top freedivers spend 80% of their pre-dive preparation on mental relaxation — breathing routines, visualisation, and body scans. Physical fitness helps, but anxiety kills breath-hold time faster than poor fitness.",
      },
      {
        question: "Is yoga useful for freediving?",
        answer:
          "Very much so. Yoga builds diaphragmatic strength, rib cage flexibility (intercostal stretching), mental focus, and breath control. Yin yoga improves the passive flexibility needed for lung packing. Pranayama (especially Sama Vritti and Nadi Shodhana) directly trains breathing patterns. Many professional freedivers practise yoga daily as a core part of their training.",
      },
      {
        question: "What is a personal best (PB) in freediving?",
        answer:
          "A personal best is your best documented performance in a specific discipline — deepest depth in CWT (constant weight), longest static breath-hold (STA), longest dynamic swim (DYN), etc. PBs are tracked per discipline because each discipline requires different physiological strengths. FAI members can log and track their PBs in the community section after logging in.",
      },
    ],
  },
];

const allFaqs = FAQ_CATEGORIES.flatMap((c) => c.questions);

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: allFaqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer,
    },
  })),
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={jsonLd} />

      <main className="min-h-screen" style={{ background: "#060e1b" }}>
        {/* Hero */}
        <section className="relative pt-36 pb-16 px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <p
              className="font-label text-xs tracking-[0.15em] uppercase mb-4"
              style={{ color: "var(--fai-accent)" }}
            >
              Knowledge Base
            </p>
            <h1
              className="font-headline font-bold tracking-tight leading-none mb-6"
              style={{ fontSize: "clamp(2.5rem,7vw,5rem)", color: "#e8edf5" }}
            >
              Freediving FAQ
            </h1>
            <p
              className="text-xl font-body leading-relaxed"
              style={{ color: "#a3abbd" }}
            >
              Answers to every common question about freediving in India — from
              first steps to advanced training, safety, gear, and the best
              locations.
            </p>
          </div>
        </section>

        {/* Category Nav */}
        <section className="px-4 pb-6 max-w-5xl mx-auto">
          <div className="flex flex-wrap gap-2 justify-center">
            {FAQ_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-xs uppercase tracking-widest transition-all"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.07)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                  color: "#a3abbd",
                }}
              >
                <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>
                  {cat.icon}
                </span>
                {cat.label}
              </a>
            ))}
          </div>
        </section>

        {/* FAQ sections */}
        <section className="px-4 pb-24 max-w-3xl mx-auto space-y-16">
          {FAQ_CATEGORIES.map((cat) => (
            <div key={cat.id} id={cat.id}>
              <div className="flex items-center gap-3 mb-6">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ color: "var(--fai-accent)" }}
                >
                  {cat.icon}
                </span>
                <h2
                  className="font-headline font-bold text-2xl"
                  style={{ color: "#e8edf5" }}
                >
                  {cat.label}
                </h2>
              </div>
              <FaqAccordion questions={cat.questions} />
            </div>
          ))}
        </section>

        {/* CTA */}
        <section className="px-4 pb-24 max-w-4xl mx-auto">
          <div
            className="glass neon-border rounded-2xl p-10 text-center"
            style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.25)" }}
          >
            <h2
              className="font-headline font-bold text-2xl mb-3"
              style={{ color: "#e8edf5" }}
            >
              Ready to dive deeper?
            </h2>
            <p className="font-body mb-8" style={{ color: "#a3abbd" }}>
              Find a certified instructor, read our detailed guides, or join the FAI community.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/directory" className="fai-btn">
                Find an Instructor
              </Link>
              <Link href="/learn" className="fai-btn-ghost">
                Start Learning
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Guide
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
