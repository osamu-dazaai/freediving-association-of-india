import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getNationalRecords, formatHolders, type NationalRecordSet } from "@/lib/records";

export const revalidate = 3600; // match /records: re-read the AIDA sync hourly

export const metadata: Metadata = {
  title: "Freediving Disciplines Explained",
  description:
    "A complete guide to all AIDA freediving disciplines — CWT, CNF, FIM, STA, DNF, DYN, DYNB, CWTB — with Indian national records and what each discipline requires.",
  keywords: [
    "freediving disciplines",
    "CWT freediving",
    "static apnea",
    "dynamic apnea",
    "freediving disciplines explained",
    "AIDA disciplines India",
    "freediving no fins",
  ],
  alternates: { canonical: "https://www.freedivingassociation.org/disciplines" },
  openGraph: {
    title: "Freediving Disciplines Explained | FAI",
    description:
      "Everything you need to know about CWT, CNF, FIM, STA, DNF, DYN, DYNB, and CWTB — with India's national records.",
    url: "https://www.freedivingassociation.org/disciplines",
    type: "article",
  },
};

interface Discipline {
  code: string;
  name: string;
  category: "Depth" | "Pool" | "Variable";
  icon: string;
  description: string;
  technique: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Elite";
  indianRecords: {
    women: { value: string; athlete: string };
    men: { value: string; athlete: string };
  };
  keySkills: string[];
}

