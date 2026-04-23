import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Glossary — Terms & Definitions | Freediving Association of India",
  description: "Complete A–Z glossary of freediving terms, techniques, and equipment. Learn what FRC, LMC, BO, Frenzel, mouthfill, and more mean.",
  keywords: ["freediving glossary", "freediving terms", "freediving definitions", "freediving terminology india", "apnea terms"],
};

interface Term {
  id: string;
  name: string;
  short: string;
  long: string;
  related?: string[];
}

const TERMS: Term[] = [
  {
    id: "apnea",
    name: "Apnea",
    short: "Voluntary breath hold; the core skill of freediving.",
    long: "Apnea (from Greek: ἄπνοια) means 'without breathing.' In freediving, it refers to the voluntary suspension of breathing. All freediving disciplines are apneic by nature — the diver holds their breath for the entire dive.",
    related: ["sta", "dyn", "frc"],
  },
  {
    id: "sta",
    name: "STA — Static Apnea",
    short: "Face-down breath hold on the surface with no movement.",
    long: "Static Apnea is the discipline of holding your breath while floating motionless, face-down, in the water. It is the purest test of breath-hold capacity and is the foundation discipline for all other freediving.",
    related: ["apnea", "co2-table", "o2-table"],
  },
  {
    id: "dyn",
    name: "DYN — Dynamic Bifins",
    short: "Horizontal underwater swim for maximum distance using bifins.",
    long: "Dynamic with bifins (DYN) is a pool discipline where the diver swims horizontally underwater for as far as possible on a single breath. Bifins (two separate fins) are used, as opposed to a single monofin in DYNB.",
    related: ["dynb", "dnf", "bifins"],
  },
  {
    id: "dnf",
    name: "DNF — Dynamic No Fins",
    short: "Horizontal underwater swim for maximum distance without fins.",
    long: "Dynamic No Fins (DNF) is arguably the most physically demanding pool discipline. The diver swims horizontally underwater using only a modified breaststroke or dolphin-kick technique, with no fins and no wetsuit.",
    related: ["dyn", "dynb"],
  },
  {
    id: "dynb",
    name: "DYNB — Dynamic Monofin",
    short: "Horizontal pool swim with a single monofin.",
    long: "Dynamic with Monofin (DYNB) allows a single large monofin for the dolphin kick, producing the fastest and longest pool swims in competition. World records regularly exceed 300 m.",
    related: ["dyn", "monofin"],
  },
  {
    id: "cwt",
    name: "CWT — Constant Weight",
    short: "Vertical open-water dive to depth and back using fins.",
    long: "Constant Weight (CWT) is the most popular open-water discipline. The diver descends and ascends along a dive line using bifins or a monofin, without touching the rope except at the bottom to turn. Weight remains constant throughout.",
    related: ["cnf", "fin-whale", "monofin"],
  },
  {
    id: "cnf",
    name: "CNF — Constant Weight No Fins",
    short: "Vertical dive to depth using only arms and legs.",
    long: "Constant Weight No Fins (CNF) is the most prestigious open-water discipline. The diver uses only arm and leg movements (a modified breaststroke) to descend and ascend. No fins, no wetsuit in competition, no rope except to turn.",
    related: ["cwt"],
  },
  {
    id: "frc",
    name: "FRC — Functional Residual Capacity",
    short: "Lung volume after a normal passive exhale.",
    long: "FRC is the volume of air remaining in the lungs after a relaxed exhale. FRC dives start from this mid-lung volume, creating negative buoyancy earlier in the dive and placing greater compression stress on the lungs. Used by advanced freedivers to train for deep diving physiology.",
    related: ["tlc", "rv", "apnea"],
  },
  {
    id: "tlc",
    name: "TLC — Total Lung Capacity",
    short: "The maximum volume of air the lungs can hold.",
    long: "TLC is the total air volume after a maximum inhalation. Most freediving breath-holds begin at TLC — a full breath. TLC dives provide maximum oxygen stores and positive buoyancy in shallow water.",
    related: ["frc", "rv"],
  },
  {
    id: "rv",
    name: "RV — Residual Volume",
    short: "Air remaining in the lungs after a complete exhale.",
    long: "Residual Volume is the minimum air volume in the lungs — the volume that cannot be exhaled. Depth limit for CWT is theoretically reached when the diver's RV equals the compressed lung volume at depth. World-class freedivers can dive well beyond their 'theoretical' RV limit via blood shift.",
    related: ["frc", "tlc", "blood-shift"],
  },
  {
    id: "blood-shift",
    name: "Blood Shift",
    short: "Blood moves from the periphery into the lungs to prevent barotrauma at depth.",
    long: "At extreme depths, the lungs compress to below residual volume. To prevent a lung squeeze, blood plasma floods into the pulmonary vasculature, maintaining pressure. This mammalian diving reflex allows humans to dive well beyond the theoretical lung compression limit.",
    related: ["mammalian-diving-reflex", "rv", "lung-squeeze"],
  },
  {
    id: "mammalian-diving-reflex",
    name: "Mammalian Diving Reflex",
    short: "Suite of physiological responses triggered by breath-hold and cold water.",
    long: "The mammalian diving reflex includes bradycardia (heart rate slowing), peripheral vasoconstriction, spleen contraction (releasing stored red blood cells), and blood shift. These responses conserve oxygen and allow extended and deep dives. Triggered by cold water on the face and breath-hold.",
    related: ["blood-shift", "bradycardia", "spleen-contraction"],
  },
  {
    id: "bradycardia",
    name: "Bradycardia",
    short: "A slowing of the heart rate during a dive.",
    long: "Dive bradycardia is a reduction in heart rate triggered by the mammalian diving reflex. Elite freedivers can reach heart rates below 20 bpm during deep dives, dramatically reducing myocardial oxygen consumption and extending breath-hold time.",
    related: ["mammalian-diving-reflex"],
  },
  {
    id: "spleen-contraction",
    name: "Spleen Contraction",
    short: "The spleen squeezes stored red blood cells into circulation during a dive.",
    long: "The spleen stores a reservoir of oxygen-rich red blood cells. During a breath-hold dive, it contracts and releases these cells, boosting blood oxygen capacity by up to 10%. Freedivers who train regularly develop larger spleens and a stronger contraction response.",
    related: ["mammalian-diving-reflex"],
  },
  {
    id: "lmc",
    name: "LMC — Loss of Motor Control",
    short: "Involuntary muscle spasms/convulsions from hypoxia, diver still conscious.",
    long: "LMC (Loss of Motor Control), also called 'Samba,' occurs when oxygen levels drop enough to affect motor control but the diver remains conscious. The diver experiences uncontrolled muscle spasms. A safety diver must be present. LMC is a serious warning before a full blackout.",
    related: ["bo", "samba", "hypoxia"],
  },
  {
    id: "bo",
    name: "BO — Blackout",
    short: "Loss of consciousness due to hypoxia.",
    long: "Blackout (BO) is a loss of consciousness caused by hypoxia (low oxygen). Shallow-water blackout typically occurs during ascent in the last 10 m as blood oxygen continues to drop despite reduced pressure. It is silent and sudden — the diver appears to be gliding normally. Always requires a safety diver.",
    related: ["lmc", "hypoxia", "shallow-water-blackout"],
  },
  {
    id: "shallow-water-blackout",
    name: "Shallow-Water Blackout",
    short: "Blackout occurring during ascent, typically in the last 10 m.",
    long: "During descent, high pressure partially raises blood oxygen levels, masking the true depletion. On ascent, pressure drops rapidly, causing PO2 to plummet. The critical phase is the last 10 m where this effect is most pronounced. This is why one-up-one-down is the fundamental buddy safety rule.",
    related: ["bo", "hypoxia"],
  },
  {
    id: "hypoxia",
    name: "Hypoxia",
    short: "Insufficient oxygen reaching the tissues.",
    long: "Hypoxia in freediving is caused by excessive breath-hold duration or hyperventilation-induced CO2 washout before a dive. Symptoms progress from tingling and euphoria to tunnel vision, LMC, and blackout.",
    related: ["bo", "lmc", "hyperventilation"],
  },
  {
    id: "hyperventilation",
    name: "Hyperventilation",
    short: "Over-breathing that lowers CO2, delaying the urge to breathe — extremely dangerous.",
    long: "Hyperventilation washes CO2 out of the blood, which suppresses the urge to breathe without increasing oxygen stores. A diver who hyperventilates can lose consciousness from hypoxia before feeling any urge to breathe. It is the leading cause of preventable freediving deaths. Never hyperventilate before a breath-hold.",
    related: ["hypoxia", "bo", "co2"],
  },
  {
    id: "frenzel",
    name: "Frenzel Equalization",
    short: "Advanced equalization using the tongue as a piston rather than the diaphragm.",
    long: "Frenzel equalization uses the tongue, jaw, and throat muscles to push air into the Eustachian tubes, equalizing ear pressure. Unlike Valsalva (which uses the diaphragm), Frenzel works passively and is more efficient at depth where the diaphragm is compressed. Most freedivers transition to Frenzel after AIDA 2.",
    related: ["valsalva", "mouthfill", "equalization"],
  },
  {
    id: "valsalva",
    name: "Valsalva Equalization",
    short: "Basic equalization by closing the nose and blowing gently.",
    long: "Valsalva is the most commonly taught equalization technique — pinch the nose and gently blow. It works well at shallow depths but becomes unreliable below 20–30 m as the diaphragm compresses. Freedivers eventually replace it with Frenzel technique.",
    related: ["frenzel", "equalization"],
  },
  {
    id: "mouthfill",
    name: "Mouthfill",
    short: "Advanced deep-diving equalization; a charge of air is held in the mouth and metered into the Eustachian tubes.",
    long: "The mouthfill technique (developed by Eric Fattah) stores a charge of air in the oral cavity before the glottis closes at depth. The tongue then meters this air into the Eustachian tubes for equalization well beyond the point where the lungs are too compressed to assist. Enables dives beyond 60–70 m.",
    related: ["frenzel", "equalization"],
  },
  {
    id: "equalization",
    name: "Equalization",
    short: "The process of equalizing ear and sinus pressure as depth changes.",
    long: "As a diver descends, increasing water pressure compresses air spaces. Equalization balances this pressure in the ears and sinuses. Freediving equalization techniques include Valsalva, Frenzel, and mouthfill in order of depth applicability.",
    related: ["frenzel", "valsalva", "mouthfill"],
  },
  {
    id: "co2",
    name: "CO₂ (Carbon Dioxide)",
    short: "The primary trigger for the urge to breathe in freediving.",
    long: "It is rising CO2 — not falling O2 — that triggers the urge to breathe. In freediving, tolerating CO2 build-up (via CO2 tables) trains the diver to resist the urge to breathe longer, while maintaining full oxygen stores. Never suppress CO2 via hyperventilation.",
    related: ["co2-table", "hyperventilation", "hypoxia"],
  },
  {
    id: "co2-table",
    name: "CO₂ Table",
    short: "A training protocol of repeated breath-holds with decreasing recovery intervals.",
    long: "CO2 tables train tolerance to carbon dioxide build-up by keeping recovery short (the CO2 never fully clears). Typically: 8 rounds with the same hold duration and recovery times decreasing each round. This builds resilience to the urge to breathe.",
    related: ["o2-table", "co2", "sta"],
  },
  {
    id: "o2-table",
    name: "O₂ Table",
    short: "Training protocol with increasing hold durations and constant short recovery.",
    long: "O2 tables push the diver closer to their maximum breath-hold limit by progressively increasing hold duration while keeping recovery constant (typically 2 minutes). They train hypoxic tolerance. O2 tables are more dangerous than CO2 tables — always train with a buddy.",
    related: ["co2-table", "co2", "hypoxia"],
  },
  {
    id: "bifins",
    name: "Bifins",
    short: "Standard two-fin configuration used in DYN and CWT.",
    long: "Bifins are the standard two-fin setup (one per foot) used in DYN and CWT disciplines. They use a flutter kick and are generally easier to learn than monofin. Long-blade bifins (70–80 cm) are preferred for freediving.",
    related: ["monofin", "dyn", "cwt"],
  },
  {
    id: "monofin",
    name: "Monofin",
    short: "A single large fin straddling both feet, used in DYNB and deep CWT.",
    long: "A monofin is a single wide fin connecting both feet, enabling a powerful dolphin kick. It generates more thrust than bifins but requires significant technique development. Used in DYNB and advanced CWT.",
    related: ["bifins", "dynb", "cwt"],
  },
  {
    id: "lanyard",
    name: "Lanyard",
    short: "Safety line connecting the freediver to the dive line.",
    long: "A lanyard is a coiled wrist-to-line safety tether used in deep freediving. If a diver blacks out at depth, the lanyard prevents them from sinking. Competition divers are required to wear a lanyard that clips to the dive line.",
    related: ["dive-line"],
  },
  {
    id: "dive-line",
    name: "Dive Line",
    short: "Vertical rope anchored at the bottom, used as a guide for open-water dives.",
    long: "The dive line is a weighted vertical rope the freediver follows down and up. It provides a reference for depth, equalizes in one direction, and is the rescue route if a safety diver needs to retrieve an unconscious diver.",
    related: ["lanyard"],
  },
  {
    id: "negative",
    name: "Negative / Negative Entry",
    short: "Starting a dive by exhaling before submersion to accelerate descent.",
    long: "A negative dive starts with an exhale before entering the water, reducing buoyancy immediately. This technique (common in competitive No-Limits and CWT training) allows faster freefall and reduced effort in the first phase of the dive.",
    related: ["freefall"],
  },
  {
    id: "freefall",
    name: "Freefall",
    short: "The neutral-to-negative buoyancy phase of a deep dive where the diver sinks without finning.",
    long: "Freefall begins around 10–15 m (depending on the diver's weight and lung volume) when the compressed air in the lungs and wetsuit is no longer sufficient to maintain positive buoyancy. The diver relaxes completely and sinks — the most meditative phase of a deep dive.",
    related: ["negative", "cwt"],
  },
  {
    id: "samba",
    name: "Samba",
    short: "Colloquial term for Loss of Motor Control (LMC).",
    long: "Samba is the informal term for LMC — named for the involuntary body movements that resemble dancing. It occurs on surfacing and indicates severe hypoxia. A safety diver should immediately support the diver and perform the recovery protocol.",
    related: ["lmc", "bo"],
  },
  {
    id: "wetsuit",
    name: "Wetsuit (Open-Cell)",
    short: "Freediving wetsuits are made of open-cell neoprene for warmth and flexibility.",
    long: "Freediving wetsuits use open-cell neoprene on the interior, which creates a suction seal against skin for excellent insulation. They are softer and more flexible than scuba wetsuits but more fragile and must be lubricated to don. Typical thickness in India: 1.5–3 mm.",
    related: ["neoprene"],
  },
  {
    id: "neoprene",
    name: "Neoprene",
    short: "Synthetic rubber foam used to make wetsuits.",
    long: "Neoprene is a closed-cell synthetic rubber whose gas-filled bubbles trap heat. In open-cell wetsuits the inner surface is left raw (open cells exposed) for skin contact; the outer surface is lined with nylon for durability.",
    related: ["wetsuit"],
  },
  {
    id: "aida",
    name: "AIDA",
    short: "Association Internationale pour le Développement de l'Apnée — the global freediving body.",
    long: "AIDA International is the primary governing body for competitive freediving worldwide. It standardizes rules, runs World Championships, and accredits instructors and judges. AIDA certification levels run from 1★ (introductory) to 4★ (instructor).",
    related: ["molchanov"],
  },
  {
    id: "molchanov",
    name: "Molchanov / Molchanovs",
    short: "A freediving education agency founded by Natalia Molchanova's family.",
    long: "Molchanovs is a growing freediving education system founded by the family of Natalia Molchanova (the greatest competitive freediver of all time). Their Wave program provides structured progressive freediving education, now popular worldwide including India.",
    related: ["aida"],
  },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function getAlpha(term: Term): string {
  return term.name[0].toUpperCase();
}

export default function GlossaryPage() {
  const grouped: Record<string, Term[]> = {};
  for (const term of TERMS) {
    const letter = getAlpha(term);
    if (!grouped[letter]) grouped[letter] = [];
    grouped[letter].push(term);
  }

  const presentLetters = new Set(Object.keys(grouped));

  const definedTermSetSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    name: "Freediving Glossary",
    description: "Complete glossary of freediving terms, techniques, disciplines, and physiology.",
    url: "https://freedivingindia.org/glossary",
    hasDefinedTerm: TERMS.map((t) => ({
      "@type": "DefinedTerm",
      name: t.name,
      description: t.short,
      inDefinedTermSet: "https://freedivingindia.org/glossary",
      url: `https://freedivingindia.org/glossary#${t.id}`,
    })),
  };

  return (
    <>
      <JsonLd data={definedTermSetSchema} />
      <main
        className="min-h-screen pt-28 pb-20 px-6"
        style={{ position: "relative", zIndex: 10 }}
      >
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-10">
            <span
              className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
              style={{ color: "#00F0FF" }}
            >
              Reference
            </span>
            <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">
              Freediving Glossary
            </h1>
            <p className="font-body text-on-surface-variant mt-2 max-w-xl">
              {TERMS.length}+ terms covering disciplines, physiology, techniques, and equipment.
              Cross-linked to relevant pages.
            </p>
          </div>

          {/* Alphabet jump bar */}
          <div className="flex flex-wrap gap-1 mb-12 pb-6" style={{ borderBottom: "1px solid rgba(0,240,255,0.1)" }}>
            {ALPHABET.map((letter) => (
              presentLetters.has(letter) ? (
                <a
                  key={letter}
                  href={`#section-${letter}`}
                  className="w-8 h-8 flex items-center justify-center font-headline font-bold text-xs transition-all"
                  style={{
                    background: "rgba(0,240,255,0.08)",
                    color: "#00F0FF",
                    border: "1px solid rgba(0,240,255,0.2)",
                  }}
                >
                  {letter}
                </a>
              ) : (
                <span
                  key={letter}
                  className="w-8 h-8 flex items-center justify-center font-headline font-bold text-xs"
                  style={{ color: "rgba(163,171,189,0.2)" }}
                >
                  {letter}
                </span>
              )
            ))}
          </div>

          {/* Terms grouped by letter */}
          <div className="space-y-12">
            {Object.entries(grouped).sort().map(([letter, terms]) => (
              <div key={letter} id={`section-${letter}`}>
                <div
                  className="font-headline text-3xl font-black mb-6"
                  style={{ color: "#00F0FF", opacity: 0.4 }}
                >
                  {letter}
                </div>
                <div className="space-y-6">
                  {terms.map((term) => (
                    <div
                      key={term.id}
                      id={term.id}
                      className="glass neon-border p-6"
                    >
                      <h2 className="font-headline text-lg font-bold text-on-surface mb-1">
                        {term.name}
                      </h2>
                      <p
                        className="font-label text-xs uppercase tracking-wider mb-3"
                        style={{ color: "#00F0FF" }}
                      >
                        {term.short}
                      </p>
                      <p
                        className="font-body text-sm leading-relaxed"
                        style={{ color: "rgba(163,171,189,0.8)" }}
                      >
                        {term.long}
                      </p>
                      {term.related && term.related.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2 items-center">
                          <span
                            className="font-label text-[10px] uppercase tracking-widest"
                            style={{ color: "rgba(163,171,189,0.4)" }}
                          >
                            See also:
                          </span>
                          {term.related.map((relId) => {
                            const rel = TERMS.find((t) => t.id === relId);
                            return rel ? (
                              <a
                                key={relId}
                                href={`#${relId}`}
                                className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 transition-all"
                                style={{
                                  background: "rgba(0,240,255,0.07)",
                                  color: "#00F0FF",
                                  border: "1px solid rgba(0,240,255,0.15)",
                                }}
                              >
                                {rel.name}
                              </a>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cross-links */}
          <div
            className="mt-14 p-6 flex gap-4 flex-wrap"
            style={{ background: "rgba(0,240,255,0.04)", border: "1px solid rgba(0,240,255,0.12)", borderRadius: 8 }}
          >
            <span
              className="material-symbols-outlined text-base mt-0.5 flex-shrink-0"
              style={{ color: "#00F0FF" }}
            >
              auto_stories
            </span>
            <div>
              <p
                className="font-body text-sm mb-3"
                style={{ color: "rgba(163,171,189,0.8)" }}
              >
                Ready to go deeper? Explore these resources:
              </p>
              <div className="flex flex-wrap gap-3">
                {[
                  { href: "/learn", label: "Learn Freediving" },
                  { href: "/disciplines", label: "Disciplines" },
                  { href: "/safety", label: "Safety Guide" },
                  { href: "/tools/breathing-tables", label: "Breathing Tables" },
                ].map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="font-label text-xs uppercase tracking-wider px-3 py-1.5 transition-all"
                    style={{
                      background: "rgba(0,240,255,0.08)",
                      color: "#00F0FF",
                      border: "1px solid rgba(0,240,255,0.2)",
                    }}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
