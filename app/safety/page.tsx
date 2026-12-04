import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import EventPhoto from "@/components/EventPhoto";
import { photo } from "@/lib/nwaiPhotos";

export const metadata: Metadata = {
  title: "Freediving Safety",
  description:
    "Essential freediving safety protocols for India — the buddy system, blackout recognition, surface intervals, and emergency procedures. Read before you dive.",
  alternates: { canonical: "https://www.freedivingassociation.org/safety" },
  openGraph: {
    title: "Freediving Safety Protocols | FAI",
    description:
      "Never dive alone. Essential safety rules every freediver in India must know — LMC, blackout, buddy system, and rescue procedures.",
    url: "https://www.freedivingassociation.org/safety",
    type: "article",
  },
};

const rules = [
  {
    icon: "group",
    title: "Never Dive Alone",
    body: "This is the single most important rule in freediving. Shallow-water blackout (SWB) can happen silently at any depth, with no warning. An unconscious freediver underwater will drown in minutes without a trained buddy watching. Every dive — pool or open water, recreational or training — requires a dedicated, attentive buddy on the surface.",
  },
  {
    icon: "timer",
    title: "Observe Surface Intervals",
    body: "After every breath-hold dive, wait at least twice the dive duration before your next attempt. If you dived for 2 minutes, rest at least 4 minutes. This allows CO₂ levels and oxygen saturation to fully recover. Rushing into a second dive while hypoxic is the leading cause of training-related blackouts.",
  },
  {
    icon: "visibility",
    title: "Buddy Watches the Whole Dive",
    body: "Your buddy must stay at the surface with eyes on the diver for the entire duration of the dive — not diving simultaneously. One diver, one watcher. The buddy must be ready to enter the water and rescue immediately. Watching from a boat deck or shoreline is not adequate for depth diving.",
  },
  {
    icon: "medical_services",
    title: "Recognise LMC and Blackout",
    body: "A Loss of Motor Control (LMC) presents as uncontrolled convulsions of the arms and face, usually within 10 metres of the surface. A blackout is full unconsciousness. Both require immediate in-water rescue: support the diver's airway above the surface, remove the mask, stimulate breathing with firm taps and the command 'breathe', and call for emergency help if they don't recover within 30 seconds.",
  },
  {
    icon: "no_meals",
    title: "Don't Freedive After a Full Meal",
    body: "Diving with a full stomach restricts diaphragm movement and dramatically increases the risk of vomiting and aspiration underwater. Wait at least 2–3 hours after a full meal. Light snacks 1 hour before diving are generally safe. Avoid alcohol entirely before and during any freediving session.",
  },
  {
    icon: "air",
    title: "Equalise Early and Often",
    body: "Begin equalising before you feel pressure — ideally every 1–2 metres on descent. Forcing equalization against a locked eardrum causes ear barotrauma, which can mean burst eardrums, vertigo, and permanent hearing damage. If you cannot equalise, abort the dive. Never descend through pain.",
  },
  {
    icon: "thermostat",
    title: "Monitor for Hypothermia",
    body: "Cold water accelerates heat loss far faster than air. Repeated long dives without adequate exposure protection cause progressive hypothermia, which impairs both judgment and physical performance. In Indian waters, a 3mm wetsuit is adequate for the Andamans; in deeper or cooler seasons, a 5mm suit is recommended. Exit the water if you are shivering uncontrollably.",
  },
  {
    icon: "health_and_safety",
    title: "Know Your Medical Contraindications",
    body: "Do not freedive if you have a current ear or sinus infection, asthma that is not well-controlled, any recent chest or ear surgery, or cardiac arrhythmia. Hyperventilation before a dive is extremely dangerous and must never be practised — it suppresses the urge to breathe while oxygen continues to drop, masking the approach of a blackout.",
  },
];

const emergencySteps = [
  "Do not leave the diver alone.",
  "Support their airway above water — tilt the head back.",
  "Remove the mask immediately.",
  "Tap firmly on the cheeks and say \"breathe\" loudly.",
  "If breathing resumes, keep the diver supported at the surface until fully conscious.",
  "If not breathing within 30 seconds, begin rescue breathing in the water.",
  "Get the diver onto solid ground and call emergency services (112 in India).",
  "Place in recovery position if conscious but unsteady.",
];

const safetyFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is shallow-water blackout in freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Shallow-water blackout is a sudden, silent loss of consciousness caused by oxygen depletion, most commonly occurring within 10 metres of the surface during ascent. It can happen to any freediver at any level. The only reliable prevention is always diving with a trained buddy who is watching the entire dive.",
      },
    },
    {
      "@type": "Question",
      name: "Why should you never freedive alone?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An unconscious freediver will sink and drown within minutes. Shallow-water blackout gives no warning — you do not feel yourself losing consciousness. A trained buddy on the surface can enter the water immediately and rescue you. This is the single most important rule in freediving.",
      },
    },
    {
      "@type": "Question",
      name: "Is hyperventilation before a freedive dangerous?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Hyperventilation before a dive suppresses the urge to breathe by flushing out CO2, while doing nothing to increase your oxygen. This masks the warning signal for an impending blackout. AIDA International prohibits hyperventilation at all events and training sessions.",
      },
    },
    {
      "@type": "Question",
      name: "What should you do if a freediver blacks out underwater?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Enter the water immediately, support the diver's airway above the surface, remove their mask, and stimulate breathing with firm cheek taps and the verbal command 'breathe'. If they do not recover within 30 seconds, begin rescue breathing and call emergency services (112 in India).",
      },
    },
  ],
};