const disciplines: Discipline[] = [
  {
    code: "CWT",
    name: "Constant Weight",
    category: "Depth",
    icon: "arrow_downward",
    difficulty: "Intermediate",
    description:
      "The most prestigious depth discipline and the one used in the World Championships. The freediver descends and ascends using fins and/or arm movements, but may not change the weight they carry — no dropping weights, no pulling on the rope. A single stroke on the rope is permitted at the bottom to initiate ascent.",
    technique:
      "Strong monofin or bifin technique is critical. Descent uses a streamlined head-down position; ascent requires active finning or swimming. Mouthfill equalization is essential beyond 30m. Good CWT freedivers have mastered negative buoyancy at depth and positive buoyancy near the surface.",
    indianRecords: {
      women: { value: "45m", athlete: "Archana Thiagarajan" },
      men: { value: "73m", athlete: "Bux Khurana" },
    },
    keySkills: ["Monofin / bifin technique", "Mouthfill equalization", "Freefall phase", "Efficient kick cycle"],
  },
  {
    code: "CNF",
    name: "Constant Weight No-Fins",
    category: "Depth",
    icon: "pool",
    difficulty: "Advanced",
    description:
      "Widely considered the purest form of freediving. No fins, no rope pulling — the diver descends and ascends using only body movement and breaststroke-style arm pulls. CNF demands exceptional technique, relaxation, and physical efficiency. Many regard a 50m CNF dive as equivalent to a 100m+ CWT in terms of physical and mental challenge.",
    technique:
      "The descent relies on a streamlined dolphin undulation or modified breaststroke. Ascent requires powerful pulls through increasingly dense water. Hydrodynamic body position is everything — excess drag at depth is catastrophic. Freediver must be fully comfortable with the mammalian dive reflex and complete relaxation at depth.",
    indianRecords: {
      women: { value: "36m", athlete: "Archana Thiagarajan" },
      men: { value: "45m", athlete: "Bux Khurana" },
    },
    keySkills: ["Body undulation", "Drag minimisation", "Upper body strength", "Full-body relaxation"],
  },
  {
    code: "FIM",
    name: "Free Immersion",
    category: "Depth",
    icon: "south",
    difficulty: "Intermediate",
    description:
      "The diver pulls themselves hand-over-hand down and back up the dive rope, using no fins. FIM is often used for training other disciplines because it conserves leg energy, allows focus on equalization, and gets the diver comfortable at depth. It's also used by athletes recovering from injuries or exploring a new depth target.",
    technique:
      "Efficient hand-over-hand pulling on descent and ascent, with body horizontal to reduce drag. Mask pressure equalization and mouthfill are still required at depth. FIM allows the diver to stop and equalise at any point, making it more accessible than CWT for learning mouthfill technique at new depths.",
    indianRecords: {
      women: { value: "45m", athlete: "Archana Thiagarajan" },
      men: { value: "52m", athlete: "Bux Khurana" },
    },
    keySkills: ["Rope technique", "Equalization focus", "Body positioning", "Arm strength"],
  },
  {
    code: "CWTB",
    name: "Constant Weight Bifins",
    category: "Depth",
    icon: "directions_walk",
    difficulty: "Intermediate",
    description:
      "A depth discipline identical to CWT but specifically using bifins (two separate fins, one on each foot) rather than a monofin. CWTB has its own separate records from CWT. Bifins are more accessible and closer to recreational diving equipment, making this discipline popular with newcomers to competitive freediving.",
    technique:
      "The flutter kick used in CWTB is less hydrodynamically efficient than the dolphin kick of a monofin, but is more natural for most freedivers and easier to master. Head position, arm streamlining, and kick frequency are the main variables. Most entry-level freedivers develop their technique in CWTB before transitioning to monofin.",
    indianRecords: {
      women: { value: "43m", athlete: "Archana Thiagarajan" },
      men: { value: "73m", athlete: "Bux Khurana" },
    },
    keySkills: ["Flutter kick technique", "Streamlining", "Mouthfill basics", "Descent angle"],
  },
  {
    code: "STA",
    name: "Static Apnea",
    category: "Pool",
    icon: "self_improvement",
    difficulty: "Beginner",
    description:
      "The diver floats face-down in a pool, completely still, holding their breath for as long as possible. No movement, no depth — just time. STA tests the limits of human hypoxia tolerance and CO₂ resistance. The world record is over 24 minutes. STA is the discipline most directly linked to breathwork training and mental conditioning.",
    technique:
      "Total body relaxation is the only technique. Diaphragmatic breathing before the attempt, a pre-dive recovery phase, then absolute stillness. The diver must resist the contractions that signal CO₂ buildup without hyperventilating. Mental training — visualization, meditation — is as important as physical conditioning. Top STA athletes train daily for years.",
    indianRecords: {
      women: { value: "04:22", athlete: "Archana Thiagarajan" },
      men: { value: "05:16", athlete: "Akshay Thatte" },
    },
    keySkills: ["Breathwork", "CO₂ tolerance", "Full-body relaxation", "Mental conditioning"],
  },
  {
    code: "DYN",
    name: "Dynamic Apnea",
    category: "Pool",
    icon: "swap_horiz",
    difficulty: "Intermediate",
    description:
      "The diver swims horizontally through the pool underwater for as far as possible on a single breath, using a monofin. DYN is a distance discipline — typically conducted in a 25m or 50m pool. It combines the streamlined technique of CWT with the CO₂ tolerance demanded by STA. World records are well above 300m.",
    technique:
      "Monofin dolphin kick efficiency is paramount. The diver uses a hydrodynamic body position just below the surface. Turn technique at the pool wall is a significant differentiating skill. Pacing — not sprinting — determines whether the diver finishes or surfaces early. Most elite DYN athletes train on CO₂ tables before switching to distance sets.",
    indianRecords: {
      women: { value: "127m", athlete: "Archana Thiagarajan" },
      men: { value: "148m", athlete: "Vachan H U" },
    },
    keySkills: ["Monofin efficiency", "Pool turns", "Pacing strategy", "Streamlined position"],
  },
  {
    code: "DYNB",
    name: "Dynamic Apnea Bifins",
    category: "Pool",
    icon: "linear_scale",
    difficulty: "Beginner",
    description:
      "Identical to DYN but performed with bifins instead of a monofin. DYNB is the most accessible competitive discipline and a natural entry point for anyone transitioning from recreational freediving to competition. The distance records are typically shorter than DYN, but the discipline rewards good kick technique and efficient breathing strategy.",
    technique:
      "A steady, relaxed flutter kick — not fast, but consistent. The diver maintains a shallow depth (0.5–1m below the surface) to avoid pressure losses. Good wall turns and a calm, unhurried pace outperform speed-focused attempts. DYNB is excellent for building CO₂ tolerance tables in a training context.",
    indianRecords: {
      women: { value: "137m", athlete: "Archana Thiagarajan" },
      men: { value: "153m", athlete: "Vachan H U" },
    },
    keySkills: ["Flutter kick consistency", "Relaxed pace", "Shallow depth", "CO₂ tolerance"],
  },
  {
    code: "DNF",
    name: "Dynamic No-Fins",
    category: "Pool",
    icon: "waves",
    difficulty: "Advanced",
    description:
      "The diver swims horizontally through the pool underwater for maximum distance using only breaststroke — no fins of any kind. DNF is one of the most physically demanding disciplines. The energy cost of swimming without fins is high, and maintaining a horizontal position and streamlined pull requires significant upper body conditioning.",
    technique:
      "A wide, powerful breaststroke with a tight glide phase. Body position must be horizontal — any downward angle wastes distance. Glide duration after each stroke is a critical decision: too long and momentum dies, too short and oxygen burns too fast. Elite DNF freedivers typically complete 10–14 strokes per length at competition pace.",
    indianRecords: {
      women: { value: "94m", athlete: "Archana Thiagarajan" },
      men: { value: "112m", athlete: "Harshvardhan Jhaveri" },
    },
    keySkills: ["Breaststroke technique", "Glide phase timing", "Upper body power", "Body position"],
  },
];

