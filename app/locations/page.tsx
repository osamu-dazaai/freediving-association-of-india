import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Best Freediving Locations in India",
  description:
    "Discover the best freediving spots in India — Andaman Islands, Netrani, Lakshadweep, Goa, and more. Depth, visibility, season, and how to get there.",
  keywords: [
    "freediving locations India",
    "freediving Andaman",
    "freediving Netrani Island",
    "freediving Lakshadweep",
    "best freediving spots India",
    "freediving Havelock Island",
    "freediving Pondicherry",
  ],
  alternates: { canonical: "https://www.freedivingassociation.org/locations" },
  openGraph: {
    title: "Best Freediving Locations in India | FAI",
    description:
      "Andamans, Netrani, Lakshadweep, Pondicherry — the complete guide to India's best freediving spots.",
    url: "https://www.freedivingassociation.org/locations",
    type: "article",
  },
};

interface Location {
  name: string;
  key: string; // for calendar lookup
  region: string;
  depth: string;
  visibility: string;
  temperature: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  highlights: string[];
  description: string;
  gettingThere: string;
  tag?: string;
  noGuide?: boolean; // no /locations/<key> detail page exists yet
}

// months: 0=Jan … 11=Dec, true = dive season (good conditions)
const seasonCalendar: Record<string, boolean[]> = {
  andaman:     [true, true, true, true, false, false, false, false, false, false, true, true],
  neil:        [true, true, true, true, false, false, false, false, false, false, true, true],
  bhogwe:      [true, true, true, true, false, false, false, false, false, true,  true, true],
  netrani:     [true, true, true, true, true,  false, false, false, false, true,  true, true],
  lakshadweep: [true, true, true, true, true,  false, false, false, false, true,  true, true],
  pondicherry: [true, true, true, true, false, false, false, false, false, false, false, false],
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const locations: Location[] = [
  {
    name: "Havelock Island (Swaraj Dweep)",
    key: "andaman",
    region: "Andaman & Nicobar Islands",
    depth: "30m+ (wall dives)",
    visibility: "20–30m",
    temperature: "27–30°C",
    level: "Beginner",
    tag: "Most Popular",
    highlights: [
      "Elephant Beach — shallow reef, perfect for beginners",
      "Neill's Cove — wall dive to 30m+",
      "Jahaji Beach — turtle encounters at 10–20m",
      "Multiple AIDA-certified schools on-island",
    ],
    description:
      "Havelock is India's freediving capital. Extraordinarily clear water, warm temperatures year-round, and a thriving community of certified instructors make it the ideal place to take your first breath-hold dive. The coral reefs around Elephant Beach are shallow enough for complete beginners, while the drop-offs near Neill's Cove offer wall dives for advanced students.",
    gettingThere:
      "Fly to Port Blair from Chennai, Kolkata, or Delhi, then take a government ferry or private catamaran (Makruzz, Green Ocean) to Havelock. Ferry takes 1.5–2.5 hours.",
  },
  {
    name: "Neil Island (Shaheed Dweep)",
    key: "neil",
    noGuide: true,
    region: "Andaman & Nicobar Islands",
    depth: "15–30m",
    visibility: "15–25m",
    temperature: "27–30°C",
    level: "Intermediate",
    highlights: [
      "Less crowded than Havelock",
      "Pristine coral gardens in shallow water",
      "Hawksbill turtles, Napoleon wrasse",
      "Natural bridge rock formation snorkelling",
    ],
    description:
      "Neil Island is quieter than Havelock and favoured by freedivers who want more space and less boat traffic. The coral gardens at K-Rock and Bharatpur Beach are in excellent condition, and the visibility is consistently high. Neil is particularly good for freediving photography due to the abundant marine life at medium depths. It sits 40km from Port Blair and is easily combined with a Havelock trip.",
    gettingThere:
      "Ferry from Port Blair (1.5 hours) or from Havelock (45 minutes). Boats run daily in season.",
  },
  {
    name: "Bhogwe (Divers of Vingoria)",
    key: "bhogwe",
    region: "Sindhudurg, Maharashtra",
    depth: "10–25m",
    visibility: "8–18m",
    temperature: "26–29°C",
    level: "Intermediate",
    tag: "Community Hub",
    highlights: [
      "Home of the Divers of Vingoria — one of India's most active freediving communities",
      "Rocky reefs and underwater caves along the Konkan coast",
      "Guitar sharks and rays along the rocky Konkan reefs",
      "Accessible from Mumbai (6 hours) and Goa (2 hours)",
    ],
    description:
      "Bhogwe is a quiet fishing village on the Sindhudurg coast of Maharashtra, and home to the Divers of Vingoria — one of India's most grassroots and dedicated freediving communities. The rocky Konkan coastline features natural reef formations, underwater caves, and seasonal pelagic visitors including rays, guitarfish, and open-water species. It is a genuine local diving culture with none of the commercial tourism of the Andamans, making it ideal for freedivers who want a real community experience.",
    gettingThere:
      "Drive from Goa (approximately 2 hours north via NH66) or from Mumbai (6–7 hours). The nearest railway station is Kudal (20km). Local transport from Kudal to Bhogwe by auto or taxi.",
  },
  {
    name: "Netrani Island",
    key: "netrani",
    region: "Karnataka",
    depth: "25–40m",
    visibility: "15–25m",
    temperature: "26–29°C",
    level: "Intermediate",
    tag: "Whale Sharks",
    highlights: [
      "Regular whale shark and manta ray sightings",
      "Steep drop-offs ideal for depth training",
      "Barracuda, Napoleon wrasse, giant grouper",
      "Only 2.5 hours from Goa",
    ],
    description:
      "Netrani — also called Pigeon Island — is a small uninhabited island off the Karnataka coast and one of India's best-kept diving secrets. The waters feature dramatic underwater topography with steep walls descending past 40m. Whale sharks are commonly sighted from October through March, making Netrani one of the few places in India where freedivers regularly encounter them.",
    gettingThere:
      "Drive or fly to Bhatkal or Murdeshwar (Karnataka). Day-trip boats run from Murdeshwar and Bhatkal jetties — approximately 1.5–2 hours each way.",
  },
  {
    name: "Bangaram & Agatti Atoll",
    key: "lakshadweep",
    region: "Lakshadweep",
    depth: "20–40m (outer atoll)",
    visibility: "25–40m",
    temperature: "28–30°C",
    level: "Intermediate",
    tag: "Crystal Visibility",
    highlights: [
      "Among the highest visibility waters in India",
      "Pristine coral atolls — protected marine area",
      "Spinner dolphins, reef sharks, eagle rays",
      "Zero commercial fishing pressure",
    ],
    description:
      "Lakshadweep is an archipelago of 36 coral atolls in the Arabian Sea, with visibility that rivals the Maldives. The outer reef walls of Bangaram and Agatti drop sharply into deep blue water. Access is tightly controlled by the Indian government to protect the ecosystem, which means the reefs are exceptionally pristine. Entry requires a Lakshadweep entry permit (UT permit), obtainable through registered tour operators.",
    gettingThere:
      "Fly from Kochi to Agatti Island (1 hour). From Agatti, take a boat to Bangaram or other atolls. Entry permits required — book through government-approved operators.",
  },
  {
    name: "Pondicherry (Auroville Coast)",
    key: "pondicherry",
    region: "Tamil Nadu / Puducherry",
    depth: "12–22m",
    visibility: "5–15m",
    temperature: "27–29°C",
    level: "Beginner",
    highlights: [
      "Artificial reef off Auroville coast",
      "Year-round access with calm season Jan–Apr",
      "Easy day trip from Chennai (3 hours)",
      "Strong local freediving training community",
    ],
    description:
      "Pondicherry has a growing freediving scene centred around the artificial reef and rock formations off the Auroville coastline. Visibility varies with season but January to April offers the best conditions. The local diving community is active and welcoming to beginners, and several certified instructors run pool and open-water courses year-round. An excellent option for freedivers based in Chennai or Bangalore.",
    gettingThere:
      "Drive or take a bus from Chennai (3 hours) or Bangalore (5 hours). Dive operators in Pondicherry run morning boat trips.",
  },
];

const levelColor: Record<Location["level"], string> = {
  Beginner: "var(--fai-accent)",
  Intermediate: "var(--color-secondary)",
  Advanced: "#dee8ff",
};

const locationsListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Best Freediving Locations in India",
  description: "Top freediving spots in India with conditions, visibility, and season guides.",
  itemListElement: locations.map((loc, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: loc.name,
    description: loc.description,
    url: `https://freedivingindia.org/locations#${loc.key}`,
  })),
};

