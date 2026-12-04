import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Spearfishing in India — Laws, Ethics & Techniques | FAI",
  description:
    "Complete guide to spearfishing in India: Wildlife Protection Act regulations, protected species, ethical practices, gear guide, techniques, and the best legal spots.",
  keywords: [
    "spearfishing India",
    "spearfishing laws India",
    "spearfishing Andaman",
    "spearfishing Lakshadweep",
    "freediving spearfishing India",
    "speargun India",
    "ethical spearfishing",
    "spearfishing regulations India",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/spearfishing" },
  openGraph: {
    title: "Spearfishing in India — Laws, Ethics & Techniques | FAI",
    description:
      "Know the laws, respect the ecosystem, and dive with confidence. The complete Indian spearfishing guide.",
    url: "https://freedivingindia.org/learn/spearfishing",
    type: "article",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Spearfishing in India — Laws, Ethics & Techniques",
  description:
    "Complete guide to spearfishing in India: Wildlife Protection Act regulations, protected species, ethical practices, gear guide, and techniques.",
  url: "https://freedivingindia.org/learn/spearfishing",
  author: { "@type": "Organization", name: "Freediving Association of India" },
  publisher: { "@type": "Organization", name: "Freediving Association of India", url: "https://freedivingindia.org" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is spearfishing legal in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Spearfishing is legal in India for non-protected species in designated areas. However, it is banned in national marine parks (e.g., Gulf of Mannar, Wandoor in Andaman), near coral reefs, and for all species listed under the Wildlife Protection Act 1972. State-level permits may also be required.",
      },
    },
    {
      "@type": "Question",
      name: "Can I spearfish in the Andaman Islands?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Spearfishing is prohibited in the Mahatma Gandhi Marine National Park (Wandoor) and all protected reef areas. Some open-water areas outside national park boundaries may permit it. Always check with the Andaman Forest Department before diving.",
      },
    },
    {
      "@type": "Question",
      name: "What species are protected from spearfishing in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "All marine species listed under the Wildlife Protection Act 1972 are fully protected. This includes all sea turtles, dugongs, whale sharks, Napoleon wrasse, all sharks and rays in most jurisdictions, and groupers in many areas. Corals and their associated species are also strictly protected.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need a licence for spearfishing in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Requirements vary by state. Some coastal states require a fishing licence for any marine harvest. Contact the local fisheries department or harbour office before spearfishing. Always carry your freediving certification card as proof of training.",
      },
    },
    {
      "@type": "Question",
      name: "What speargun is best for beginners in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For beginners, a 75–90cm band-powered speargun or a pole spear is ideal. Pole spears are simpler, safer, and more sustainable — they limit the fish you can target by range, encouraging ethical practice. Spearguns should only be used after completing a spearfishing safety course.",
      },
    },
    {
      "@type": "Question",
      name: "Is scuba spearfishing allowed in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Scuba spearfishing is illegal in most jurisdictions in India, and globally considered unethical by most conservation bodies. Freediving (breath-hold) is the accepted method for ethical spearfishing.",
      },
    },
    {
      "@type": "Question",
      name: "What fish can I legally target while spearfishing in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Common legal targets include yellowfin trevally, barracuda (outside protected areas), mullet, snapper, and squid in season. Always check local regulations, as fish subject to size and bag limits vary by state and season.",
      },
    },
    {
      "@type": "Question",
      name: "Is spearfishing allowed in Lakshadweep?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Lakshadweep has extensive coral reef protections and very strict environmental regulations. Spearfishing in the lagoon or reef areas is effectively prohibited. Some open-ocean areas may be legal, but permits and local guidance are essential.",
      },
    },
  ],
};

