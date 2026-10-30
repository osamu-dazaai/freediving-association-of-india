import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "How to Start Freediving in India",
  description:
    "Complete beginner's guide to freediving in India — what it is, what courses to take, where to learn, what gear you need, and how to stay safe. Start your journey with FAI.",
  keywords: [
    "how to start freediving India",
    "freediving courses India",
    "freediving for beginners India",
    "learn freediving India",
    "freediving certification India",
    "Molchanovs freediving course India",
    "freediving Andaman beginners",
  ],
  alternates: { canonical: "https://www.freedivingassociation.org/learn" },
  openGraph: {
    title: "How to Start Freediving in India | FAI",
    description:
      "Everything you need to know to begin your freediving journey in India — courses, gear, locations, and safety.",
    url: "https://www.freedivingassociation.org/learn",
    type: "article",
  },
};

const steps = [
  {
    number: "01",
    title: "Understand What Freediving Is",
    body: "Freediving is the practice of diving underwater on a single breath, without scuba equipment. Unlike scuba diving, where you breathe continuously from a tank, a freediver descends on one breath and returns to the surface before breathing again. The sport combines breath-hold technique, relaxation, equalization, and an understanding of how pressure affects the body. People freedive for many reasons — photography, spearfishing, yoga-in-water, competition, or simply for the meditative silence of the underwater world.",
  },
  {
    number: "02",
    title: "Know the Prerequisites",
    body: "You do not need to be an elite swimmer to start freediving, but you must be comfortable in water. Most certification agencies require that you can swim 200 metres continuously without stopping, and tread water for 10 minutes. You should be in reasonable physical health, free from conditions like asthma, severe ear problems, or cardiac conditions. If in doubt, consult a doctor before enrolling. You also must be at least 18 years old for most Molchanovs courses (16 with parental consent in some cases).",
  },
  {
    number: "03",
    title: "Choose a Certification Course",
    body: "In India, the main certification bodies are Molchanovs, AIDA International, SSI, and PADI. All are globally recognised. Molchanovs Wave 1 is a one-day pool course — theory, breathing techniques, basic static apnea, and dynamic swimming. Molchanovs Wave 2 is a 2–3 day course covering open water depth dives to 20m. Most beginners in India start with Wave 1 or Wave 2 in a single package. Expect to pay ₹8,000–₹16,000 for a pool (lap) course, or ₹25,000–₹35,000 for an open water Wave course, depending on the school and location.",
  },
  {
    number: "04",
    title: "Pick the Right Location",
    body: "The Andaman Islands — particularly Havelock (Swaraj Dweep) — are the top destination for learning to freedive in India. Visibility regularly exceeds 20 metres, water temperature stays between 27–30°C, and the marine life is extraordinary. Bhogwe on the Konkan coast, Lakshadweep, and Karnataka's Netrani Island are also popular. For pool training, most major Indian cities have freediving workshops run by certified instructors.",
  },
  {
    number: "05",
    title: "Get the Right Gear",
    body: "You do not need to buy gear before your first course — most schools provide everything. Once you progress, the core gear is: a low-volume mask (fits close to the face for easier equalization), long freediving fins (carbon or fibreglass blades for efficiency), a wetsuit (2–3mm in the Andamans, 5mm for cooler conditions), a weight belt (to achieve neutral buoyancy), and a safety lanyard for depth training. A quality freediving mask and fins make a significant difference — budget ₹5,000–₹30,000 depending on quality.",
  },
  {
    number: "06",
    title: "Learn to Equalise",
    body: "Equalization is the single biggest technical challenge for beginners. As you descend, the pressure increases and your ears and sinuses feel the squeeze. You must equalise — adding air into the ear cavity to balance the pressure — to avoid pain and injury. The Frenzel technique (using your tongue and throat, not your diaphragm) is what most intermediate and advanced freedivers use. Your instructor will teach you the basics; consistent daily practice pays off quickly.",
  },
  {
    number: "07",
    title: "Practise Breathwork Daily",
    body: "You do not need to be in a pool to improve your freediving. Daily breathwork on land builds the relaxation, CO₂ tolerance, and lung capacity that translate directly to longer, deeper dives. Diaphragmatic breathing, yoga pranayama, and structured CO₂ tolerance tables (dry static apnea holds with controlled recovery periods) are all effective. Even 10 minutes a day makes a measurable difference within weeks.",
  },
  {
    number: "08",
    title: "Never Dive Without a Buddy",
    body: "From your very first pool session, establish the habit of always diving with a trained buddy watching. Shallow-water blackout — a sudden, silent loss of consciousness — can happen to any freediver at any level. An alert buddy on the surface is the only reliable safety net. FAI and all major agencies make the buddy rule non-negotiable. It is also the law of the ocean — your buddy's life may depend on you one day.",
  },
];

