import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Rescue Guide — In-Water Emergency Response",
  description:
    "Step-by-step freediving rescue procedure for LMC and blackout. Buddy roles, in-water rescue, CPR basics, and when to call emergency services — essential knowledge for every freediver.",
  keywords: [
    "freediving rescue",
    "freediving blackout rescue",
    "LMC rescue freediving",
    "shallow water blackout response",
    "freediving buddy rescue",
    "freediving emergency procedure",
    "freediving safety India",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/rescue" },
  openGraph: {
    title: "Freediving Rescue Guide — In-Water Emergency Response | FAI",
    description:
      "Buddy roles, 7-step in-water rescue, LMC vs blackout, CPR overview. Every freediver must know this.",
    url: "https://freedivingindia.org/learn/rescue",
    type: "article",
  },
};

const rescueSteps = [
  {
    step: "01",
    title: "Spot the Signal",
    body: "Watch the diver throughout the entire dive. Signs of LMC: convulsions in arms or face on ascent. Signs of blackout: limpness, eyes closed or glazed, face in water, no response. Act immediately — every second matters.",
    icon: "visibility",
  },
  {
    step: "02",
    title: "Approach Quickly",
    body: "Enter the water without hesitation. Approach from behind to avoid being pushed away by a convulsing diver. Keep your own airway clear — do not dive down unless the diver is below the surface.",
    icon: "directions_run",
  },
  {
    step: "03",
    title: "Bring Diver to Surface",
    body: "If the diver is submerged, pull them up by the shoulders or tank strap. Support the head and neck. Prioritise getting the airway above water — this is the single most important action.",
    icon: "arrow_upward",
  },
  {
    step: "04",
    title: "Secure the Airway",
    body: "Hold the diver face-up with their head tilted back to open the airway. Remove the mask — it may be restricting breathing or trapping water. Keep the face above the surface at all times.",
    icon: "air",
  },
  {
    step: "05",
    title: "Stimulate and Command",
    body: 'Tap the diver firmly on the cheeks and forehead. Shout "Breathe! Breathe now!" with a commanding voice. Blow a short puff of air across their face — this triggers the breathing reflex in many LMC cases. Do not give rescue breaths yet.',
    icon: "campaign",
  },
  {
    step: "06",
    title: "Call for Help",
    body: "Signal to others on the boat or shore immediately. If you are alone, shout for assistance. Do not leave the diver unattended in water. Assign someone specific to call emergency services (112 in India) — not a general call to the group.",
    icon: "emergency",
  },
  {
    step: "07",
    title: "Rescue Breaths & CPR if Needed",
    body: "If the diver is not breathing after 30 seconds of stimulation, begin rescue breathing — 2 breaths every 5 seconds. If no pulse and no breathing, begin CPR once out of the water. Continue until emergency services arrive.",
    icon: "favorite",
  },
];

const scenarios = [
  {
    scenario: "LMC in water (within 5m of surface)",
    action: "Support airway above water immediately. Stimulate, command to breathe. Do not allow face to submerge. Most LMCs resolve within 15–30 seconds with airway support.",
    severity: "Urgent",
    color: "#f97316",
  },
  {
    scenario: "Blackout in water (submerged or at surface)",
    action: "Enter water, bring diver to surface immediately. Secure airway, remove mask, stimulate. Call for help. If no breathing in 30s, rescue breaths. Move to land/boat for CPR if needed.",
    severity: "Emergency",
    color: "#ef4444",
  },
  {
    scenario: "Diver at depth and not ascending",
    action: "If diver has not ascended by their agreed maximum dive time: buddy descends to maximum safe rescue depth (usually 10–15m), locates diver, pulls to surface. Never compromise your own safety.",
    severity: "Emergency",
    color: "#ef4444",
  },
  {
    scenario: "Pool blackout (static or dynamic)",
    action: "Lift face above water immediately. Turn face up. Stimulate. Remove goggles. Call lifeguard. Follow standard LMC/BO protocol. Speed of response is critical in a pool.",
    severity: "Urgent",
    color: "#f97316",
  },
  {
    scenario: "Thoracic squeeze (coughing blood)",
    action: "Exit water immediately. Do not allow further diving. Lay the diver down, keep them warm and calm. Call emergency services. Hospital evaluation is mandatory — do not delay.",
    severity: "Medical",
    color: "#dc2626",
  },
  {
    scenario: "Ear barotrauma (severe pain, vertigo)",
    action: "Abort the dive immediately. Do not dive again that day. Assess hearing and vertigo. If symptoms persist beyond 1 hour, seek ENT evaluation. Perforated eardrums require medical clearance before return to diving.",
    severity: "Medical",
    color: "#eab308",
  },
];