const protectedSpecies = [
  { name: "All Sea Turtles", reason: "Schedule I, Wildlife Protection Act" },
  { name: "Whale Shark", reason: "Schedule I, IUCN Endangered" },
  { name: "Dugong", reason: "Schedule I, critically endangered in India" },
  { name: "Napoleon Wrasse (Humphead Wrasse)", reason: "CITES Appendix II, protected in many zones" },
  { name: "All Shark & Ray Species", reason: "Protected under state fisheries acts in most regions" },
  { name: "Groupers (most species)", reason: "Size limits apply; Nassau grouper fully protected" },
  { name: "Seahorses", reason: "Schedule I, Wildlife Protection Act" },
  { name: "All Corals", reason: "Coral reefs fully protected — fishing in reef zones prohibited" },
];

const gearItems = [
  {
    name: "Pole Spear",
    desc: "1.5–2m fibreglass or carbon pole with a paralyser or trident tip. Ideal for beginners — limited range enforces selective targeting.",
    best: "Beginners, shallow reef fish",
    cost: "₹2,000–₹8,000",
  },
  {
    name: "Band Speargun (75–90cm)",
    desc: "Compact rubber band-powered speargun. Good for close-range work inside 3–4m. Less power means less risk of wounding and losing fish.",
    best: "Intermediate freedivers, open water",
    cost: "₹8,000–₹18,000",
  },
  {
    name: "Band Speargun (100–120cm)",
    desc: "Mid-length gun for open water pelagics (trevally, barracuda). Requires accurate breath-hold depth and precise shot placement.",
    best: "Experienced spearos, 10–25m depth",
    cost: "₹15,000–₹35,000",
  },
  {
    name: "Float Line & SMB",
    desc: "10–20m float line attached to your gun buoy. Essential safety equipment — keeps you visible to boats and allows a struggling fish to tire.",
    best: "All spearfishing (non-negotiable)",
    cost: "₹2,000–₹6,000",
  },
  {
    name: "Gloves & Booties",
    desc: "Protect hands from coral abrasion and fish spines. 2–3mm neoprene. Also reduces heat loss on longer sessions.",
    best: "All conditions",
    cost: "₹800–₹2,500",
  },
  {
    name: "Stringer / Fish Bag",
    desc: "Clip your catch to a float rather than your body — never hang fish on your weightbelt or BCD. Avoids attracting sharks to your person.",
    best: "All spearfishing (safety rule)",
    cost: "₹500–₹1,500",
  },
];

const techniques = [
  {
    title: "Ambush / Lie in Wait",
    desc: "Descend, equalise fully, then remain motionless near the seafloor or a structure. Fish are far less startled by a still diver than one moving. Patience is the most important skill.",
    level: "Beginner",
    levelColor: "#22c55e",
  },
  {
    title: "Stalking",
    desc: "Slow-approach technique — move at 45° angles toward the fish rather than head-on. Avoid direct eye contact with the fish (they perceive predatory gaze). Stop and hover when the fish looks toward you.",
    level: "Intermediate",
    levelColor: "#f59e0b",
  },
  {
    title: "Burley / Chumming (Ethical Use)",
    desc: "Placing small amounts of crushed sea urchin or similar near a structure to draw fish close. Use only species-appropriate chum and never create surface slicks that attract dangerous predators.",
    level: "Intermediate",
    levelColor: "#f59e0b",
  },
  {
    title: "Blue Water Hunting",
    desc: "Open-ocean diving targeting pelagic species — yellowfin tuna, mahimahi, wahoo. Requires a boat, current management skill, and very deep breath-holds (20–40m). Never attempt alone.",
    level: "Advanced",
    levelColor: "#ff716c",
  },
];

const safetyRules = [
  "Never spearfish alone — always dive with a buddy on the surface",
  "Attach a dive flag (blue-and-white) to your float — boats must give way by 60m",
  "Never load your speargun on the surface or point it at another person",
  "Store loaded spearguns in a rod bag during travel",
  "Always carry your catch on a stringer float, not on your body",
  "If a shark approaches, hold your catch on the stringer between you and the shark, then exit calmly",
  "Know and obey all local no-take zones — photographing protected species is far more rewarding",
  "Take only what you will eat — one fish per session is a good ethical limit",
];

