"use client";

import { useState } from "react";
import Link from "next/link";

interface Species {
  id: string;
  name: string;
  scientificName: string;
  regions: Region[];
  depthRange: string;
  bestSeason: string;
  rarity: "Common" | "Occasional" | "Rare";
  icon: string;
  description: string;
  tip: string;
}

type Region = "All" | "Andaman" | "Goa" | "Lakshadweep" | "Netrani" | "Pondicherry";

const REGIONS: Region[] = ["All", "Andaman", "Goa", "Lakshadweep", "Netrani", "Pondicherry"];

const SPECIES: Species[] = [
  {
    id: "hawksbill-turtle",
    name: "Hawksbill Sea Turtle",
    scientificName: "Eretmochelys imbricata",
    regions: ["Andaman", "Lakshadweep", "Goa"],
    depthRange: "1–25m",
    bestSeason: "Oct – May",
    rarity: "Common",
    icon: "🐢",
    description:
      "The hawksbill is India's most commonly encountered turtle while freediving. Andaman's reefs host a healthy resident population, often seen resting on coral heads or actively feeding on sponges. Their striking amber-and-brown shell and narrow beak make them unmistakable.",
    tip: "Approach slowly from the side — never from above. Give 2 metres of space and let them come to you.",
  },
  {
    id: "manta-ray",
    name: "Manta Ray",
    scientificName: "Mobula alfredi",
    regions: ["Andaman", "Lakshadweep", "Netrani"],
    depthRange: "5–30m",
    bestSeason: "Nov – Mar",
    rarity: "Occasional",
    icon: "🦈",
    description:
      "Reef mantas are the undisputed stars of Indian freediving. Lakshadweep's cleaning stations at Bangaram and Agatti see mantas year-round. In Andaman, seasonal aggregations appear around Havelock between November and March. Netrani Island off Karnataka is a reliable manta hot-spot during the northeast monsoon.",
    tip: "Position yourself near a cleaning station at 5–8m and remain still. Mantas circle predictably — patience rewards you with multiple passes.",
  },
  {
    id: "whale-shark",
    name: "Whale Shark",
    scientificName: "Rhincodon typus",
    regions: ["Goa", "Netrani", "Andaman"],
    depthRange: "0–15m",
    bestSeason: "Oct – Feb",
    rarity: "Rare",
    icon: "🦭",
    description:
      "India's largest marine visitor. Whale sharks aggregate off Goa's coast during October–February, often spotted from fishing boats or dive boats near Pigeon Island. Netrani Island sees occasional encounters year-round. Freediving with a whale shark — swimming alongside its vast spotted flanks — is a once-in-a-lifetime experience.",
    tip: "Never touch or ride. Stay level with the shark's mid-body; approaching the head or tail causes stress. Keep fins quiet.",
  },
  {
    id: "blacktip-reef-shark",
    name: "Blacktip Reef Shark",
    scientificName: "Carcharhinus melanopterus",
    regions: ["Andaman", "Lakshadweep"],
    depthRange: "1–15m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🦈",
    description:
      "Shy, slender, and identifiable by the black tips on their dorsal fin, blacktips are the most commonly seen shark in Indian waters. In Andaman they patrol the shallows of Elephant Beach and the outer reef at Neil Island. They are almost never aggressive toward freedivers.",
    tip: "Approach indirectly and move unhurriedly. Rapid movements or surface splashing will send them away before you get close.",
  },
  {
    id: "napoleon-wrasse",
    name: "Napoleon (Humphead) Wrasse",
    scientificName: "Cheilinus undulatus",
    regions: ["Andaman", "Lakshadweep"],
    depthRange: "5–30m",
    bestSeason: "Oct – Apr",
    rarity: "Occasional",
    icon: "🐟",
    description:
      "The Napoleon wrasse is one of the largest coral reef fish on the planet, regularly exceeding 150 cm. Their distinctive hump forehead, thick lips, and blue-green colouring make them iconic. Andaman's deeper reefs occasionally host solitary adults. Lakshadweep lagoons sometimes hold juveniles.",
    tip: "A critically endangered species. The fact that they haven't fled means the reef hasn't been fished heavily — a sign of reef health.",
  },
  {
    id: "blue-spotted-stingray",
    name: "Blue-spotted Ribbontail Ray",
    scientificName: "Taeniura lymma",
    regions: ["Andaman", "Pondicherry", "Goa"],
    depthRange: "1–20m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐠",
    description:
      "Electric-blue polka dots on a golden body make this the most visually striking ray in Indian waters. They tuck under coral ledges and sandy overhangs, often resting motionless. Andaman reefs frequently hide several per dive, particularly around Havelock's eastern side.",
    tip: "Look carefully under every ledge and coral head. They often hide just the tip of their tail — that's your giveaway.",
  },
  {
    id: "giant-moray",
    name: "Giant Moray Eel",
    scientificName: "Gymnothorax javanicus",
    regions: ["Andaman", "Netrani", "Lakshadweep"],
    depthRange: "3–35m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐍",
    description:
      "With bodies regularly exceeding 2 metres, giant morays look fearsome but are reclusive. They spend most of the day with their head protruding from a crevice, mouths rhythmically opening to pump water over their gills. Andaman's wall dives at Neil's Cove are a reliable spot. Netrani Island hosts some of India's largest specimens.",
    tip: "Never put your hands near a crevice. They bite defensively and their jaws are incredibly strong.",
  },
  {
    id: "bumphead-parrotfish",
    name: "Bumphead Parrotfish",
    scientificName: "Bolbometopon muricatum",
    regions: ["Andaman"],
    depthRange: "2–20m",
    bestSeason: "Nov – Apr",
    rarity: "Occasional",
    icon: "🐡",
    description:
      "Schools of bumpheads — each the size of a large dog — arriving to feed on coral are one of India's most dramatic underwater spectacles. The low rumble of their beaks crunching coral is audible underwater. Early morning is best; they emerge from deeper water at dawn to feed on shallow reefs.",
    tip: "Get in the water at first light (6:00–7:00 AM) at Andaman's outer reefs. They arrive as a tight school and spread as they feed — position in their path.",
  },
  {
    id: "lionfish",
    name: "Common Lionfish",
    scientificName: "Pterois volitans",
    regions: ["Andaman", "Goa", "Pondicherry"],
    depthRange: "3–30m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🦂",
    description:
      "Impossibly ornate, with fans of venomous spines and crimson-and-white banding, lionfish are found on almost every Indian reef. They drift in mid-water or hover near coral, relying on camouflage and their toxic spines rather than speed. Beautiful but untouchable.",
    tip: "Great macro subject. The spines carry painful venom — keep a body-length of distance and never reach toward one.",
  },
  {
    id: "octopus",
    name: "Day Octopus",
    scientificName: "Octopus cyanea",
    regions: ["Andaman", "Goa", "Netrani", "Pondicherry"],
    depthRange: "2–15m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐙",
    description:
      "India's most intelligent reef resident. Day octopuses hunt actively in daylight, sprinting across open sand and changing colour in real time. Their colour-change display when threatened — cycling through whites, reds, and browns — is the fastest biological colour change on Earth.",
    tip: "Watch for uneven sand ripples or an unusual colour patch. Once spotted, stay still and they'll often resume hunting and ignore you.",
  },
  {
    id: "spinner-dolphin",
    name: "Spinner Dolphin",
    scientificName: "Stenella longirostris",
    regions: ["Lakshadweep", "Andaman"],
    depthRange: "0–20m",
    bestSeason: "Oct – May",
    rarity: "Common",
    icon: "🐬",
    description:
      "Lakshadweep is world-renowned for spinner dolphins — pods of 50–300 individuals are a daily occurrence between the atolls. Their acrobatic leaps and spinning behaviour (up to 7 rotations mid-air) made Lakshadweep famous in wildlife documentaries. Freediving allows a much closer, quieter encounter than motorised boats.",
    tip: "Ask your boat captain to position the boat ahead of the pod's direction of travel, then slip in quietly. Horizontal body position (not vertical) reduces alarm.",
  },
  {
    id: "dugong",
    name: "Dugong",
    scientificName: "Dugong dugon",
    regions: ["Andaman", "Lakshadweep"],
    depthRange: "1–10m",
    bestSeason: "Nov – Mar",
    rarity: "Rare",
    icon: "🦭",
    description:
      "India's only sirenian — the so-called 'sea cow' — is critically rare on Indian reefs. Small populations persist in the seagrass beds of Andaman's southern islands (Little Andaman, Rutland) and around Lakshadweep's lagoons. A freediving encounter is an extraordinary privilege.",
    tip: "If you spot one, stay on the surface and drift on a breath hold. Any active approach will spook them — they move faster than they look.",
  },
  {
    id: "eagle-ray",
    name: "Spotted Eagle Ray",
    scientificName: "Aetobatus narinari",
    regions: ["Andaman", "Goa", "Netrani"],
    depthRange: "5–30m",
    bestSeason: "Oct – Apr",
    rarity: "Occasional",
    icon: "🐋",
    description:
      "The spotted eagle ray's distinctive white polka dots on black, and its long whip-like tail, make it India's most graceful ray. They typically cruise mid-water in small groups of 3–8, undulating their large pectoral fins in slow, hypnotic wing-beats.",
    tip: "Eagle rays are skittish. Approach from below and slightly to the side. Matching their depth before closing in — rather than angling down at them — dramatically improves success.",
  },
  {
    id: "barracuda",
    name: "Great Barracuda",
    scientificName: "Sphyraena barracuda",
    regions: ["Andaman", "Netrani", "Goa"],
    depthRange: "3–25m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐟",
    description:
      "Solitary barracudas are a fixture on Indian reefs, hovering at the edge of visibility with an unsettling, motionless poise. Netrani Island hosts schools of hundreds of barracuda that form spiralling tornadoes around dive spots. Their chrome flanks and fixed stare are intimidating — but they are not a threat to freedivers.",
    tip: "Shiny jewellery can attract attention — remove watches and rings before diving near barracuda schools.",
  },
  {
    id: "sea-horse",
    name: "Tigertail Seahorse",
    scientificName: "Hippocampus comes",
    regions: ["Goa", "Pondicherry"],
    depthRange: "2–12m",
    bestSeason: "Year-round",
    rarity: "Occasional",
    icon: "🐴",
    description:
      "The tigertail seahorse is one of the larger species and found in Goa's rocky reefs and Pondicherry's seagrass beds. Their prehensile tail anchors them to coral or seagrass; their camouflage is excellent. Pondicherry's dive sites at Auroville Beach and Temple Reef have small resident populations.",
    tip: "Look for their prehensile tail curled around coral. Move your head level with the substrate to spot them at eye level.",
  },
  {
    id: "porcupinefish",
    name: "Porcupinefish",
    scientificName: "Diodon hystrix",
    regions: ["Andaman", "Goa", "Pondicherry"],
    depthRange: "3–15m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐡",
    description:
      "Comically round and covered in spines, porcupinefish are usually seen hovering under ledges during the day. Related to pufferfish, they can inflate into a near-perfect sphere when threatened. Their large expressive eyes make them a favourite for underwater portrait photography.",
    tip: "Never provoke them into inflating — it's enormously stressful for the fish and can cause injury.",
  },
  {
    id: "giant-trevally",
    name: "Giant Trevally",
    scientificName: "Caranx ignobilis",
    regions: ["Andaman", "Goa", "Netrani"],
    depthRange: "5–30m",
    bestSeason: "Oct – Apr",
    rarity: "Occasional",
    icon: "🐟",
    description:
      "The GT — as anglers call it — is one of the apex reef predators. Silver-flanked, heavy-shouldered, and built for speed, GTs hunt in pairs or small groups around reef drop-offs. Netrani Island and Andaman's outer walls see impressive specimens regularly.",
    tip: "GTs often shadow a diver out of curiosity, then break off abruptly. Hold your depth and let them circle.",
  },
  {
    id: "clownfish",
    name: "Clownfish",
    scientificName: "Amphiprion ocellaris",
    regions: ["Andaman", "Lakshadweep"],
    depthRange: "1–12m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🐠",
    description:
      "India's most iconic reef fish — orange-and-white clownfish nesting in the flowing arms of sea anemones are a quintessential Indian Ocean image. Andaman's reefs host dense anemone beds with active family groups. Freediving lets you hover at anemone level without the bubbles that sometimes disturb them.",
    tip: "Don't touch anemones — the clownfish produce a chemical immunity; you do not, and touching an anemone disrupts the clownfish's protective mucus layer.",
  },
  {
    id: "banded-sea-krait",
    name: "Banded Sea Krait",
    scientificName: "Laticauda colubrina",
    regions: ["Andaman", "Lakshadweep"],
    depthRange: "0–10m",
    bestSeason: "Year-round",
    rarity: "Occasional",
    icon: "🐍",
    description:
      "Sea kraits are semi-aquatic sea snakes, returning to shore to digest and lay eggs. Their striking black-and-white banding is unmistakable. They come to Andaman's beaches and rocky headlands, hunting fish in reef crevices. Though highly venomous, they are docile and bites on humans are extremely rare.",
    tip: "Never handle or corner one. If one swims toward you (they investigate curiously), remain still and it will pass.",
  },
  {
    id: "flying-fish",
    name: "Flying Fish",
    scientificName: "Exocoetidae spp.",
    regions: ["Lakshadweep", "Andaman", "Goa"],
    depthRange: "Surface",
    bestSeason: "Oct – May",
    rarity: "Common",
    icon: "🐟",
    description:
      "Seen launching from the bow wave of your dive boat, flying fish glide on enlarged pectoral fins for distances over 50 metres. They're an above-surface spectacle rather than an underwater one, but their iridescent silver sheen glinting in the sun over Lakshadweep's deep blue channels is one of Indian ocean freediving's most joyful sights.",
    tip: "Best seen at dawn when surface light is low and contrasting. Lakshadweep inter-atoll boat crossings offer the best shows.",
  },
  {
    id: "frogfish",
    name: "Painted Frogfish",
    scientificName: "Antennarius pictus",
    regions: ["Goa", "Pondicherry", "Andaman"],
    depthRange: "5–25m",
    bestSeason: "Year-round",
    rarity: "Occasional",
    icon: "🐸",
    description:
      "Master of disguise, the painted frogfish mimics sponges, coral rubble, and even other fish with near-perfect camouflage. It uses a rod-like lure (the illicium) to attract prey before engulfing them in one of the fastest strikes of any vertebrate. Finding one is a freediver's equivalent of a magic-eye puzzle.",
    tip: "Scan rubble zones and encrusted rope or debris. Look for the tell-tale finger-like pectoral 'hands' the frogfish uses to perch.",
  },
  {
    id: "nudibranch",
    name: "Nudibranchs",
    scientificName: "Chromodoris, Hypselodoris spp.",
    regions: ["Andaman", "Goa", "Pondicherry"],
    depthRange: "3–20m",
    bestSeason: "Year-round",
    rarity: "Common",
    icon: "🌸",
    description:
      "Tiny, jewel-bright sea slugs in violet, orange, yellow, and cobalt are scattered across Indian reefs. Over 400 species occur in Indian waters. Though small (often 1–3 cm), their vivid warning colouration stands out immediately once your eye is trained. Andaman's dive sites regularly yield 5–10 species per dive.",
    tip: "Slow down. Nudibranchs are missed by fast divers. Drift a breath hold 30 cm above the reef, scanning methodically.",
  },
  {
    id: "giant-grouper",
    name: "Giant (Bumphead) Grouper",
    scientificName: "Epinephelus lanceolatus",
    regions: ["Netrani", "Andaman"],
    depthRange: "10–40m",
    bestSeason: "Oct – Mar",
    rarity: "Rare",
    icon: "🐟",
    description:
      "The world's largest bony reef fish — specimens of 200+ kg have been recorded. Netrani Island is one of the last reliable spots in India to encounter a large individual. They are solitary, territorial, and wary, retreating slowly into deeper water if approached too aggressively.",
    tip: "Descent quietly along the reef wall. A giant grouper will often hold ground if approached from a distance and at the same depth — it's a size assessment; once satisfied you're not a threat, it stops retreating.",
  },
];

