import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";

interface LocationDetail {
  slug: string;
  name: string;
  region: string;
  tagline: string;
  depth: string;
  visibility: string;
  temperature: string;
  bestSeason: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  keywords: string[];
  intro: string;
  diveSites: { name: string; depth: string; description: string }[];
  marineLife: string[];
  conditions: { month: string; rating: "good" | "ok" | "poor" }[];
  gettingThere: string;
  whereToStay: string;
  courses: string;
  tips: string[];
}

const locations: Record<string, LocationDetail> = {
  andaman: {
    slug: "andaman",
    name: "Havelock Island (Swaraj Dweep)",
    region: "Andaman & Nicobar Islands",
    tagline: "India's freediving capital — world-class visibility, warm water year-round.",
    depth: "5–40m+",
    visibility: "20–30m",
    temperature: "27–30°C",
    bestSeason: "October – May",
    level: "Beginner",
    keywords: [
      "freediving Andaman",
      "freediving Havelock Island",
      "freediving courses Andaman",
      "freediving Swaraj Dweep",
      "freediving Andaman Islands India",
    ],
    intro:
      "Havelock Island — officially renamed Swaraj Dweep — is the single best place to learn or progress freediving in India. The water temperature holds between 27–30°C year-round, visibility regularly exceeds 20 metres, and a thriving community of AIDA-certified instructors means you can book a course on arrival. The island combines the world-class underwater environment of the Andaman Sea with the logistical convenience of frequent ferry connections from Port Blair. For beginner freedivers, the shallow reef at Elephant Beach provides a safe, magical first open-water experience. For more advanced students, the wall dives around Neill's Cove and the deeper channels off Havelock's south tip offer genuine depth training to 30m and beyond.",
    diveSites: [
      {
        name: "Elephant Beach",
        depth: "3–12m",
        description:
          "The most accessible site on Havelock, reachable by a 30-minute boat ride or a 1-hour jungle trek. Shallow coral gardens full of fish and turtles. Ideal for first open-water dives and AIDA 1 pool-transition sessions.",
      },
      {
        name: "Neill's Cove",
        depth: "8–35m",
        description:
          "A wall dive on the southern tip of Havelock where the reef drops sharply from 8m into a blue wall past 35m. The shallow ledge hosts lionfish, moray eels, and large groupers. A go-to site for AIDA 2–3 depth training.",
      },
      {
        name: "Jahaji Beach",
        depth: "5–20m",
        description:
          "A remote beach with a shallow reef leading to a sand channel. Hawksbill turtles are frequently encountered here at 10–15m, and the site is seldom crowded. Excellent for underwater photography and relaxed free dives.",
      },
      {
        name: "Dixon's Pinnacle",
        depth: "12–30m",
        description:
          "An offshore pinnacle popular with experienced freedivers. Strong thermoclines, occasional shark sightings, and dramatic underwater topography. Requires an intermediate skill level and boat access.",
      },
    ],
    marineLife: [
      "Hawksbill and green turtles",
      "Whale sharks (seasonal, Oct–Mar)",
      "Reef sharks and nurse sharks",
      "Giant Napoleon wrasse",
      "Manta rays (rare, outer reefs)",
      "Extensive coral gardens (hard and soft)",
      "Huge schools of fusiliers and trevally",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "good" },
      { month: "May", rating: "ok" },
      { month: "Jun", rating: "poor" },
      { month: "Jul", rating: "poor" },
      { month: "Aug", rating: "poor" },
      { month: "Sep", rating: "poor" },
      { month: "Oct", rating: "ok" },
      { month: "Nov", rating: "good" },
      { month: "Dec", rating: "good" },
    ],
    gettingThere:
      "Fly to Port Blair (VTZ) from Chennai, Kolkata, Delhi, or Bangalore. From Port Blair, take a government ferry or private catamaran (Makruzz, Green Ocean Express) to Havelock — approximately 1.5–2.5 hours. Ferries run 2–4 times daily in season. Book tickets in advance on the Andaman Port Blair ferry portal.",
    whereToStay:
      "Havelock has accommodation for every budget — from guesthouses near the jetty (₹800–2,000/night) to eco-resorts along Radhanagar Beach (₹4,000–15,000/night). Most dive schools are concentrated around Beach No. 3 and the main jetty area. Staying close to Beach No. 5 gives the best access to Radhanagar, voted Asia's best beach.",
    courses:
      "Multiple AIDA-certified schools operate on Havelock, running AIDA 1 (pool + theory, 1 day), AIDA 2 (open water to 20m, 2–3 days), and AIDA 3 (depth to 40m, 3–4 days) courses. Prices range from ₹8,000 for an AIDA 1 to ₹22,000 for an AIDA 2. Check the FAI instructor directory for verified schools.",
    tips: [
      "Book ferries at least 3–5 days in advance in peak season (Dec–Jan)",
      "Water temperature is consistent — a 3mm wetsuit is perfect all year",
      "Jellyfish are more common May–September; factor this into timing",
      "Hire a water-housing for your phone — the visibility is worth photographing",
      "Respect the turtle nesting sites around Radhanagar Beach",
    ],
  },

  netrani: {
    slug: "netrani",
    name: "Netrani Island",
    region: "Karnataka",
    tagline: "India's whale shark capital — dramatic walls and pristine open-ocean biodiversity.",
    depth: "10–45m",
    visibility: "15–25m",
    temperature: "26–29°C",
    bestSeason: "October – March",
    level: "Intermediate",
    keywords: [
      "freediving Netrani Island",
      "freediving Karnataka",
      "whale shark freediving India",
      "Netrani freediving",
      "freediving Pigeon Island Karnataka",
    ],
    intro:
      "Netrani Island — also known as Pigeon Island — is a small uninhabited rock off the Karnataka coast near Murdeshwar, and one of India's most exciting freediving destinations. The island is surrounded by dramatic underwater topography: steep walls descend from 10 metres to beyond 45m, and the open-ocean position attracts large pelagic species that rarely appear at inshore reefs. Whale sharks are a near-regular sighting from October through March, making Netrani one of the few places in India where freedivers can reliably encounter the world's largest fish on a single breath of air.",
    diveSites: [
      {
        name: "North Wall",
        depth: "10–45m+",
        description:
          "The main dive site on Netrani — a sheer wall that begins at 10m and drops beyond the recreational freediving limit. Strong currents along the wall attract schools of jacks, barracuda, and pelagic hunters. Whale sharks are most frequently sighted here during their feeding season.",
      },
      {
        name: "South Reef",
        depth: "5–20m",
        description:
          "A more sheltered site with a mixed reef and sand bottom. Good for intermediate freedivers and those focusing on marine life photography. Nurse sharks rest on the sand at 12–15m.",
      },
      {
        name: "The Cleaning Station",
        depth: "8–18m",
        description:
          "A coral head at mid-depth where manta rays occasionally stop to be cleaned by wrasse. Not guaranteed, but sightings are reported several times per season.",
      },
    ],
    marineLife: [
      "Whale sharks (Oct–Mar, very common)",
      "Manta rays (seasonal)",
      "Reef sharks and grey sharks",
      "Giant Napoleon wrasse",
      "Barracuda schools",
      "Large sea turtles",
      "Schooling trevally",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "good" },
      { month: "May", rating: "good" },
      { month: "Jun", rating: "poor" },
      { month: "Jul", rating: "poor" },
      { month: "Aug", rating: "poor" },
      { month: "Sep", rating: "poor" },
      { month: "Oct", rating: "good" },
      { month: "Nov", rating: "good" },
      { month: "Dec", rating: "good" },
    ],
    gettingThere:
      "Drive or fly to Murdeshwar (Karnataka). Murdeshwar is 170km north of Mangalore (3 hours) and 490km from Goa (8 hours). Day-trip boats depart from Murdeshwar jetty at approximately 6–7am and take 1.5–2 hours each way. Some operators in Bhatkal also offer trips. There is no accommodation on Netrani itself — all visits are day trips.",
    whereToStay:
      "Murdeshwar town has budget hotels and a handful of decent resorts. The Namma Murdeshwar Hotel and RNS Dwaraka are popular with divers. Bhatkal (30km south) has more options. Book ahead during whale shark season (Oct–Dec).",
    courses:
      "Netrani is not suitable for first-time divers — the open ocean conditions and currents require at least AIDA 2 certification. Several operators based in Goa and Mangalore run guided freediving trips to Netrani. An AIDA 2 certification from any recognised school qualifies you to join these trips.",
    tips: [
      "The boat ride can be rough — take sea sickness tablets the night before",
      "Bring warm layers — the boat journey back in the afternoon can get cold",
      "Whale shark season peaks October to December — plan your visit accordingly",
      "Currents can be strong; stay close to the wall and conserve energy",
      "The site is moderately exposed — check sea state forecasts before booking",
    ],
  },

  lakshadweep: {
    slug: "lakshadweep",
    name: "Lakshadweep (Bangaram & Agatti)",
    region: "Lakshadweep Union Territory",
    tagline: "Maldivian clarity without the crowd — India's highest-visibility freediving.",
    depth: "10–40m+ (atoll rim)",
    visibility: "25–40m",
    temperature: "28–30°C",
    bestSeason: "October – April",
    level: "Intermediate",
    keywords: [
      "freediving Lakshadweep",
      "freediving Bangaram Island",
      "freediving Agatti",
      "Lakshadweep freediving India",
      "best visibility freediving India",
    ],
    intro:
      "Lakshadweep is an archipelago of 36 coral atolls in the Arabian Sea, 200–400km west of the Kerala coast. Its visibility rivals the Maldives — 25–40 metres is common, and on flat calm days in January–February you can see the bottom from the surface at 20 metres. Access is tightly controlled by the Indian government to protect the ecosystem, and only a handful of registered operators can take visitors to the premium islands. The result is some of the most pristine coral reefs in Asia, with zero commercial fishing pressure and healthy populations of spinner dolphins, reef sharks, and eagle rays.",
    diveSites: [
      {
        name: "Bangaram Atoll Rim",
        depth: "10–40m+",
        description:
          "The outer rim of Bangaram atoll drops sharply from the reef flat into deep blue water. The coral formations on the outer wall are in exceptional condition. Spinner dolphins frequently patrol the atoll rim at dawn.",
      },
      {
        name: "Agatti Lagoon",
        depth: "3–15m",
        description:
          "The inner lagoon is a protected, flat-calm environment with 15–20m visibility. Perfect for STA training, AIDA 1–2 open water training, and leisurely reef exploration. The white sand bottom reflects light, creating an otherworldly training environment.",
      },
      {
        name: "Kalpitti Channel",
        depth: "8–25m",
        description:
          "A channel between two atolls with gentle current and high fish density. Eagle rays glide through the channel in the mornings, and the coral is largely untouched by human activity.",
      },
    ],
    marineLife: [
      "Spinner dolphins (daily sightings near atoll rims)",
      "White-tip and grey reef sharks",
      "Eagle rays and manta rays",
      "Sea turtles (green and hawksbill)",
      "Giant clams",
      "Pristine staghorn and table coral",
      "Abundant reef fish (parrotfish, angelfish, surgeonfish)",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "good" },
      { month: "May", rating: "ok" },
      { month: "Jun", rating: "poor" },
      { month: "Jul", rating: "poor" },
      { month: "Aug", rating: "poor" },
      { month: "Sep", rating: "poor" },
      { month: "Oct", rating: "ok" },
      { month: "Nov", rating: "good" },
      { month: "Dec", rating: "good" },
    ],
    gettingThere:
      "Fly from Kochi (COK) to Agatti Island (AGX) — approximately 1.5 hours. Flights are operated by Air India and Indigo (limited schedule, book very early). From Agatti, transfers to Bangaram or other islands are by speedboat or traditional dhow. Entry requires a Lakshadweep entry permit (Union Territory permit), obtainable only through government-approved operators such as SPORTS (Society for Promotion of Nature Tourism and Sports) or registered private operators.",
    whereToStay:
      "Bangaram Island Resort is the most established freediving-friendly accommodation, with direct water access from the beach. Agatti has smaller guesthouses. All accommodation must be booked through registered operators. Budget for ₹12,000–₹25,000 per night inclusive, as most packages include meals and transport.",
    courses:
      "Lakshadweep is best suited for freedivers with at least AIDA 2 certification due to the open water conditions. Some operators on Bangaram offer introductory freediving experiences (supervised, no certification required) in the lagoon. For structured courses, certify elsewhere first and come to Lakshadweep for the experience.",
    tips: [
      "Book permits and accommodation 2–3 months in advance — capacity is strictly limited",
      "The lagoon is a completely different experience from the outer atoll — do both",
      "Alcohol is restricted in Lakshadweep; check local rules before packing",
      "Sunset freediving sessions in the lagoon offer otherworldly light at 5–10m",
      "Bring all your own equipment — rental options are extremely limited",
    ],
  },

  goa: {
    slug: "goa",
    name: "Goa",
    region: "Goa",
    tagline: "Easy access, certified instructors, and a year-round pool-to-ocean progression path.",
    depth: "5–25m",
    visibility: "8–18m",
    temperature: "26–30°C",
    bestSeason: "October – March",
    level: "Beginner",
    keywords: [
      "freediving Goa",
      "freediving courses Goa",
      "AIDA freediving Goa",
      "learn freediving Goa India",
      "freediving instructor Goa",
    ],
    intro:
      "Goa is the most accessible entry point to ocean freediving for divers from Mumbai, Pune, Hyderabad, and Bangalore. The coastline offers calm bay conditions from October to March, with a growing number of AIDA-certified instructors running pool and open-water courses. While visibility does not match the Andamans or Lakshadweep, Goa's convenience — direct flights from every major city, excellent accommodation, and a relaxed atmosphere — makes it the default choice for working professionals doing their first AIDA course. Grand Island, a 45-minute boat ride from Vasco, is the main open-water training site and offers coral gardens at 5–20m depth.",
    diveSites: [
      {
        name: "Grand Island",
        depth: "5–22m",
        description:
          "The most popular dive site in Goa, accessed by boat from Vasco da Gama. Three sections — Suzy's Wreck, Sail Rock, and Bounty Bay — offer varied conditions for all levels. Visibility peaks in November–January.",
      },
      {
        name: "Suzy's Wreck",
        depth: "12–22m",
        description:
          "A sunken vessel sitting at 22m off Grand Island. The wreck is a magnet for marine life — moray eels, lionfish, and schools of snapper call it home. An excellent site for depth training.",
      },
      {
        name: "Bogmalo Bay",
        depth: "3–12m",
        description:
          "A sheltered bay used for AIDA 1 open-water sessions. Calm conditions, easy access, and a sandy bottom make it ideal for beginners transitioning from pool to ocean for the first time.",
      },
    ],
    marineLife: [
      "Dolphins (common on boat trips to Grand Island)",
      "Moray eels",
      "Lionfish and scorpionfish",
      "Batfish and groupers",
      "Sea turtles (occasional)",
      "Seasonal whale sharks (Feb–Apr, rare)",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "ok" },
      { month: "May", rating: "poor" },
      { month: "Jun", rating: "poor" },
      { month: "Jul", rating: "poor" },
      { month: "Aug", rating: "poor" },
      { month: "Sep", rating: "poor" },
      { month: "Oct", rating: "ok" },
      { month: "Nov", rating: "good" },
      { month: "Dec", rating: "good" },
    ],
    gettingThere:
      "Goa International Airport (GOX/Dabolim) is served by all major Indian carriers with direct flights from Mumbai (1h), Delhi (2h), Bangalore (1h), and Chennai (1.5h). Taxi or pre-booked transfers to North or South Goa take 30–60 minutes. Dive operators are primarily concentrated in Calangute, Baga (North Goa), and Vasco/Bogmalo (South Goa) — choose your base based on which you book your course with.",
    whereToStay:
      "South Goa is quieter and closer to the Grand Island dive sites. Vasco and Bogmalo offer budget and mid-range options. North Goa has a wider range of restaurants and nightlife, but adds 30–45 minutes to your journey to the dive site. Most freediving instructors in Goa operate flexible schedules and will accommodate your accommodation choice.",
    courses:
      "Goa has multiple active AIDA 1 and AIDA 2 instructors, with courses running October–March. An AIDA 1 can often be completed in a single day with one pool session and one open-water session. Check the FAI instructor directory for certified instructors currently active in Goa.",
    tips: [
      "October–November offers the best combination of visibility and uncrowded conditions",
      "Book courses at least 1 week in advance — instructors need time to organise pool access",
      "The southwest monsoon (June–September) makes open water diving impossible; pool-only training is possible year-round",
      "Grand Island boat trips can be rough in March–April as the weather transitions",
      "A 3mm shorty wetsuit is comfortable for October–March diving in Goa",
    ],
  },

  bhogwe: {
    slug: "bhogwe",
    name: "Bhogwe (Divers of Vingoria)",
    region: "Sindhudurg, Maharashtra",
    tagline: "India's most authentic grassroots freediving community — on the wild Konkan coast.",
    depth: "10–25m",
    visibility: "8–18m",
    temperature: "26–29°C",
    bestSeason: "October – April",
    level: "Intermediate",
    keywords: [
      "freediving Bhogwe",
      "Divers of Vingoria freediving",
      "freediving Sindhudurg",
      "freediving Maharashtra",
      "freediving Konkan coast",
    ],
    intro:
      "Bhogwe is a small fishing village on the Sindhudurg coastline of Maharashtra, where the rocky Konkan shoreline meets clear Arabian Sea water. It is home to the Divers of Vingoria — one of India's most dedicated grassroots freediving communities, organising regular group dives, training sessions, and ocean cleanups. Unlike commercial freediving destinations, Bhogwe offers an immersive community experience: local freedivers know every reef, cave, and seasonal sighting. The dive season runs October to April, with guitar sharks, rays, and rich macro life found along the rocky reefs. Its proximity to Goa (2 hours) makes it an easy extension of any Goa trip, and several Divers of Vingoria members can guide you to the best spots along this largely unexplored stretch of coastline.",
    diveSites: [
      {
        name: "Bhogwe Rock Reef",
        depth: "8–20m",
        description:
          "The main local dive site — a rocky reef running parallel to the shore with gorgonian fans, nudibranchs, and resident moray eels. The reef structure creates natural channels that concentrate fish life. Best dived at high tide with minimal swell.",
      },
      {
        name: "Konkan Caves",
        depth: "10–18m",
        description:
          "A series of submerged rock overhangs and small cave systems known to local divers. Lobsters, sleeping nurse sharks, and octopus are commonly encountered here. Entry is best arranged through local community members.",
      },
      {
        name: "Pelagic Blue",
        depth: "15–25m",
        description:
          "An offshore drift site used by experienced local freedivers during the calm season (Oct–Feb). Rays and open-water fish are common. Requires calm sea state and is reached by local fishing boat. Not suitable for beginners.",
      },
    ],
    marineLife: [
      "Guitar sharks (rhinobatids)",
      "Stingrays and eagle rays",
      "Moray eels and octopus",
      "Nudibranchs (excellent macro life)",
      "Lobsters and crabs",
      "Reef fish: groupers, snappers, batfish",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "good" },
      { month: "May", rating: "poor" },
      { month: "Jun", rating: "poor" },
      { month: "Jul", rating: "poor" },
      { month: "Aug", rating: "poor" },
      { month: "Sep", rating: "poor" },
      { month: "Oct", rating: "ok" },
      { month: "Nov", rating: "good" },
      { month: "Dec", rating: "good" },
    ],
    gettingThere:
      "Drive from Goa (approximately 2 hours north via NH66) or from Mumbai (6–7 hours south). The nearest railway station is Kudal, 20km from Bhogwe — take a local auto or taxi from there. The village is accessible by road year-round. Contact the Divers of Vingoria community in advance to coordinate dive logistics and local guides.",
    whereToStay:
      "Bhogwe has simple guesthouses and homestays operated by local families. Accommodation is basic but authentic — expect home-cooked Malvani seafood and warm hospitality. Tarkarli (10km south) has more resort options for those who prefer greater comfort. Book ahead during peak season (Nov–Jan).",
    courses:
      "The Divers of Vingoria community welcomes visiting freedivers of all levels and can connect you with local guides for reef dives. Structured AIDA courses are best completed in the Andamans or Pondicherry before visiting Bhogwe — the site is ideal for those with at least AIDA 2 certification looking for authentic community diving rather than a formal course.",
    tips: [
      "Connect with the Divers of Vingoria community before arriving — they are the key to accessing the best local sites",
      "Bring all your own equipment; rental options do not exist here",
      "A 3mm full wetsuit is comfortable October through March",
      "The Konkan coast swell can pick up quickly; always check sea state and dive with locals who know the conditions",
    ],
  },

  pondicherry: {
    slug: "pondicherry",
    name: "Pondicherry (Auroville Coast)",
    region: "Tamil Nadu / Puducherry",
    tagline: "Close to Chennai, active training community, and the most consistent year-round pool scene in South India.",
    depth: "8–22m",
    visibility: "5–15m",
    temperature: "27–29°C",
    bestSeason: "January – April",
    level: "Beginner",
    keywords: [
      "freediving Pondicherry",
      "freediving Puducherry",
      "freediving courses Pondicherry",
      "freediving near Chennai",
      "freediving Auroville",
    ],
    intro:
      "Pondicherry has emerged as one of the most active freediving communities in South India, centred around a group of certified instructors who run year-round pool training and open-water courses off the Auroville coastline. The town's proximity to Chennai (3 hours by road) makes it the default training base for freedivers from Tamil Nadu, Andhra Pradesh, and Karnataka. Open-water conditions are best January to April, when the Bay of Bengal settles after the northeast monsoon and visibility reaches 12–15 metres on a good day.",
    diveSites: [
      {
        name: "Auroville Reef",
        depth: "8–18m",
        description:
          "An artificial reef structure and natural rock formations off the Auroville coast. The site is used for AIDA 2 depth training and recreational freediving. Resident moray eels, batfish, and scorpionfish. Visibility variable — best January to April.",
      },
      {
        name: "Temple Reef",
        depth: "10–20m",
        description:
          "A submerged reef with a sand channel at 15m. Strong current on some days. Popular with more experienced local freedivers for depth sessions.",
      },
      {
        name: "Auroville Pool",
        depth: "Varies",
        description:
          "Several pools in the Auroville ashram area are used for AIDA 1 sessions, static apnea training, and dynamic practice. Access is arranged through local instructors.",
      },
    ],
    marineLife: [
      "Moray eels",
      "Scorpionfish",
      "Batfish and snappers",
      "Octopus (common)",
      "Occasional dolphins near the coast",
    ],
    conditions: [
      { month: "Jan", rating: "good" },
      { month: "Feb", rating: "good" },
      { month: "Mar", rating: "good" },
      { month: "Apr", rating: "good" },
      { month: "May", rating: "ok" },
      { month: "Jun", rating: "ok" },
      { month: "Jul", rating: "ok" },
      { month: "Aug", rating: "ok" },
      { month: "Sep", rating: "ok" },
      { month: "Oct", rating: "poor" },
      { month: "Nov", rating: "poor" },
      { month: "Dec", rating: "ok" },
    ],
    gettingThere:
      "Pondicherry is 3 hours from Chennai by road (150km on NH32 — well-maintained). Direct buses run from Chennai Mofussil Bus Terminus (CMBT) every 30 minutes. The nearest airport is Chennai International (MAA). Pondicherry Airport (PNY) has limited domestic connectivity — check current schedules.",
    whereToStay:
      "The French Quarter (White Town) is the most atmospheric place to stay in Pondicherry, with heritage guesthouses from ₹1,500/night. For dive access, staying near the East Coast Road or Auroville is more convenient. Auroville has its own accommodation system (booking via auroville.org). Budget to mid-range hotels along ECR are the most practical for divers.",
    courses:
      "AIDA 1 and AIDA 2 courses are available year-round through local instructors, with pool sessions conducted in Pondicherry and Auroville pools. Open water sessions are timed to the January–April calm season. Contact FAI's instructor directory for current instructors in the area.",
    tips: [
      "Visibility varies greatly with season — do not expect Andaman-quality viz",
      "The local freediving community is tight-knit and very welcoming to newcomers",
      "Combine a freediving course with an Auroville visit for a full cultural experience",
      "The northeast monsoon (Oct–Dec) means choppy seas and poor visibility — plan accordingly",
      "Bring a 3mm wetsuit; water can feel cold early morning January–February",
    ],
  },
};