export default function SpearfishingPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={articleJsonLd} />
      <JsonLd data={faqJsonLd} />

      {/* Header */}
      <div className="mb-16">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
          Learn · Spearfishing
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          Spearfishing in India
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Know the laws, respect the ecosystem, and hunt with skill. The complete guide to
          spearfishing in Indian waters — from legal framework to first fish.
        </p>
      </div>

      {/* Legal Warning Banner */}
      <div
        className="p-6 rounded-xl mb-14 flex gap-4 items-start"
        style={{ background: "rgba(255,113,108,0.08)", border: "1px solid rgba(255,113,108,0.3)" }}
      >
        <span className="material-symbols-outlined text-2xl flex-shrink-0 mt-0.5" style={{ color: "#ff716c" }}>
          gavel
        </span>
        <div>
          <p className="font-label text-xs uppercase tracking-wider mb-1" style={{ color: "#ff716c" }}>
            Legal Notice
          </p>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            Spearfishing regulations in India vary by state, zone, and species. Violations carry heavy fines and potential imprisonment under the Wildlife Protection Act 1972. Always verify local rules with the fisheries department or harbour master before entering the water.{" "}
            <strong className="text-on-surface">FAI does not condone illegal fishing of any kind.</strong>
          </p>
        </div>
      </div>

      {/* Section 1: Legal Framework */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          1. Legal Framework in India
        </h2>
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="p-6 rounded-xl" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">Wildlife Protection Act 1972</h3>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              The primary federal law protecting marine species in India. Schedule I and II list species
              that cannot be hunted, collected, or harassed under any circumstances. Penalties range from
              ₹10,000 to ₹25 lakh and up to 7 years imprisonment for repeat offences.
            </p>
          </div>
          <div className="p-6 rounded-xl" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">Marine Protected Areas (MPAs)</h3>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              India has 31+ marine protected areas where all fishing including spearfishing is
              prohibited. Key examples: Mahatma Gandhi Marine National Park (Andaman), Gulf of Mannar
              Marine National Park (Tamil Nadu), Malvan Marine Sanctuary (Maharashtra), Gahirmatha
              (Odisha).
            </p>
          </div>
          <div className="p-6 rounded-xl" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">State Fisheries Acts</h3>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              Each coastal state has its own Marine Fishing Regulation Act with size limits, seasonal
              closures, and gear restrictions. Kerala, Karnataka, Goa, Maharashtra, Tamil Nadu, and
              Andaman & Nicobar all have distinct rules. Contact the state fisheries department for
              the most current information.
            </p>
          </div>
          <div className="p-6 rounded-xl" style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">Scuba Spearfishing</h3>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              Spearfishing using scuba equipment is{" "}
              <strong className="text-on-surface">illegal in most Indian states</strong> and is
              universally considered unethical in the global spearfishing community. All ethical
              spearfishing in India must be done on breath-hold.
            </p>
          </div>
        </div>

        <h3 className="font-headline text-2xl font-bold text-on-surface mb-4">
          Fully Protected Species — Never Target These
        </h3>
        <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(255,113,108,0.15)" }}>
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ background: "rgba(255,113,108,0.08)" }}>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Species</th>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Why Protected</th>
              </tr>
            </thead>
            <tbody>
              {protectedSpecies.map((sp, i) => (
                <tr key={sp.name} style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : undefined }}>
                  <td className="px-5 py-4 text-on-surface font-medium">{sp.name}</td>
                  <td className="px-5 py-4 text-on-surface-variant">{sp.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Ethics */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          2. Ethical Guidelines
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            {
              icon: "one_k",
              title: "One Shot, One Fish Rule",
              body: "Never take a shot unless you are confident of a clean kill. A wounded fish that escapes suffers and may die without being harvested. Practise your shooting accuracy on targets before entering the water.",
            },
            {
              icon: "scale",
              title: "Size & Bag Limits",
              body: "Take only mature fish — immature fish haven't had the chance to reproduce. A general rule: only target fish above 30cm for most reef species. Never fill a cooler; take only what you will eat within 24 hours.",
            },
            {
              icon: "eco",
              title: "Reef & Habitat Respect",
              body: "Never rest your speargun or float on living coral. Never chase fish into their cleaning stations or spawning aggregations. Avoid drilling into rocks or structures to extract sheltering fish.",
            },
            {
              icon: "sports_soccer",
              title: "No Invasive Species Exceptions",
              body: "Lionfish are an invasive species in some Indian Ocean regions and can be culled without size limits. In contrast, removing native predators disrupts reef ecology — identify before shooting.",
            },
            {
              icon: "share",
              title: "Report Violations",
              body: "If you witness illegal spearfishing — especially of protected species — report it to the coastal police or local fisheries office. Photographs as evidence are valuable.",
            },
            {
              icon: "favorite",
              title: "Photograph First",
              body: "Consider underwater photography as an alternative. A great photo of a Napoleon wrasse is more rewarding and infinitely more sustainable than taking it.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 rounded-xl"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span className="material-symbols-outlined text-2xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                {item.icon}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{item.title}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Gear */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-2">
          3. Gear Overview
        </h2>
        <p className="font-body text-on-surface-variant mb-8 text-sm">
          Invest in quality safety equipment first; upgrade your gun last.
        </p>
        <div className="space-y-4">
          {gearItems.map((item) => (
            <div
              key={item.name}
              className="p-6 rounded-xl grid md:grid-cols-[1fr_auto_auto] gap-4 items-start"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{item.name}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
              </div>
              <div className="text-right md:text-center whitespace-nowrap">
                <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Best For</div>
                <div className="font-body text-xs text-on-surface">{item.best}</div>
              </div>
              <div className="text-right whitespace-nowrap">
                <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mb-1">Est. Cost</div>
                <div className="font-body text-sm font-medium" style={{ color: "var(--fai-accent)" }}>{item.cost}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Technique */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          4. Hunting Techniques
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {techniques.map((t) => (
            <div
              key={t.title}
              className="p-6 rounded-xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1 rounded"
                  style={{ background: `${withAlpha(t.levelColor, "15")}`, color: t.levelColor, border: `1px solid ${withAlpha(t.levelColor, "30")}` }}
                >
                  {t.level}
                </span>
                <h3 className="font-headline text-lg font-bold text-on-surface">{t.title}</h3>
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Locations */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          5. Best Locations in India
        </h2>
        <div className="space-y-4">
          {[
            {
              name: "Andaman Islands (Open Water Zones)",
              status: "Permitted with caution",
              statusColor: "#f59e0b",
              notes: "Large MPAs prohibit most reef areas. Open ocean around some outer islands is legal — check with Forest Department. Good targets: barracuda, trevally, squid.",
            },
            {
              name: "Bhogwe / Tarkarli, Maharashtra",
              status: "Check local rules",
              statusColor: "#f59e0b",
              notes: "Outside the Malvan Marine Sanctuary, some areas may permit spearfishing. The cooler, visibility-variable water (3–8m) makes it challenging but fish populations are healthy.",
            },
            {
              name: "Netrani Island, Karnataka",
              status: "Restricted",
              statusColor: "#ff716c",
              notes: "Netrani is a designated marine sanctuary. All fishing and spearfishing is prohibited. Snorkelling and freediving for sightseeing only. Heavy whale shark and leopard shark presence.",
            },
            {
              name: "Lakshadweep",
              status: "Effectively prohibited",
              statusColor: "#ff716c",
              notes: "Extensive coral reef protections and Union Territory regulations make legal spearfishing in Lakshadweep extremely difficult. Treat this as a no-take zone.",
            },
            {
              name: "Pondicherry (Open Coast)",
              status: "State fishing licence required",
              statusColor: "#22c55e",
              notes: "The rocky reefs along the Tamil Nadu/Pondicherry coast outside designated protected areas allow recreational fishing with a licence. Visibility 3–10m; snapper and barracuda present.",
            },
          ].map((loc) => (
            <div
              key={loc.name}
              className="p-6 rounded-xl flex flex-col md:flex-row md:items-start gap-4"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h3 className="font-headline text-lg font-bold text-on-surface">{loc.name}</h3>
                  <span
                    className="font-label text-[10px] uppercase tracking-wider px-2 py-1 rounded"
                    style={{ background: `${withAlpha(loc.statusColor, "15")}`, color: loc.statusColor, border: `1px solid ${withAlpha(loc.statusColor, "30")}` }}
                  >
                    {loc.status}
                  </span>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{loc.notes}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: Safety Rules */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          6. Safety Rules
        </h2>
        <div
          className="p-7 rounded-xl"
          style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
        >
          <ul className="space-y-3">
            {safetyRules.map((rule) => (
              <li key={rule} className="flex items-start gap-3 font-body text-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-base flex-shrink-0 mt-0.5" style={{ color: "var(--fai-accent)" }}>
                  check_circle
                </span>
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 7: Target Species */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          7. Common Legal Targets — Species ID
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { name: "Yellowfin Trevally (Caranx ignobilis)", id: "Dark blue-green back, yellow fins, large forked tail. Fast open-water fish. Best taken at 10–20m in open water.", size: "Min. 35cm recommended", icon: "🐟" },
            { name: "Great Barracuda (Sphyraena barracuda)", id: "Long silver body, dark stripes, prominent teeth. Often solitary near reef edges. Caution: may contain ciguatoxin in reef areas.", size: "Min. 50cm recommended", icon: "🐠" },
            { name: "Mullet (Mugil cephalus)", id: "Silvery torpedo-shaped fish near the surface, often in schools near river mouths and estuaries. Easy beginner target with a pole spear.", size: "Min. 25cm", icon: "🐟" },
            { name: "Mangrove Red Snapper (Lutjanus argentimaculatus)", id: "Reddish-pink body, pointed snout. Found near structures and overhangs. Excellent eating. Check for local size limits.", size: "Min. 30cm recommended", icon: "🐠" },
            { name: "Indian Squid (Uroteuthis duvaucelii)", id: "Short reddish-brown squid abundant in coastal Indian waters. Pole spear or trident tip is most effective. Night diving yields best results.", size: "Any size, sustainable", icon: "🦑" },
            { name: "Queenfish (Scomberoides commersonnianus)", id: "Elongated silver fish with dark spots on the upper body. Fast, surface-oriented. Common in estuaries and near river mouths.", size: "Min. 40cm recommended", icon: "🐟" },
          ].map((sp) => (
            <div
              key={sp.name}
              className="p-5 rounded-xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <div className="text-3xl mb-3">{sp.icon}</div>
              <h3 className="font-headline text-base font-bold text-on-surface mb-2 italic">{sp.name}</h3>
              <p className="font-body text-xs text-on-surface-variant leading-relaxed mb-3">{sp.id}</p>
              <div className="font-label text-[10px] uppercase tracking-wider" style={{ color: "#22c55e" }}>
                Size guide: {sp.size}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqJsonLd.mainEntity.map((q) => (
            <div
              key={q.name}
              className="p-6 rounded-xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <h3 className="font-headline text-base font-bold text-on-surface mb-2">{q.name}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {q.acceptedAnswer.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        className="p-8 rounded-xl text-center"
        style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
      >
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-3">
          Build Your Freediving Foundation First
        </h2>
        <p className="font-body text-on-surface-variant text-sm mb-6 max-w-md mx-auto">
          Safe spearfishing requires solid breath-hold technique. An AIDA 2★ course is the recommended
          minimum before entering the water with a speargun.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/courses" className="fai-btn">Browse Courses</Link>
          <Link href="/safety" className="fai-btn-ghost">Safety Guide</Link>
          <Link href="/learn" className="fai-btn-ghost">Learn Hub</Link>
        </div>
      </section>
    </main>
  );
}