export default function LocationsPage() {
  return (
    <>
      <JsonLd data={locationsListSchema} />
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
          Dive Destinations
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
          Best Freediving<br />Locations in India
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          India&apos;s coastline spans 7,500km across the Arabian Sea, Bay of
          Bengal, and Indian Ocean. Here are the finest destinations for
          breath-hold diving — from beginner reefs to advanced wall dives.
        </p>
      </section>

      {/* Seasonal calendar */}
      <section className="px-6 max-w-6xl mx-auto mb-20">
        <h2 className="font-headline text-2xl font-bold text-on-surface mb-6">
          Dive Season at a Glance
        </h2>
        <div
          className="overflow-x-auto"
          style={{
            background: "rgba(0,0,8,0.5)",
            border: "1px solid rgba(var(--fai-accent-rgb),0.1)",
            borderRadius: 10,
            padding: "1.5rem",
          }}
        >
          <table className="w-full" style={{ minWidth: 620, borderCollapse: "separate", borderSpacing: 0 }}>
            <thead>
              <tr>
                <th
                  className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-left pb-4 pr-6"
                  style={{ minWidth: 130 }}
                >
                  Location
                </th>
                {MONTHS.map((m) => (
                  <th
                    key={m}
                    className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant text-center pb-4"
                    style={{ width: 40 }}
                  >
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc.key}>
                  <td className="font-body text-sm text-on-surface py-2 pr-6 whitespace-nowrap">
                    {loc.name.split(" (")[0]}
                  </td>
                  {(seasonCalendar[loc.key] ?? []).map((good, mi) => (
                    <td key={mi} className="text-center py-2">
                      <span
                        style={{
                          display: "inline-block",
                          width: 22,
                          height: 22,
                          borderRadius: 5,
                          background: good
                            ? "rgba(0,200,120,0.85)"
                            : "rgba(255,255,255,0.08)",
                          border: good
                            ? "1px solid rgba(0,240,130,0.3)"
                            : "1px solid rgba(255,255,255,0.06)",
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex gap-6 mt-4">
            <div className="flex items-center gap-2">
              <span
                style={{
                  display: "inline-block",
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: "rgba(0,200,120,0.85)",
                  border: "1px solid rgba(0,240,130,0.3)",
                }}
              />
              <span className="font-body text-xs text-on-surface-variant">Dive season (good conditions)</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                style={{
                  display: "inline-block",
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              />
              <span className="font-body text-xs text-on-surface-variant">Monsoon (not recommended)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick stats */}
      <section className="px-6 max-w-6xl mx-auto mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Destinations", value: "6+" },
            { label: "Best Season", value: "Oct–May" },
            { label: "Max Visibility", value: "40m" },
            { label: "Water Temp", value: "26–30°C" },
          ].map(({ label, value }) => (
            <div key={label} className="glass neon-border p-6 text-center">
              <div className="font-headline text-3xl font-bold mb-1" style={{ color: "var(--fai-accent)" }}>
                {value}
              </div>
              <div className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Location cards */}
      <section className="px-6 max-w-6xl mx-auto mb-24 space-y-8">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-10">
          Dive Destinations
        </h2>
        {locations.map((loc) => (
          <div key={loc.name} className="glass neon-border p-8">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    {loc.name}
                  </h2>
                  {loc.tag && (
                    <span
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                      style={{
                        background: "rgba(var(--fai-accent-rgb),0.1)",
                        border: "1px solid rgba(var(--fai-accent-rgb),0.3)",
                        borderRadius: 4,
                        color: "var(--fai-accent)",
                      }}
                    >
                      {loc.tag}
                    </span>
                  )}
                </div>
                <p className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                  {loc.region}
                </p>
              </div>
              <span
                className="font-label text-xs uppercase tracking-widest px-3 py-1 flex-shrink-0"
                style={{
                  border: `1px solid ${levelColor[loc.level]}40`,
                  color: levelColor[loc.level],
                  borderRadius: 4,
                  background: `${levelColor[loc.level]}0d`,
                }}
              >
                {loc.level}
              </span>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                { icon: "water", label: "Depth", value: loc.depth },
                { icon: "visibility", label: "Visibility", value: loc.visibility },
                { icon: "thermostat", label: "Water Temp", value: loc.temperature },
              ].map(({ icon, label, value }) => (
                <div
                  key={label}
                  className="p-3"
                  style={{
                    background: "rgba(var(--fai-accent-rgb),0.04)",
                    border: "1px solid rgba(var(--fai-accent-rgb),0.08)",
                    borderRadius: 6,
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>
                      {icon}
                    </span>
                    <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                      {label}
                    </span>
                  </div>
                  <div className="font-body text-sm font-medium text-on-surface">{value}</div>
                </div>
              ))}
            </div>

            {/* Description */}
            <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
              {loc.description}
            </p>

            {/* Highlights */}
            <div className="mb-6">
              <h3 className="font-headline text-sm font-bold text-on-surface mb-3">Highlights</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {loc.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span
                      className="material-symbols-outlined text-sm mt-0.5 flex-shrink-0"
                      style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Getting there */}
            <div
              className="p-4 flex items-start gap-3 mb-5"
              style={{
                background: "rgba(var(--fai-accent-rgb),0.03)",
                border: "1px solid rgba(var(--fai-accent-rgb),0.1)",
                borderRadius: 6,
              }}
            >
              <span className="material-symbols-outlined text-base mt-0.5 flex-shrink-0" style={{ color: "var(--color-secondary)" }}>
                directions_boat
              </span>
              <div>
                <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant block mb-1">
                  Getting There
                </span>
                <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                  {loc.gettingThere}
                </p>
              </div>
            </div>
            {!loc.noGuide && <Link
              href={`/locations/${loc.key}`}
              className="font-label text-xs uppercase tracking-wider inline-flex items-center gap-1"
              style={{ color: "var(--fai-accent)" }}
            >
              Full Guide — Dive Sites, Season & Tips
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>}
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="px-6 max-w-4xl mx-auto text-center">
        <div className="glass neon-border p-12" style={{ borderRadius: 12 }}>
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
            Ready to Explore?
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
            Find a certified instructor near your destination, learn the
            disciplines, or connect with freedivers who know these spots.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/directory" className="fai-btn">
              Find an Instructor
            </Link>
            <Link href="/disciplines" className="fai-btn-ghost">
              Freediving Disciplines →
            </Link>
            <Link href="/plan" className="fai-btn-ghost">
              Season Planner →
            </Link>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}