export async function generateStaticParams() {
  return Object.keys(locations).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loc = locations[slug];
  if (!loc) return {};
  return {
    title: `Freediving ${loc.name} — Guide, Dive Sites & Courses`,
    description: `${loc.tagline} Depth: ${loc.depth}. Visibility: ${loc.visibility}. Best season: ${loc.bestSeason}. Find courses, dive sites, and conditions.`,
    keywords: loc.keywords,
    alternates: { canonical: `https://freedivingindia.org/locations/${loc.slug}` },
    openGraph: {
      title: `Freediving ${loc.name} | FAI`,
      description: loc.tagline,
      url: `https://freedivingindia.org/locations/${loc.slug}`,
      type: "article",
    },
  };
}

const ratingColor: Record<"good" | "ok" | "poor", string> = {
  good: "var(--fai-accent)",
  ok: "var(--color-secondary)",
  poor: "rgba(255,255,255,0.15)",
};

export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loc = locations[slug];
  if (!loc) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name: loc.name,
    description: loc.intro,
    url: `https://freedivingindia.org/locations/${loc.slug}`,
    address: { "@type": "PostalAddress", addressRegion: loc.region, addressCountry: "IN" },
    sport: "Freediving",
  };

  return (
    <>
      <JsonLd data={schema} />
      <ScrollReveal />
      <main className="min-h-screen pt-28 pb-24" style={{ position: "relative", zIndex: 10 }}>
        {/* Breadcrumb */}
        <section className="px-6 max-w-4xl mx-auto mb-8">
          <nav className="flex gap-2 items-center font-label text-xs uppercase tracking-wider" style={{ color: "#a3abbd" }}>
            <Link href="/locations" style={{ color: "var(--fai-accent)" }}>Locations</Link>
            <span>/</span>
            <span>{loc.name}</span>
          </nav>
        </section>

        {/* Hero */}
        <section className="px-6 max-w-4xl mx-auto mb-16">
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
            {loc.region}
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-4 leading-none">
            Freediving<br />{loc.name}
          </h1>
          <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl mb-8">
            {loc.tagline}
          </p>
          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Max Depth", value: loc.depth },
              { label: "Visibility", value: loc.visibility },
              { label: "Water Temp", value: loc.temperature },
              { label: "Best Season", value: loc.bestSeason },
            ].map(({ label, value }) => (
              <div key={label} className="glass neon-border p-4">
                <div className="font-label text-xs uppercase tracking-wider mb-1" style={{ color: "#a3abbd" }}>{label}</div>
                <div className="font-headline text-base font-bold" style={{ color: "var(--fai-accent)" }}>{value}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Intro */}
        <section className="px-6 max-w-4xl mx-auto mb-16 reveal">
          <p className="font-body text-base text-on-surface-variant leading-relaxed">{loc.intro}</p>
        </section>

        {/* Dive Sites */}
        <section className="px-6 max-w-5xl mx-auto mb-16 reveal">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">Dive Sites</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {loc.diveSites.map((site) => (
              <div key={site.name} className="glass neon-border p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-headline text-lg font-bold text-on-surface">{site.name}</h3>
                  <span className="font-label text-xs uppercase tracking-wider px-2 py-1 rounded" style={{ background: "rgba(var(--fai-accent-rgb),0.10)", color: "var(--fai-accent)" }}>
                    {site.depth}
                  </span>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{site.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Season calendar */}
        <section className="px-6 max-w-4xl mx-auto mb-16 reveal d2">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-8">Season Calendar</h2>
          <div className="grid grid-cols-12 gap-2">
            {loc.conditions.map(({ month, rating }) => (
              <div key={month} className="flex flex-col items-center gap-2">
                <div
                  className="w-full aspect-square rounded"
                  style={{ background: ratingColor[rating], minHeight: 32 }}
                />
                <span className="font-label text-xs" style={{ color: "#a3abbd" }}>{month}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-6 mt-4">
            {(["good", "ok", "poor"] as const).map((r) => (
              <div key={r} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded" style={{ background: ratingColor[r] }} />
                <span className="font-label text-xs capitalize" style={{ color: "#a3abbd" }}>{r === "good" ? "Prime" : r === "ok" ? "Acceptable" : "Monsoon/Off"}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Marine Life */}
        <section className="px-6 max-w-4xl mx-auto mb-16 reveal">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <h2 className="font-headline text-3xl font-bold text-on-surface">Marine Life</h2>
            <Link
              href={`/marine-life?region=${loc.region.split(" ")[0]}`}
              className="font-label text-xs uppercase tracking-widest transition-colors"
              style={{ color: "var(--fai-accent)" }}
            >
              Full species guide →
            </Link>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {loc.marineLife.map((animal) => (
              <li key={animal} className="flex items-center gap-3 font-body text-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-base" style={{ color: "var(--fai-accent)" }}>water</span>
                {animal}
              </li>
            ))}
          </ul>
        </section>

        {/* Getting There + Stay + Courses */}
        <section className="px-6 max-w-5xl mx-auto mb-16 reveal">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: "flight", title: "Getting There", body: loc.gettingThere },
              { icon: "hotel", title: "Where to Stay", body: loc.whereToStay },
              { icon: "school", title: "Freediving Courses", body: loc.courses },
            ].map(({ icon, title, body }) => (
              <div key={title} className="glass neon-border p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined" style={{ color: "var(--fai-accent)" }}>{icon}</span>
                  <h3 className="font-headline text-base font-bold text-on-surface">{title}</h3>
                </div>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tips */}
        <section className="px-6 max-w-4xl mx-auto mb-16 reveal">
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">Local Tips</h2>
          <ul className="space-y-3">
            {loc.tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3 font-body text-sm text-on-surface-variant leading-relaxed">
                <span className="material-symbols-outlined text-base mt-0.5 flex-shrink-0" style={{ color: "var(--fai-accent)" }}>tips_and_updates</span>
                {tip}
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="px-6 max-w-4xl mx-auto text-center reveal d3">
          <div className="glass neon-border p-10" style={{ borderRadius: 12 }}>
            <h2 className="font-headline text-2xl font-bold text-on-surface mb-3">
              Ready to Dive {loc.name}?
            </h2>
            <p className="font-body text-on-surface-variant mb-6 max-w-xl mx-auto">
              Find a certified instructor for {loc.name}, or explore more Indian freediving locations.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/directory" className="fai-btn">Find an Instructor</Link>
              <Link href="/locations" className="fai-btn-ghost">All Locations →</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
