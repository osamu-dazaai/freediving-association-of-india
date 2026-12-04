import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Code of Conduct | Freediving Association of India",
  description: "Community standards, safety rules, and the liability disclaimer for the Freediving Association of India.",
  alternates: { canonical: "https://www.freedivingassociation.org/code-of-conduct" },
};

const LAST_UPDATED = "25 April 2026";

export default function CodeOfConductPage() {
  return (
    <main className="min-h-screen pt-28 pb-24 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <span className="block font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
        Legal
      </span>
      <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-on-surface mb-2">
        Code of Conduct
      </h1>
      <p className="font-body text-xs text-on-surface-variant mb-12">Last updated: {LAST_UPDATED}</p>

      <div className="space-y-10 font-body text-sm text-on-surface-variant leading-relaxed">

        {/* Disclaimer callout */}
        <div
          className="p-6"
          style={{
            background: "rgba(255,113,108,0.06)",
            border: "1px solid rgba(255,113,108,0.3)",
            borderRadius: 8,
          }}
        >
          <p className="font-headline font-bold text-on-surface mb-2" style={{ color: "#ff716c" }}>
            Important Disclaimer — Independent Instructors
          </p>
          <p>
            Instructors and coaches listed in the FAI directory are <strong className="text-on-surface">independent
            professionals</strong>. They are not employees, agents, or representatives of the Freediving
            Association of India. FAI does not supervise, control, or take responsibility for any instruction,
            guiding, dive session, course, or activity conducted by any instructor — whether or not they appear
            in the FAI directory or hold an FAI-affiliated certification.
          </p>
          <p className="mt-3">
            <strong className="text-on-surface">FAI accepts no liability whatsoever</strong> for any injury,
            death, loss, damage, or other consequence arising from the actions, omissions, negligence, or
            misconduct of any instructor or third party. Participation in any freediving activity is solely at
            your own risk. Always verify an instructor&apos;s current certification status directly with the relevant
            certification agency before enrolling in any course.
          </p>
        </div>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">1. Purpose</h2>
          <p>
            This Code of Conduct applies to all FAI members, athletes, community participants, and anyone
            interacting with FAI&apos;s online platforms, events, and activities. It exists to ensure the freediving
            community in India remains safe, inclusive, and respectful.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">2. Safety First</h2>
          <ul className="space-y-2 list-none">
            {[
              "Never freedive alone. Always use the buddy system — one diver in the water, one watching from the surface.",
              "Never hyperventilate before a breath-hold dive. This suppresses the urge to breathe and is the primary cause of shallow-water blackout.",
              "Respect your limits. Do not attempt depths or breath-hold durations beyond your current training level.",
              "If you witness a blackout or distress, perform an immediate rescue. The safety of a fellow diver always takes priority.",
              "Do not freedive under the influence of alcohol, medications that impair judgment, or recreational drugs.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">3. Respectful Community</h2>
          <ul className="space-y-2 list-none">
            {[
              "Treat all members with dignity regardless of skill level, gender, background, or certification agency.",
              "Do not harass, bully, or demean other members in any FAI space — online or in person.",
              "Do not spread misinformation about freediving safety. If you are unsure, refer people to certified instructors.",
              "Give credit when sharing others' photos, videos, or content.",
              "Constructive criticism is welcome. Personal attacks are not.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">4. Environmental Responsibility</h2>
          <ul className="space-y-2 list-none">
            {[
              "Do not touch, harass, or collect marine life.",
              "Do not anchor on coral reefs.",
              "Use reef-safe sunscreen and minimise plastic waste at dive sites.",
              "Report illegal dumping, dynamite fishing, or coral damage to local authorities.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">5. Instructor Standards</h2>
          <p className="mb-3">
            Instructors listed in the FAI directory agree to adhere to the following minimum standards. Failure
            to do so may result in removal from the directory. These standards do not create any employment,
            agency, or partnership relationship with FAI.
          </p>
          <ul className="space-y-2 list-none">
            {[
              "Hold a valid, current freediving instructor certification from a recognised agency (Molchanovs, AIDA, SSI, PADI, or equivalent).",
              "Maintain appropriate first aid and rescue qualifications.",
              "Never conduct open-water dives without a safety lanyard system and surface support.",
              "Disclose any medical contraindications to students before course commencement.",
              "Maintain professional conduct with students at all times.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">6. Limitation of Liability</h2>
          <p className="mb-3">
            To the fullest extent permitted by applicable law:
          </p>
          <ul className="space-y-2 list-none">
            {[
              "FAI is not liable for any injury, death, property damage, or loss arising from freediving activities, whether organised by FAI, an affiliated instructor, or any third party.",
              "FAI makes no warranty that information on the Site is accurate, complete, or current. Freediving conditions, regulations, and best practices change; always consult a certified instructor.",
              "The FAI buddy finder, community leaderboard, and directory are provided as a convenience. FAI does not vet, endorse, or take responsibility for the conduct of any individual met through these features.",
              "Participation in FAI-affiliated events is at your own risk. FAI events follow applicable safety protocols but cannot guarantee freedom from injury.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">7. Enforcement</h2>
          <p>
            Violations of this Code of Conduct may result in removal from the FAI directory, suspension or
            termination of membership, and/or a ban from FAI events and platforms. Reports can be submitted to{" "}
            <a href="mailto:info@freedivingassociation.org" style={{ color: "var(--fai-accent)" }}>
              info@freedivingassociation.org
            </a>. All reports are treated confidentially.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">8. Changes</h2>
          <p>
            FAI reserves the right to update this Code of Conduct at any time. Continued participation in FAI
            platforms and events constitutes acceptance of the current version.
          </p>
        </section>

      </div>

      <div className="mt-16 pt-8 flex gap-8" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
        <Link href="/privacy" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
          Privacy Policy →
        </Link>
      </div>
    </main>
  );
}