const difficultyColor: Record<Discipline["difficulty"], string> = {
  Beginner: "var(--fai-accent)",
  Intermediate: "var(--color-secondary)",
  Advanced: "#dee8ff",
  Elite: "#a3abbd",
};

const categoryBg: Record<Discipline["category"], string> = {
  Depth: "rgba(var(--fai-accent-rgb),0.06)",
  Pool: "rgba(101,175,255,0.06)",
  Variable: "rgba(222,232,255,0.06)",
};

const disciplinesSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Freediving Disciplines Explained",
  description: "All AIDA freediving disciplines — depth, pool, and variable weight — with Indian national records.",
  itemListElement: disciplines.map((d, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: d.name,
    description: d.description,
    url: `https://freedivingindia.org/disciplines#${d.code.toLowerCase()}`,
  })),
};

// The national-record figures below are a fallback only. The live numbers come
// from `national_records`, which scripts/sync-aida.mjs fills from AIDA
// International — AIDA is the authority on who holds what, so nothing on this
// page should hardcode a mark that the sync already owns.
function recordsLookup(set: NationalRecordSet) {
  const index = new Map<string, { value: string; athlete: string }>();
  for (const r of [...set.men, ...set.women]) {
    index.set(`${r.discipline}-${r.gender}`, {
      value: r.result,
      athlete: formatHolders(r.holders),
    });
  }
  // Falls back to the bundled figure when AIDA lists no mark for a
  // discipline/gender, so a gap upstream shows the last known value rather
  // than an empty cell.
  return (d: Discipline, gender: "men" | "women") =>
    index.get(`${d.code}-${gender === "men" ? "male" : "female"}`) ??
    d.indianRecords[gender];
}