const RARITY_COLOR: Record<string, string> = {
  Common: "var(--fai-accent)",
  Occasional: "#a3abbd",
  Rare: "#f5c842",
};

export default function MarineLifeClient() {
  const [activeRegion, setActiveRegion] = useState<Region>("All");

  const filtered =
    activeRegion === "All"
      ? SPECIES
      : SPECIES.filter((s) => s.regions.includes(activeRegion));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Marine Life of Indian Freediving Destinations",
            description:
              "Guide to marine species encountered while freediving in India — Andaman, Goa, Lakshadweep, Netrani, and Pondicherry.",
            url: "https://freedivingindia.org/marine-life",
            numberOfItems: SPECIES.length,
            itemListElement: SPECIES.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Thing",
                name: s.name,
                alternateName: s.scientificName,
                description: s.description,
                url: `https://freedivingindia.org/marine-life#${s.id}`,
              },
            })),
          }),
        }}
      />

      <main
        className="min-h-screen pt-28 pb-24 px-4 md:px-8"
        style={{ background: "#060e1b" }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <p
              className="font-label text-xs uppercase tracking-[0.15em] mb-4"
              style={{ color: "var(--fai-accent)" }}
            >
              Indian Ocean Wildlife
            </p>
            <h1
              className="font-headline text-4xl md:text-6xl font-bold mb-5"
              style={{ color: "#e0e8fb" }}
            >
              Marine Life Guide
            </h1>
            <p
              className="font-body text-lg max-w-2xl mx-auto leading-relaxed"
              style={{ color: "#a3abbd" }}
            >
              Every creature you might encounter freediving in India — from
              spinner dolphins off Lakshadweep to whale sharks off Goa.
              Tips, depth ranges, best seasons, and where to find them.
            </p>
          </div>

          {/* Region filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setActiveRegion(r)}
                className="font-label text-xs uppercase tracking-widest px-5 py-2.5 rounded-full transition-all"
                style={{
                  background:
                    activeRegion === r
                      ? "var(--fai-accent)"
                      : "rgba(var(--fai-accent-rgb),0.06)",
                  color: activeRegion === r ? "#060e1b" : "#a3abbd",
                  border: `1px solid ${activeRegion === r ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
                }}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Count */}
          <p
            className="font-label text-xs uppercase tracking-widest text-center mb-10"
            style={{ color: "rgba(163,171,189,0.5)" }}
          >
            {filtered.length} species
            {activeRegion !== "All" ? ` in ${activeRegion}` : " across all regions"}
          </p>

          {/* Species grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((species) => (
              <div
                key={species.id}
                id={species.id}
                className="glass neon-border rounded-2xl p-6 flex flex-col gap-4 card-hover"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl" aria-hidden="true">
                      {species.icon}
                    </span>
                    <div>
                      <h2
                        className="font-headline text-base font-bold leading-tight"
                        style={{ color: "#e0e8fb" }}
                      >
                        {species.name}
                      </h2>
                      <p
                        className="font-body text-xs italic mt-0.5"
                        style={{ color: "rgba(163,171,189,0.55)" }}
                      >
                        {species.scientificName}
                      </p>
                    </div>
                  </div>
                  <span
                    className="font-label text-[10px] uppercase tracking-widest px-2 py-1 rounded-full shrink-0"
                    style={{
                      color: RARITY_COLOR[species.rarity],
                      background: `${RARITY_COLOR[species.rarity]}18`,
                      border: `1px solid ${RARITY_COLOR[species.rarity]}40`,
                    }}
                  >
                    {species.rarity}
                  </span>
                </div>

                {/* Stats row */}
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="material-symbols-outlined text-sm"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      depth
                    </span>
                    <span
                      className="font-label text-[11px] uppercase tracking-wide"
                      style={{ color: "#a3abbd" }}
                    >
                      {species.depthRange}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="material-symbols-outlined text-sm"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      calendar_month
                    </span>
                    <span
                      className="font-label text-[11px] uppercase tracking-wide"
                      style={{ color: "#a3abbd" }}
                    >
                      {species.bestSeason}
                    </span>
                  </div>
                </div>

                {/* Regions */}
                <div className="flex flex-wrap gap-1.5">
                  {species.regions.map((r) => (
                    <button
                      key={r}
                      onClick={() => setActiveRegion(r)}
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 rounded"
                      style={{
                        color: activeRegion === r ? "#060e1b" : "var(--fai-accent)",
                        background:
                          activeRegion === r
                            ? "var(--fai-accent)"
                            : "rgba(var(--fai-accent-rgb),0.10)",
                        border: "1px solid rgba(var(--fai-accent-rgb),0.25)",
                      }}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                {/* Description */}
                <p
                  className="font-body text-sm leading-relaxed"
                  style={{ color: "#a3abbd" }}
                >
                  {species.description}
                </p>

                {/* Tip */}
                <div
                  className="rounded-xl p-3 text-sm font-body"
                  style={{
                    background: "rgba(var(--fai-accent-rgb),0.06)",
                    borderLeft: "3px solid var(--fai-accent)",
                    color: "#a3abbd",
                  }}
                >
                  <span
                    className="font-label text-[10px] uppercase tracking-widest block mb-1"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    Diver tip
                  </span>
                  {species.tip}
                </div>
              </div>
            ))}
          </div>

          {/* CTA row */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-16">
            <Link
              href="/locations"
              className="btn-primary text-sm py-3 px-8 text-center"
            >
              Explore Dive Locations
            </Link>
            <Link
              href="/courses"
              className="btn-outline text-sm py-3 px-8 text-center"
            >
              Find a Freediving Course
            </Link>
          </div>

          {/* Safety note */}
          <div
            className="mt-12 rounded-2xl p-6 text-sm font-body text-center max-w-2xl mx-auto"
            style={{
              background: "rgba(255,113,108,0.06)",
              border: "1px solid rgba(255,113,108,0.18)",
              color: "#a3abbd",
            }}
          >
            <p>
              <span style={{ color: "#ff716c" }}>Remember:</span> All marine
              life in Indian waters is protected under the Wildlife Protection
              Act 1972. Do not touch, chase, or feed any marine animal.
              Maintain a respectful distance and enjoy encounters on their terms.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