export default function SafetyPage() {
  return (
    <>
      <JsonLd data={safetyFaqSchema} />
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
          Safety Protocols
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
          Freediving Safety
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          Freediving is safe when practised with the right knowledge and a
          trained buddy. These protocols are endorsed by the Freediving
          Association of India and follow AIDA International standards.
        </p>
        <div
          className="mt-8 p-5 flex gap-4 items-start"
          style={{
            background: "rgba(255,90,90,0.07)",
            border: "1px solid rgba(255,90,90,0.3)",
            borderRadius: 8,
          }}
        >
          <span
            className="material-symbols-outlined text-2xl mt-0.5 flex-shrink-0"
            style={{ color: "#ff716c", fontVariationSettings: "'FILL' 1" }}
          >
            warning
          </span>
          <p className="font-body text-sm leading-relaxed" style={{ color: "#ff716c" }}>
            <strong>Critical:</strong> Shallow-water blackout can happen to any
            freediver, at any level, without warning. The only effective
            prevention is a trained buddy watching every dive.
          </p>
        </div>
      </section>

      {/* What it looks like: from the 2026 national competition */}
      <section className="px-6 max-w-6xl mx-auto mb-20 grid grid-cols-1 md:grid-cols-2 gap-6">
        <EventPhoto
          photo={photo("viky4475")}
          sizes="(min-width: 768px) 560px, 100vw"
          focus="50% 8%"
          caption="The surface protocol: breathe, mask off, OK sign, “I am OK”"
        />
        <EventPhoto
          photo={photo("viky5720")}
          sizes="(min-width: 768px) 560px, 100vw"
          caption="A safety diver watching the lane, Namaste World Apnea India 2026"
        />
      </section>

      {/* Rules grid */}
      <section className="px-6 max-w-6xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
          The Eight Core Rules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {rules.map(({ icon, title, body }) => (
            <div key={title} className="glass neon-border p-7">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                >
                  {icon}
                </span>
                <h3 className="font-headline text-lg font-bold text-on-surface">
                  {title}
                </h3>
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Blackout rescue */}
      <section
        className="px-6 max-w-4xl mx-auto mb-24 py-12"
        style={{
          background: "rgba(0,0,8,0.6)",
          border: "1px solid rgba(var(--fai-accent-rgb),0.15)",
          borderRadius: 12,
        }}
      >
        <div className="flex items-center gap-3 mb-6">
          <span
            className="material-symbols-outlined text-3xl"
            style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
          >
            emergency
          </span>
          <h2 className="font-headline text-3xl font-bold text-on-surface">
            Blackout Rescue — Step by Step
          </h2>
        </div>
        <p className="font-body text-on-surface-variant mb-8 leading-relaxed">
          If your dive buddy surfaces unconscious or convulsing, act immediately.
          Time matters — brain damage begins within 3–4 minutes of oxygen
          deprivation.
        </p>
        <ol className="space-y-4">
          {emergencySteps.map((step, i) => (
            <li key={i} className="flex gap-4 items-start">
              <span
                className="font-headline text-lg font-bold flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.12)",
                  color: "var(--fai-accent)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.3)",
                }}
              >
                {i + 1}
              </span>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed pt-1">
                {step}
              </p>
            </li>
          ))}
        </ol>
        <p
          className="mt-8 font-body text-xs"
          style={{ color: "rgba(163,171,189,0.45)" }}
        >
          This guidance follows AIDA International rescue protocols. All
          freedivers are strongly encouraged to complete a certified rescue
          course (minimum AIDA 2 or equivalent).
        </p>
      </section>

      {/* Hyperventilation warning */}
      <section className="px-6 max-w-4xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          The Hyperventilation Myth
        </h2>
        <p className="font-body text-on-surface-variant leading-relaxed mb-4">
          Many beginners believe that taking many rapid deep breaths before a
          dive will increase oxygen and allow longer breath-holds. This is both
          false and dangerous.
        </p>
        <p className="font-body text-on-surface-variant leading-relaxed mb-4">
          Hyperventilation does not significantly increase blood oxygen — but it
          does dramatically reduce CO₂. Because it is rising CO₂ (not falling
          O₂) that triggers the urge to breathe, hyperventilation suppresses
          your body&apos;s warning signal while your oxygen continues to fall
          silently. The result is blackout with no warning.
        </p>
        <EventPhoto
          photo={photo("viky3761")}
          aspect="16 / 9"
          sizes="(min-width: 768px) 900px, 100vw"
          caption="A calm breathe-up before a static attempt"
          className="my-8"
        />
        <p className="font-body text-on-surface-variant leading-relaxed">
          Correct preparation involves slow, relaxed breathing — 2–3 deep
          diaphragmatic breaths over 60–90 seconds, never rapid panting. FAI
          follows AIDA International&apos;s strict prohibition on hyperventilation
          at all events and training sessions.
        </p>
      </section>

      {/* Get certified CTA */}
      <section className="px-6 max-w-4xl mx-auto text-center">
        <div
          className="glass neon-border p-12"
          style={{ borderRadius: 12 }}
        >
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
            Learn from a Certified Instructor
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
            The safest way to learn freediving is under qualified supervision.
            Find a certified AIDA or Molchanovs instructor in India through our
            directory.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/directory" className="fai-btn">
              Find an Instructor
            </Link>
            <Link href="/learn" className="fai-btn-ghost">
              Beginner&apos;s Guide
            </Link>
            <Link href="/learn/nutrition" className="fai-btn-ghost">
              Nutrition Guide →
            </Link>
            <Link href="/learn/rescue" className="fai-btn-ghost">
              Rescue Guide →
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}