const faqs = [
  {
    q: "How long does it take to learn freediving?",
    a: "A basic certification (Molchanovs Wave 1) takes one day. Molchanovs Wave 2, which qualifies you for open water depth dives, takes 2–3 days. Most people are comfortable diving to 15–20m within their first weekend of open water training. Reaching deeper depths (30m+) takes months of consistent practice.",
  },
  {
    q: "Is freediving dangerous?",
    a: "Freediving is safe when practised with a trained buddy, proper technique, and respect for your limits. The primary risk — shallow-water blackout — is almost entirely preventable by following the buddy rule and avoiding hyperventilation. Certified instruction is strongly recommended for anyone who wants to dive below the surface.",
  },
  {
    q: "Do I need to be a good swimmer?",
    a: "You need to be a comfortable swimmer — able to swim 200m without stopping and tread water for 10 minutes. You do not need to be fast. Many excellent freedivers are average swimmers on the surface.",
  },
  {
    q: "Can I train if I have ear problems?",
    a: "Active ear infections, perforated eardrums, or recent ear surgery are contraindications for freediving. Once fully healed and cleared by a doctor, most people with previous ear issues can learn to freedive safely with proper Frenzel equalization technique.",
  },
  {
    q: "What is the best time of year to freedive in India?",
    a: "October to May is the best season for the Andaman Islands — calm seas, excellent visibility, and warm water. June to September brings the southwest monsoon, which can make open water diving difficult. Lakshadweep is best from October to April. Bhogwe and the Konkan coast are good October–March.",
  },
  {
    q: "Is there a minimum age for freediving courses?",
    a: "Most agencies set the minimum age at 18 for full certification, though some allow 16–17 year olds with written parental consent. Supervised pool sessions and snorkelling activities are available for younger participants.",
  },
  {
    q: "How much does a freediving course cost in India?",
    a: "A Molchanovs Wave 1 pool (lap) course typically costs ₹8,000–₹16,000. A Molchanovs Wave 2 open water course costs ₹25,000–₹35,000 depending on location — Andaman courses are at the higher end due to travel costs. Most schools include equipment rental and certification fees in the price.",
  },
  {
    q: "What equipment do I need to start?",
    a: "For your first course, bring nothing — schools provide all equipment. When you're ready to buy your own gear, the essentials are a low-volume freediving mask (₹2,000–₹8,000), long-blade freediving fins (₹5,000–₹40,000), a wetsuit suited to local water temperature (₹4,000–₹15,000), and a weight belt. Buy fins last — after a few dives you'll know your preference for carbon vs fibreglass.",
  },
  {
    q: "Is freediving the same as scuba diving?",
    a: "No — they are fundamentally different sports. Scuba divers breathe continuously from a tank and can stay underwater for 40–60 minutes. Freedivers hold a single breath and typically spend 1–3 minutes underwater per dive. Freediving requires no heavy equipment, produces no bubbles, and allows far closer interaction with marine life. Many scuba divers take up freediving for these reasons.",
  },
  {
    q: "Can I freedive if I cannot equalise?",
    a: "You cannot safely freedive below 3–4 metres without equalising. However, equalization is a learnable skill — most beginners master basic Valsalva equalization (pinching the nose and blowing gently) on their first day. The more advanced Frenzel technique takes weeks to months to master. If you consistently cannot equalise, consult an ENT doctor to rule out anatomical issues.",
  },
  {
    q: "What is the difference between AIDA, Molchanovs, SSI, and PADI freediving?",
    a: "All four are internationally recognised freediving certification agencies. Molchanovs (founded by world record holder Natalia Molchanovs and continued by her son Alexey Molchanovs) is widely regarded as the gold standard for technique and education. AIDA International is the oldest body and runs the World Freediving Championships. SSI and PADI freediving courses are popular because many dive shops already teach these agencies. FAI recommends Molchanovs for the depth and quality of its curriculum.",
  },
  {
    q: "What is static apnea and why should I practise it?",
    a: "Static apnea (STA) is the discipline of floating face-down in water and holding your breath for as long as possible — no swimming, no movement. It is the single best way to train CO₂ tolerance and understand your body's response to oxygen depletion. Most Molchanovs Wave 1 students hold 1:30–2:30 minutes on their first attempt. Consistent weekly practice of dry and wet statics can quickly extend this to 3–4 minutes.",
  },
  {
    q: "Where are the best freediving schools in India?",
    a: "The Andaman Islands (particularly Havelock/Swaraj Dweep) host the largest concentration of certified freediving schools in India, with year-round warm, clear water ideal for open water training. Bhogwe (Divers of Vingoria) on the Konkan coast has certified instructors active from October to March. Pondicherry, Lakshadweep, and Netrani Island are also popular. Check the FAI instructor directory for certified instructors near you.",
  },
];

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Start Freediving in India",
  description:
    "A complete 8-step guide to beginning your freediving journey in India — courses, gear, locations, and safety.",
  step: steps.map((s) => ({
    "@type": "HowToStep",
    name: s.title,
    text: s.body,
  })),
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

