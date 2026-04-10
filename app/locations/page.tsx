import type { Metadata } from "next";
import Link from "next/link";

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
    "freediving Goa",
    "freediving Havelock Island",
  ],
  alternates: { canonical: "https://www.freedivingassociation.org/locations" },
  openGraph: {
    title: "Best Freediving Locations in India | FAI",
    description:
      "Andamans, Netrani, Lakshadweep, Goa — the complete guide to India's best freediving spots.",
    url: "https://www.freedivingassociation.org/locations",
    type: "article",
  },
};

interface Location {
  name: string;
  region: string;
  depth: string;
  visibility: string;
  season: string;
  temperature: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  highlights: string[];
  description: string;
  gettingThere: string;
  tag?: string;
}

const locations: Location[] = [
  {
    name: "Havelock Island (Swaraj Dweep)",
    region: "Andaman & Nicobar Islands",
    depth: "30m+ (wall dives)",
    visibility: "20–30m",
    season: "October – May",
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
    name: "Netrani Island",
    region: "Karnataka",
    depth: "25–40m",
    visibility: "15–25m",
    season: "October – April",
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
    region: "Lakshadweep",
    depth: "20–40m (outer atoll)",
    visibility: "25–40m",
    season: "October – April",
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
      "Lakshadweep is an archipelago of 36 coral atolls in the Arabian Sea, with visibility that rivals the Maldives. The outer reef walls of Bangaram and Agatti drop sharply into deep blue water. Access is tightly controlled by the Indian government to protect the ecosystem, which means the reefs are exceptionally pristine. Spinner dolphins are year-round residents. Entry requires a Lakshadweep entry permit (UT permit), obtainable through registered tour operators.",
    gettingThere:
      "Fly from Kochi to Agatti Island (1 hour). From Agatti, take a boat to Bangaram or other atolls. Entry permits required — book through government-approved operators.",
  },
  {
    name: "Grande Island",
    region: "Goa",
    depth: "12–28m",
    visibility: "8–20m",
    season: "October – March",
    temperature: "26–29°C",
    level: "Beginner",
    highlights: [
      "Accessible from North and South Goa",
      "Multiple dive sites in one trip",
      "Sea horses, frogfish, moray eels",
      "Combine with Portugal-era shipwreck exploration",
    ],
    description:
      "Grande Island sits off the coast of Goa and offers several accessible dive sites within a short boat ride. Visibility is lower than the Andamans but the diversity of marine life — sea horses, frogfish, lionfish — rewards patient observation. The Suzy's Wreck site is a unique draw. Goa is India's most accessible freediving destination for travellers from Mumbai and the north, with multiple operators offering day-trip packages.",
    gettingThere:
      "Fly into Goa (Dabolim or Mopa airport). Dive operators run day trips from Panaji, Candolim, and South Goa. Approximately 45 minutes by speedboat.",
  },
  {
    name: "Pondicherry (Auroville Coast)",
    region: "Tamil Nadu / Puducherry",
    depth: "12–22m",
    visibility: "5–15m",
    season: "January – April",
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
  {
    name: "Neil Island (Shaheed Dweep)",
    region: "Andaman & Nicobar Islands",
    depth: "15–30m",
    visibility: "15–25m",
    season: "October – May",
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
];

const levelColor: Record<Location["level"], string> = {
  Beginner: "#00F0FF",
  Intermediate: "#65afff",
  Advanced: "#dee8ff",
};

export default function LocationsPage() {
  return (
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
          Dive Destinations
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter text-on-surface mb-6 leading-none">
          Best Freediving<br />Locations in India
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          India's coastline spans 7,500km across the Arabian Sea, Bay of
          Bengal, and Indian Ocean. Here are the finest destinations for
          breath-hold diving — from beginner reefs to advanced wall dives.
        </p>
      </section>

      {/* Quick overview */}
      <section className="px-6 max-w-6xl mx-auto mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Destinations", value: "6+" },
            { label: "Best Season", value: "Oct–May" },
            { label: "Max Visibility", value: "40m" },
            { label: "Water Temp", value: "26–30°C" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="glass neon-border p-6 text-center"
            >
              <div
                className="font-headline text-3xl font-black mb-1"
                style={{ color: "#00F0FF" }}
              >
                {value}
              </div>
              <div className="font-label text-xs uppercase tracking-wider text-on-surface-variant">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Locations */}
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
                  <h2
                    className="font-headline text-2xl font-bold text-on-surface"
                  >
                    {loc.name}
                  </h2>
                  {loc.tag && (
                    <span
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                      style={{
                        background: "rgba(0,240,255,0.1)",
                        border: "1px solid rgba(0,240,255,0.3)",
                        borderRadius: 4,
                        color: "#00F0FF",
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { icon: "water", label: "Depth", value: loc.depth },
                { icon: "visibility", label: "Visibility", value: loc.visibility },
                { icon: "calendar_month", label: "Best Season", value: loc.season },
                { icon: "thermostat", label: "Water Temp", value: loc.temperature },
              ].map(({ icon, label, value }) => (
                <div
                  key={label}
                  className="p-3"
                  style={{
                    background: "rgba(0,240,255,0.04)",
                    border: "1px solid rgba(0,240,255,0.08)",
                    borderRadius: 6,
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="material-symbols-outlined text-sm"
                      style={{ color: "#00F0FF" }}
                    >
                      {icon}
                    </span>
                    <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                      {label}
                    </span>
                  </div>
                  <div className="font-body text-sm font-medium text-on-surface">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
              {loc.description}
            </p>

            {/* Highlights */}
            <div className="mb-6">
              <h3 className="font-headline text-sm font-bold text-on-surface mb-3">
                Highlights
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {loc.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <span
                      className="material-symbols-outlined text-sm mt-0.5 flex-shrink-0"
                      style={{ color: "#00F0FF", fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {h}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Getting there */}
            <div
              className="p-4 flex items-start gap-3"
              style={{
                background: "rgba(0,240,255,0.03)",
                border: "1px solid rgba(0,240,255,0.1)",
                borderRadius: 6,
              }}
            >
              <span
                className="material-symbols-outlined text-base mt-0.5 flex-shrink-0"
                style={{ color: "#65afff" }}
              >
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
          </div>
        ))}
      </section>

      {/* Seasonal guide */}
      <section className="px-6 max-w-5xl mx-auto mb-24">
        <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">
          When to Go
        </h2>
        <p className="font-body text-on-surface-variant mb-8 leading-relaxed max-w-2xl">
          India's diving season is governed by the monsoon. The northeast and
          southwest monsoons affect different coasts at different times.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              season: "October – May",
              label: "Prime Season",
              color: "#00F0FF",
              description:
                "The main freediving window for all destinations. October sees warm post-monsoon water, January–March brings peak visibility in the Andamans. Book accommodation early for Havelock in December–January.",
            },
            {
              season: "June – September",
              label: "Monsoon",
              color: "#ff716c",
              description:
                "Southwest monsoon makes open water diving difficult or impossible across most of India. Rough seas, low visibility. Lakshadweep fully closes. Some east coast locations (Andamans, Tamil Nadu) may see calmer windows.",
            },
            {
              season: "Year-round",
              label: "Pool Training",
              color: "#65afff",
              description:
                "Indoor pool freediving and breathwork training can continue anywhere in India throughout the year. Many instructors run static and dynamic apnea courses in Bangalore, Mumbai, Chennai, and Delhi regardless of season.",
            },
          ].map(({ season, label, color, description }) => (
            <div key={label} className="glass neon-border p-7">
              <div
                className="font-headline text-lg font-bold mb-1"
                style={{ color }}
              >
                {season}
              </div>
              <div className="font-label text-xs uppercase tracking-wider text-on-surface-variant mb-3">
                {label}
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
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
          </div>
        </div>
      </section>
    </main>
  );
}