const buddyRoles = [
  {
    role: "Active buddy (in water)",
    duties: [
      "Maintain eye contact with the diver throughout the entire dive",
      "Position at the surface directly above the descending diver",
      "Be ready to descend to 10–15m for a rescue if needed",
      "Never dive simultaneously with the diver you are watching",
      "Maintain your own full breath reserve — do not hyperventilate",
    ],
  },
  {
    role: "Surface buddy (on boat/platform)",
    duties: [
      "Keep eyes on the diver and the in-water buddy at all times",
      "Have emergency equipment ready: oxygen kit, first aid kit, phone",
      "Know the emergency number (112 in India) and nearest decompression chamber",
      "Be ready to pull the in-water buddy and diver from the water if needed",
      "Log the diver's entry time and agreed maximum bottom time",
    ],
  },
];

const faqs = [
  {
    q: "What is the difference between LMC and blackout?",
    a: "An LMC (Loss of Motor Control) is a partial blackout — the diver loses voluntary muscle control, showing convulsions, but retains some consciousness. A blackout is full unconsciousness with no voluntary response. Both require immediate rescue. LMCs typically resolve within 15–30 seconds with airway support; a full blackout may require rescue breathing and CPR.",
  },
  {
    q: "Should I give rescue breaths in water?",
    a: "Yes — if the diver is not breathing and you are still in water, you can give 2 rescue breaths every 5 seconds while keeping their airway above water. Full CPR (chest compressions) requires the diver to be out of the water on a firm surface. Prioritise getting to shore or a boat platform as quickly as possible.",
  },
  {
    q: "What is the emergency number in India?",
    a: "Dial 112 — this is India's unified emergency number that connects to police, fire, and ambulance. In the Andaman Islands, the government hospital in Port Blair (ANIIMS) has a hyperbaric chamber. Save the nearest hospital number when diving in remote locations.",
  },
  {
    q: "How long can I safely wait before performing rescue breaths?",
    a: "Begin stimulation immediately on airway contact. If there is no spontaneous breathing after 30 seconds of stimulation, begin rescue breaths — 2 breaths every 5 seconds. Brain damage from oxygen deprivation begins at 4 minutes and becomes severe at 6 minutes. Do not wait.",
  },
  {
    q: "Can I dive alone if I am experienced?",
    a: "No. No experience level makes solo freediving safe. Blackout has no warning signs and is not related to experience. Professional world record holders dive with multiple safety divers and medical staff. A solo blackout is a drowning. There are no exceptions to the buddy rule.",
  },
  {
    q: "What should I do if the diver fully recovers from LMC or blackout?",
    a: "End the diving session for the day. Keep the diver under observation for at least 1 hour. If there was a blackout (full unconsciousness), seek medical evaluation — even a seemingly full recovery can mask underlying hypoxia or barotrauma. Document what happened: depth, time, surface interval, any unusual behaviour before the dive.",
  },
  {
    q: "Should I have an oxygen kit when freediving?",
    a: "Yes — for any group freediving session, especially open water, having a portable oxygen kit is strongly recommended. Supplemental oxygen after a blackout or LMC accelerates recovery and reduces the risk of secondary complications. PADI, AIDA, and FAI recommend oxygen kits as standard equipment for any supervised freediving session.",
  },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Freediving Rescue Guide — In-Water Emergency Response",
  description:
    "Step-by-step rescue procedure for LMC and blackout. Buddy roles, in-water rescue, CPR overview, and emergency scenarios.",
  author: { "@type": "Organization", name: "Freediving Association of India" },
  publisher: { "@type": "Organization", name: "FAI", url: "https://freedivingindia.org" },
  url: "https://freedivingindia.org/learn/rescue",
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

export default function RescuePage() {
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
            style={{ color: "#ff716c" }}
          >
            Critical Safety Knowledge
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
            Buddy Rescue<br />& Emergency<br />Response
          </h1>
          <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
            An attentive buddy performing a fast, correct rescue is the only thing that
            stands between a blackout and a drowning. Every freediver must know this.
            Read it. Practice it. Know it before you enter the water.
          </p>
          <div
            className="mt-6 p-4 rounded-lg flex gap-3 items-start"
            style={{ background: "rgba(255,113,108,0.08)", border: "1px solid rgba(255,113,108,0.25)" }}
          >
            <span
              className="material-symbols-outlined text-lg flex-shrink-0 mt-0.5"
              style={{ color: "#ff716c" }}
            >
              warning
            </span>
            <p className="font-body text-sm leading-relaxed" style={{ color: "#fca5a5" }}>
              This guide is educational — it does not replace hands-on rescue training.
              All freedivers are strongly encouraged to complete a formal rescue course
              with a certified instructor.
            </p>
          </div>
          <div className="flex gap-4 mt-8 flex-wrap">
            <Link href="/safety" className="fai-btn">
              Safety Protocols →
            </Link>
            <Link href="/learn/physiology" className="fai-btn-ghost">
              Physiology Guide →
            </Link>
          </div>
        </section>

        {/* LMC vs Blackout table */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            LMC vs Blackout — Know the Difference
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            Both require immediate rescue. Do not wait to confirm which one you are
            dealing with — act on the first sign of either.
          </p>
          <div className="overflow-x-auto mb-6">
            <table className="w-full font-body text-sm" style={{ borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                <tr>
                  {["Sign", "LMC", "Blackout"].map((h) => (
                    <th
                      key={h}
                      className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant text-left px-4 py-3"
                      style={{ borderBottom: "1px solid rgba(255,113,108,0.2)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Consciousness", "Semi-conscious, may respond", "Fully unconscious, no response"],
                  ["Eyes", "Open but unfocused or rolling", "Closed or fixed/glazed"],
                  ["Body movement", "Rhythmic convulsions of arms, face", "Limp, no voluntary movement"],
                  ["When", "Within 7m of surface, often at surface", "At any depth, typically at surface"],
                  ["Recovery time", "15–30 seconds with airway support", "30s – several minutes; may need rescue breaths"],
                  ["CPR needed", "Rarely — airway support usually sufficient", "Possibly — if no breathing in 30s"],
                  ["End dive?", "Yes — end session for the day", "Yes — medical evaluation required"],
                ].map(([sign, lmc, bo], i) => (
                  <tr key={sign} style={{ background: i % 2 === 0 ? "rgba(255,113,108,0.03)" : "transparent" }}>
                    <td className="px-4 py-3 font-semibold text-on-surface">{sign}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{lmc}</td>
                    <td className="px-4 py-3 text-on-surface-variant">{bo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 7-Step Rescue */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            The 7-Step In-Water Rescue
          </h2>
          <p className="font-body text-on-surface-variant mb-10 max-w-3xl leading-relaxed">
            This sequence applies to any LMC or blackout — pool or open water.
            Speed is critical: time to airway determines outcome.
          </p>
          <div className="space-y-5">
            {rescueSteps.map(({ step, title, body, icon }) => (
              <div key={step} className="glass p-7 flex gap-6 items-start" style={{ border: "1px solid rgba(255,113,108,0.2)" }}>
                <div className="flex-shrink-0 flex flex-col items-center gap-2">
                  <div
                    className="font-headline text-3xl font-bold leading-none"
                    style={{ color: "rgba(255,113,108,0.3)" }}
                  >
                    {step}
                  </div>
                  <span
                    className="material-symbols-outlined text-xl"
                    style={{ color: "#ff716c" }}
                  >
                    {icon}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-lg font-bold text-on-surface mb-3">{title}</h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Buddy Roles */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            Buddy Roles & Responsibilities
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            For any serious freediving session — especially depth training — you need
            at minimum two people: an in-water buddy and a surface watcher.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {buddyRoles.map(({ role, duties }) => (
              <div key={role} className="glass neon-border p-7">
                <h3 className="font-headline text-base font-bold text-on-surface mb-4 capitalize">
                  {role}
                </h3>
                <ul className="space-y-3">
                  {duties.map((d) => (
                    <li key={d} className="flex gap-3 items-start font-body text-sm text-on-surface-variant">
                      <span style={{ color: "var(--fai-accent)" }} className="mt-0.5 flex-shrink-0">▸</span>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Common Scenarios */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            Emergency Scenarios & Response
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            Know the appropriate response for each type of incident before it happens.
          </p>
          <div className="space-y-4">
            {scenarios.map(({ scenario, action, severity, color }) => (
              <div key={scenario} className="glass p-6" style={{ border: `1px solid ${withAlpha(color, "25")}` }}>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h3 className="font-headline text-sm font-bold text-on-surface">{scenario}</h3>
                  <span
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 ml-auto flex-shrink-0"
                    style={{ background: `${withAlpha(color, "15")}`, border: `1px solid ${withAlpha(color, "40")}`, borderRadius: 3, color }}
                  >
                    {severity}
                  </span>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{action}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CPR reference */}
        <section className="px-6 max-w-5xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-3">
            CPR Quick Reference
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-3xl leading-relaxed">
            CPR is required only if the diver has no pulse and is not breathing after
            removal from water. This is a summary — enrol in a certified first aid
            course for hands-on practice.
          </p>
          <div className="glass neon-border p-7">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {[
                {
                  label: "Rate",
                  value: "100–120 compressions/min",
                  note: 'Push to the beat of "Stayin\' Alive"',
                },
                {
                  label: "Depth",
                  value: "5–6 cm chest depression",
                  note: "Hard and fast — do not be afraid of breaking ribs",
                },
                {
                  label: "Ratio",
                  value: "30 compressions : 2 breaths",
                  note: "If untrained, compressions-only CPR is acceptable",
                },
              ].map(({ label, value, note }) => (
                <div key={label} className="text-center">
                  <div className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">{label}</div>
                  <div className="font-headline text-xl font-bold text-on-surface mb-1">{value}</div>
                  <div className="font-body text-xs text-on-surface-variant">{note}</div>
                </div>
              ))}
            </div>
            <div
              className="p-4 rounded-lg"
              style={{ background: "rgba(255,113,108,0.07)", border: "1px solid rgba(255,113,108,0.2)" }}
            >
              <p className="font-body text-sm leading-relaxed" style={{ color: "#fca5a5" }}>
                <strong>Continue CPR until:</strong> emergency services take over, the diver recovers and breathes independently, or you are physically unable to continue. Do not stop prematurely. In India, dial <strong>112</strong> — state your location clearly.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="px-6 max-w-4xl mx-auto mb-20">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
            Rescue FAQ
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
              Practice Makes Rescue Effective
            </h2>
            <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
              Reading a rescue guide is step one. The next step is practising with a
              certified instructor — in water, at speed, under stress. Find a course
              near you, and make rescue skills part of every training session.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/directory" className="fai-btn">
                Find an Instructor →
              </Link>
              <Link href="/safety" className="fai-btn-ghost">
                Safety Protocols →
              </Link>
              <Link href="/learn/physiology" className="fai-btn-ghost">
                Physiology Guide →
              </Link>
              <Link href="/courses" className="fai-btn-ghost">
                Certification Courses →
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