export default function LearnPage() {
  return (
    <>
      <JsonLd data={howToSchema} />
      <JsonLd data={faqSchema} />
    <main
      className="min-h-screen pt-28 pb-24"
      style={{ position: "relative", zIndex: 10 }}
    >
      {/* Hero */}
      <section className="px-6 max-w-4xl mx-auto mb-20">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-3"
          style={{ color: "#00F0FF" }}
        >
          Beginner&apos;s Guide
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter text-on-surface mb-6 leading-none">
          How to Start<br />Freediving in India
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          Freediving is one of the most profound experiences available to any
          human being — a return to stillness beneath the surface. Here is
          everything you need to begin.
        </p>
        <div className="flex gap-4 mt-8 flex-wrap">
          <Link href="/directory" className="fai-btn">
            Find a Course Near You
          </Link>
          <Link href="/safety" className="fai-btn-ghost">
            Safety First →
          </Link>
        </div>
      </section>

      {/* Steps */}
      <section className="px-6 max-w-5xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-12">
          Eight Steps to Your First Dive
        </h2>
        <div className="space-y-6">
          {steps.map(({ number, title, body }) => (
            <div
              key={number}
              className="glass neon-border p-7 flex gap-6 items-start"
            >
              <div
                className="font-headline text-4xl font-black flex-shrink-0 leading-none mt-1"
                style={{ color: "rgba(0,240,255,0.18)" }}
              >
                {number}
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-3">
                  {title}
                </h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Course levels */}
      <section className="px-6 max-w-5xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
          Certification Levels at a Glance
        </h2>
        <p className="font-body text-on-surface-variant mb-10 max-w-2xl">
          Most agencies follow a similar progression. FAI recommends Molchanovs for the quality and depth of its curriculum.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { level: "Wave 1", duration: "1 day", depth: "Pool only", focus: "Theory, breathing, static apnea, dynamic swimming. No open water." },
            { level: "Wave 2", duration: "2–3 days", depth: "Up to 20m", focus: "Open water descent, FIM & CWT to 20m, rescue basics." },
            { level: "Wave 3", duration: "3–4 days", depth: "Up to 30m", focus: "Advanced equalisation, dive reflex, mouthfill introduction." },
            { level: "Wave 4", duration: "4–5 days", depth: "Up to 40m+", focus: "Expert depth, mouthfill mastery, competitive preparation." },
          ].map(({ level, duration, depth, focus }) => (
            <div key={level} className="glass neon-border p-6">
              <div
                className="font-headline text-2xl font-black mb-1"
                style={{ color: "#00F0FF" }}
              >
                {level}
              </div>
              <div className="font-label text-xs uppercase tracking-wider text-on-surface-variant mb-3">
                {duration} · {depth}
              </div>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                {focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 max-w-4xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-5">
          {faqs.map(({ q, a }) => (
            <div key={q} className="glass neon-border p-7">
              <h3 className="font-headline text-base font-bold text-on-surface mb-3">
                {q}
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 max-w-4xl mx-auto text-center">
        <div className="glass neon-border p-12" style={{ borderRadius: 12 }}>
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
            Ready to Dive Deeper?
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
            Find a certified Molchanovs or AIDA instructor in India, explore the
            best freediving locations, or join the FAI community to connect with
            other freedivers.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/directory" className="fai-btn">
              Find an Instructor
            </Link>
            <Link href="/locations" className="fai-btn-ghost">
              Best Dive Spots →
            </Link>
            <Link href="/glossary" className="fai-btn-ghost">
              Freediving Glossary →
            </Link>
            <Link href="/learn/equalisation" className="fai-btn-ghost">
              Equalisation Guide →
            </Link>
            <Link href="/gear" className="fai-btn-ghost">
              Gear Guide →
            </Link>
            <Link href="/learn/nutrition" className="fai-btn-ghost">
              Nutrition Guide →
            </Link>
            <Link href="/learn/physiology" className="fai-btn-ghost">
              Physiology Guide →
            </Link>
            <Link href="/learn/rescue" className="fai-btn-ghost">
              Rescue Guide →
            </Link>
            <Link href="/faq" className="fai-btn-ghost">
              Full FAQ →
            </Link>
            <Link href="/learn/certification" className="fai-btn-ghost">
              Certification Guide →
            </Link>
            <Link href="/learn/mental-training" className="fai-btn-ghost">
              Mental Training Guide →
            </Link>
            <Link href="/learn/spearfishing" className="fai-btn-ghost">
              Spearfishing Guide →
            </Link>
            <Link href="/learn/underwater-photography" className="fai-btn-ghost">
              Underwater Photography →
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}