export default async function DisciplinesPage() {
  const depthDisciplines = disciplines.filter((d) => d.category === "Depth");
  const poolDisciplines = disciplines.filter((d) => d.category === "Pool");
  const recordFor = recordsLookup(await getNationalRecords());

  return (
    <>
      <JsonLd data={disciplinesSchema} />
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
          AIDA Disciplines
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
          Freediving<br />Disciplines
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          Competitive freediving is organised into eight disciplines by AIDA
          International — four depth events and four pool events. Each tests a
          different facet of breath-hold performance.
        </p>
      </section>

      {/* Depth disciplines */}
      <section className="px-6 max-w-6xl mx-auto mb-16">
        <div className="flex items-center gap-3 mb-8">
          <span
            className="material-symbols-outlined text-2xl"
            style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
          >
            water
          </span>
          <h2 className="font-headline text-3xl font-bold text-on-surface">
            Depth Disciplines
          </h2>
        </div>
        <p className="font-body text-on-surface-variant mb-10 max-w-2xl">
          Depth disciplines measure how deep a freediver can descend and return
          in open water on a single breath, along a vertical guide rope.
        </p>
        <div className="space-y-6">
          {depthDisciplines.map((d) => (
            <DisciplineCard key={d.code} discipline={d} categoryBg={categoryBg} difficultyColor={difficultyColor} />
          ))}
        </div>
      </section>

      {/* Pool disciplines */}
      <section className="px-6 max-w-6xl mx-auto mb-24">
        <div className="flex items-center gap-3 mb-8">
          <span
            className="material-symbols-outlined text-2xl"
            style={{ color: "var(--color-secondary)", fontVariationSettings: "'FILL' 1" }}
          >
            pool
          </span>
          <h2 className="font-headline text-3xl font-bold text-on-surface">
            Pool Disciplines
          </h2>
        </div>
        <p className="font-body text-on-surface-variant mb-10 max-w-2xl">
          Pool disciplines are conducted in a standard swimming pool and measure
          either maximum time (STA) or maximum distance (DYN, DYNB, DNF) on a
          single breath.
        </p>
        <div className="space-y-6">
          {poolDisciplines.map((d) => (
            <DisciplineCard key={d.code} discipline={d} categoryBg={categoryBg} difficultyColor={difficultyColor} />
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="px-6 max-w-6xl mx-auto mb-24 overflow-x-auto">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">
          Indian National Records at a Glance
        </h2>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}>
              {["Discipline", "Category", "Women", "Men"].map((h) => (
                <th
                  key={h}
                  className="font-label text-xs uppercase tracking-wider text-on-surface-variant pb-3 pr-6"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {disciplines.map((d) => (
              <tr
                key={d.code}
                style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
              >
                <td className="py-3 pr-6">
                  <span className="font-headline text-sm font-bold text-on-surface">
                    {d.code}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant ml-2">
                    {d.name}
                  </span>
                </td>
                <td className="py-3 pr-6">
                  <span
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
                    style={{
                      background: d.category === "Depth" ? "rgba(var(--fai-accent-rgb),0.07)" : "rgba(101,175,255,0.07)",
                      border: d.category === "Depth" ? "1px solid rgba(var(--fai-accent-rgb),0.2)" : "1px solid rgba(101,175,255,0.2)",
                      color: d.category === "Depth" ? "var(--fai-accent)" : "var(--color-secondary)",
                      borderRadius: 3,
                    }}
                  >
                    {d.category}
                  </span>
                </td>
                <td className="py-3 pr-6">
                  <span className="font-body text-sm text-on-surface font-medium">
                    {recordFor(d, "women").value}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant ml-1">
                    {recordFor(d, "women").athlete}
                  </span>
                </td>
                <td className="py-3 pr-6">
                  <span className="font-body text-sm text-on-surface font-medium">
                    {recordFor(d, "men").value}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant ml-1">
                    {recordFor(d, "men").athlete}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* CTA */}
      <section className="px-6 max-w-4xl mx-auto text-center">
        <div className="glass neon-border p-12" style={{ borderRadius: 12 }}>
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
            Start Competing
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
            Join the FAI community leaderboard, find a certified instructor to
            train a specific discipline, or learn to freedive from scratch.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/community/leaderboard" className="fai-btn">
              View Leaderboard
            </Link>
            <Link href="/learn" className="fai-btn-ghost">
              Beginner&apos;s Guide →
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}

function DisciplineCard({
  discipline: d,
  categoryBg,
  difficultyColor,
}: {
  discipline: Discipline;
  categoryBg: Record<string, string>;
  difficultyColor: Record<string, string>;
}) {
  return (
    <div
      className="glass neon-border p-8"
      style={{ background: categoryBg[d.category] }}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span
              className="font-headline text-4xl font-bold"
              style={{ color: "var(--fai-accent)" }}
            >
              {d.code}
            </span>
            <h3 className="font-headline text-xl font-bold text-on-surface">
              {d.name}
            </h3>
          </div>
          <span
            className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant"
          >
            {d.category} discipline
          </span>
        </div>
        <span
          className="font-label text-xs uppercase tracking-widest px-3 py-1 flex-shrink-0"
          style={{
            border: `1px solid ${difficultyColor[d.difficulty]}40`,
            color: difficultyColor[d.difficulty],
            borderRadius: 4,
            background: `${difficultyColor[d.difficulty]}0d`,
          }}
        >
          {d.difficulty}
        </span>
      </div>

      {/* Description */}
      <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-5">
        {d.description}
      </p>

      {/* Technique */}
      <div
        className="p-4 mb-6"
        style={{
          background: "rgba(0,0,8,0.3)",
          border: "1px solid rgba(var(--fai-accent-rgb),0.08)",
          borderRadius: 6,
        }}
      >
        <h4 className="font-headline text-sm font-bold text-on-surface mb-2">
          Technique
        </h4>
        <p className="font-body text-xs text-on-surface-variant leading-relaxed">
          {d.technique}
        </p>
      </div>

      {/* Two-col: records + key skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Indian records */}
        <div>
          <h4 className="font-headline text-sm font-bold text-on-surface mb-3">
            Indian National Records
          </h4>
          <div className="space-y-2">
            {[
              { label: "Women", rec: d.indianRecords.women },
              { label: "Men", rec: d.indianRecords.men },
            ].map(({ label, rec }) => (
              <div
                key={label}
                className="flex items-center justify-between p-3"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.04)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.08)",
                  borderRadius: 5,
                }}
              >
                <span className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                  {label}
                </span>
                <div className="text-right">
                  <span
                    className="font-headline text-base font-bold"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {rec.value}
                  </span>
                  <span className="font-body text-xs text-on-surface-variant ml-2">
                    {rec.athlete}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key skills */}
        <div>
          <h4 className="font-headline text-sm font-bold text-on-surface mb-3">
            Key Skills
          </h4>
          <ul className="space-y-2">
            {d.keySkills.map((skill) => (
              <li key={skill} className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-sm flex-shrink-0"
                  style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                >
                  arrow_right
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  {skill}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
