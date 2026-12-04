export type PostCategory = "Technique" | "Destinations" | "Gear" | "Training" | "Certification" | "General";

export interface StaticPost {
  title: string;
  slug: string;
  metaDescription: string;
  content: string;
  publishedAt: string;
  tags: string[];
  category: PostCategory;
  /** Who wrote it. Shown in the byline; omit to credit the association. */
  author?: string;
}

export function readingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function extractHeadings(content: string): { id: string; text: string; level: number }[] {
  const lines = content.split("\n");
  const headings: { id: string; text: string; level: number }[] = [];
  for (const line of lines) {
    const m = line.match(/^(#{2,3})\s+(.+)/);
    if (m) {
      const text = m[2].replace(/\*+/g, "").trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      headings.push({ id, text, level: m[1].length });
    }
  }
  return headings;
}

export const STATIC_POSTS: StaticPost[] = [
  {
    title: "Freediving in the Andaman Islands — The Complete Guide",
    slug: "freediving-andaman-islands-guide",
    category: "Destinations" as PostCategory,
    metaDescription:
      "Planning a freediving trip to the Andaman Islands? This complete guide covers the best dive spots, season calendar, how to get there, courses available, and practical tips for beginners and advanced freedivers.",
    publishedAt: "2026-01-15",
    tags: ["locations", "andaman", "beginner"],
    content: `The Andaman Islands are India's freediving capital. With water visibility regularly exceeding 25 metres, year-round warm temperatures (27–29°C), and a protected marine ecosystem, Havelock and Neil islands offer conditions that rival Southeast Asia's top destinations — but without the crowds.

## Why Andaman?

Three things make the Andamans exceptional for freedivers: visibility, depth access, and marine life density. The Andaman Sea is sheltered from the full force of the Indian Ocean, meaning even during shoulder season you can find pockets of calm water. The sea floor off Havelock drops sharply, giving experienced freedivers access to 20–40m dives within a short surface swim.

## Best Spots

**Radhanagar Beach (Beach 7), Havelock** — Shallow reef snorkelling and beginner-friendly ocean conditions. Excellent for your first open-water freediving sessions.

**Lighthouse Reef, Havelock** — 18–30m depth range, rich soft coral and reef fish. Best dived with an instructor or experienced buddy. Ideal for Molchanovs Wave 2 and above.

**Neil Island — Coral Garden and Natural Bridge** — Shallower than Havelock's main sites (8–15m) but exceptional coral diversity. Perfect for underwater photography sessions.

**Barren Island** — The only active volcano in South Asia rises from the Andaman Sea 135 km from Port Blair. Day trips available through liveaboard operators. Hammerhead sharks are regularly sighted at depth.

## Season

The main season runs **November through April**. October is the transition month — variable conditions but increasingly good visibility as the monsoon clears. May to September brings southwest monsoon weather and choppy seas; most dive operators suspend open-water sessions.

Peak months for visibility are **January and February** — plan your trip around these for best underwater conditions.

## Getting There

Fly into **Port Blair (IXZ)** from Chennai, Kolkata, Delhi, or Bangalore (all direct routes operate daily). From Port Blair, take the government ferry or private catamaran to Havelock Island (Neil Point Jetty). The catamaran takes 1.5–2 hours; book ahead during peak season as ferries sell out.

Ferry operators change seasonally — Makruzz and Green Ocean catamarans are the reliable private options. Book online at least 2–3 days ahead in December and January.

## Courses Available

Several schools on Havelock offer certified freediving instruction:

- **DIVEIndia** — PADI Freediver (Havelock)
- **Ocean School Andaman** — PADI Freediver (Havelock)
- **ScubaLov** — SSI freediving courses (Havelock, run by Shubham Pandey, national record holder)

Molchanovs Wave 2 courses run approximately 3 days; Wave 3 requires pre-booking and a committed week. Most schools will arrange equipment rental — bring your own mask and wetsuit if possible for fit and hygiene.

## Practical Tips

- **Book accommodation early** in December–January; Havelock fills up fast during peak season.
- **Bring an extra snorkel** — saltwater kills budget snorkels quickly.
- **Depths are real** — even at a "shallow reef," an unsupervised duck dive to 15m carries risk. Always dive with a qualified buddy.
- **Sun protection** — equatorial UV is intense year-round. Pack SPF 50+ reef-safe sunscreen and a rash guard.
- **Ear care** — dry your ears with isopropyl alcohol drops after every session to prevent swimmer's ear.

The Andamans reward you for getting there. Few places on earth offer the combination of accessibility, conditions, and raw marine life density that Havelock delivers between November and April.`,
  },
  {
    title: "How to Equalise for Freediving — Frenzel vs Valsalva",
    slug: "freediving-equalisation-frenzel-valsalva",
    category: "Technique" as PostCategory,
    metaDescription:
      "Equalisation is the most common limiting factor for new freedivers. This guide explains the difference between Valsalva and Frenzel techniques, when each applies, and how to train Frenzel without a pool.",
    publishedAt: "2026-01-22",
    tags: ["technique", "beginner", "equalization"],
    content: `Equalisation problems stop more new freedivers from progressing than any other single issue. If you cannot equalise comfortably, you cannot dive deeper — it is that simple. The good news: equalisaion is a learnable skill, and most people can dramatically improve in a few weeks of dry practice.

## What Equalisation Actually Does

As you descend, water pressure increases at 1 bar per 10 metres of depth. Your middle ear is an air-filled space connected to your throat via the Eustachian tube. When external pressure rises faster than the pressure in that air space, the eardrum is pushed inward — causing pain, then damage if you force it.

Equalisation is the act of adding air pressure to your middle ear to match the increasing external pressure. You must equalise **before** you feel discomfort, not after. By the time it hurts, your eardrum is already strained.

## Valsalva: The Default Technique

Most people learn Valsalva from scuba diving or from instinct: pinch the nose closed and blow against it. This forces air up the Eustachian tubes from the throat.

**Why it works shallowly:** At 0–10m, your lungs still have significant volume and pressure. There is residual air to push. Valsalva equalisation at these depths is usually effective.

**Why it fails deeper:** Below 10–15m, your lungs have compressed significantly. The volume of air available to push up your Eustachian tubes is reduced. Valsalva also risks forcing the Eustachian tube closed under pressure — a condition called a reverse block — which can prevent you from equalising at all and may cause barotrauma if you continue descending.

For freedivers, Valsalva is acceptable for the first 10 metres but **should not be used as the primary equalisation technique below that depth**.

## Frenzel: The Freediver's Technique

Frenzel equalisation uses the tongue as a piston to compress the air in your mouth and throat, pushing it up into the middle ear without involving the lungs at all.

The basic movement: close your glottis (the valve between your throat and lungs — the same action as holding your breath to lift something heavy), pinch your nose, and move your tongue upward and backward as if making a 'K' or 'T' sound. This tongue movement compresses the air trapped above the closed glottis and pops air into the Eustachian tubes.

**Dry drill to learn Frenzel:**
1. Sit upright, relax your jaw
2. Close your glottis — you know you have it closed if you try to breathe and nothing moves
3. Pinch your nose
4. Make a 'K' sound silently — feel your tongue rise toward the back of your palate
5. You should feel pressure in your ears

Practice this 20–30 times daily away from water until it becomes automatic. Most people achieve reliable Frenzel in 2–4 weeks of consistent dry practice.

## Mouthfill: The Deep Technique

Beyond 30–40m, even Frenzel becomes limited as the airway compresses and there is less gas to work with. The **mouthfill** technique (also called the BTV or Roaché method) involves filling the oral cavity with air before descending and using only that trapped pocket for all equalisations through the dive.

Mouthfill is an advanced skill covered in Molchanovs Wave 3 courses. Do not attempt it without instruction.

## Common Problems

**One ear equalises, the other doesn't:** Usually an anatomical difference in Eustachian tube size or angle. The harder side may need a head tilt — try tilting your hard ear slightly upward as you equalise.

**Equalisation stops working at a specific depth:** This typically indicates a congested or inflamed Eustachian tube. Do not dive when congested. Saline nasal rinse the morning before diving helps; xylometazoline (Otrivin) nasal spray is used by some freedivers but should not become a regular crutch.

**Pain after the dive:** Post-dive ear pain or muffled hearing means you forced a dive without completing equalisation. Rest for 48 hours and see a doctor if it persists.

Equalisation is a technique, not a talent. Train it dry, practise it consistently, and the depth will follow.`,
  },
  {
    title: "Molchanovs Wave 2 Course India — What to Expect",
    slug: "aida-2-course-india",
    category: "Certification" as PostCategory,
    metaDescription:
      "Considering a Molchanovs Wave 2 freediving course in India? This guide covers prerequisites, what you will learn, certification requirements, where to take the course, and typical costs in 2026.",
    publishedAt: "2026-02-01",
    tags: ["courses", "molchanovs", "certification"],
    content: `Molchanovs Wave 2 is Molchanovs' first open-water freediving certification — the level where you learn proper technique, safety protocols, and equalisation, and certify to depths of around 20 metres. It sits alongside AIDA 2, SSI Level 1 and PADI Freediver, which cover much the same ground; FAI does not favour one agency over another. Molchanovs was founded by world record holder Alexey Molchanov and builds on the teaching of his mother, Natalia Molchanova. In India, courses are run at a handful of locations year-round, primarily in the Andaman Islands, Goa, and Pondicherry.

## Prerequisites

Molchanovs Wave 2 has no formal prior freediving certification requirement. You need to be:

- 18+ years old (16–18 with parental consent)
- Able to swim 200 metres comfortably (non-stop, any style)
- In good general health — a medical self-declaration is required; certain conditions (asthma, ear surgery, heart conditions) require a doctor's sign-off

No scuba licence or previous breath-hold experience is needed. Completing Wave 1 (pool only) first is recommended but not mandatory.

## Course Structure

A standard Molchanovs Wave 2 course runs **2–3 days** and includes three components:

**Theory (4–6 hours):** Freediving physiology, the mammalian dive reflex, lung physiology, equalisation techniques, freediving safety rules, and equipment. The Molchanovs online learning platform (Molchanovs.com) delivers pre-course study material you complete before arriving — this keeps in-water time focused on technique.

**Pool/Confined Water Sessions (4–6 hours):** Static apnea (STA), dynamic apnea with fins (DYN), and basic rescue techniques. You will practice buddy procedures, turns, and surface protocols. Equalisation drills begin in the pool.

**Open Water Sessions (6–8 hours):** Constant weight freediving, free immersion, duck dives, and depth orientation. Sessions happen over two half-days at depth.

## Certification Requirements

To pass Molchanovs Wave 2 you must complete:

- **STA:** 2 minutes 30 seconds static breath-hold
- **DYN:** 50 metres dynamic with fins
- **CWT:** 20 metres constant weight

These are pass thresholds — most students exceed them comfortably by course end. The STA requirement is the most anxiety-inducing for new students; the 2:30 is achievable with proper relaxation technique for almost everyone.

## Where to Take the Course in India

**Andaman Islands (Havelock):** Best conditions November–April. Several operators on Havelock offer Molchanovs-certified instruction. Book 2–4 weeks ahead in peak season.

**Goa:** Year-round courses available; off-season water visibility is reduced. Suitable for pool-heavy certification prep before an Andaman open-water trip.

**Pondicherry:** Flat, calm sea conditions off the coast; limited depth compared to Andaman (15–20m max without moving away from shore). Good for beginners nervous about deep open water.

## Typical Cost (2026)

Course fees in India range from **₹15,000 to ₹35,000** depending on location, operator, and what is included. Andaman-based courses typically cost more due to logistics but include better open-water conditions. Equipment rental is usually included or available at modest additional cost.

International certification processing (Molchanovs digital card) costs approximately ₹2,000–₹3,000 extra.

## What Comes Next

Molchanovs Wave 2 certifies you to dive to approximately 20m with a trained buddy. From here, the progression is:

- **Molchanovs Wave 3** — 30m, advanced technique, mouthfill equalisation
- **Molchanovs Wave 4** — 40m, competition preparation, no-fins technique
- **Molchanovs Instructor** — teaching pathway

Most recreational freedivers are happy at Wave 2 or Wave 3. The Molchanovs certification is internationally recognised and accepted at freediving operators worldwide.`,
  },
  {
    title: "Freediving vs Scuba Diving — Key Differences for Indian Divers",
    slug: "freediving-vs-scuba-diving-india",
    category: "Technique" as PostCategory,
    metaDescription:
      "Choosing between freediving and scuba diving in India? This guide breaks down the key differences in equipment, cost, experience, and learning curve to help you decide which suits you.",
    publishedAt: "2026-02-10",
    tags: ["beginner", "comparison", "scuba"],
    content: `Both freediving and scuba diving let you explore the underwater world — but they deliver completely different experiences, require different equipment, and attract different personalities. If you are deciding which path to take, understanding the genuine differences (not the marketing) will help you choose.

## Equipment

**Scuba diving** requires a BCD (buoyancy control device), regulator, air tank, wetsuit, mask, and fins. Renting this gear for a day typically costs ₹800–₹2,000 in India; buying your own entry-level kit runs ₹50,000–₹1,50,000.

**Freediving** requires a low-volume mask, long blade fins, a wetsuit (thinner than scuba), weight belt, and a lanyard for deeper dives. Rental costs ₹300–₹800 per session; buying entry-level gear runs ₹8,000–₹25,000.

Freediving gear is lighter, packs into a carry-on bag, and requires no specialist maintenance or refills.

## The Experience

This is where the differences are most profound.

**Scuba** gives you time. With 45–90 minutes of air, you can hover, examine, photograph, and explore methodically. You can neutrally buoyant at depth without any effort. It is the better choice for wrecks, deep reefs, and detailed marine biology study.

**Freediving** gives you presence. A single breath-hold dive creates an intensity of focus that scuba cannot replicate. There are no bubbles to scare fish, no equipment noise. Dolphins, whale sharks, and large pelagics consistently behave differently around freedivers — they approach rather than flee. Many underwater photographers have switched to freediving for this reason.

## Cost Over Time

Scuba diving has ongoing costs: tank fills (₹300–₹500 each), equipment servicing, and guided dives because independent diving requires two qualified people with full kit.

Freediving's ongoing costs are minimal after certification. Two certified freedivers with basic gear can dive independently anywhere with good conditions.

**Course cost comparison in India:**
- PADI Open Water (scuba): ₹18,000–₹30,000
- Molchanovs Wave 2 (freediving): ₹15,000–₹35,000

Initial course costs are roughly equivalent.

## Depth and Time

Scuba is constrained by **no-decompression limits (NDL)** — the time you can spend at a given depth before dissolved nitrogen requires a decompression stop on ascent. At 30m, NDL is approximately 20 minutes on air.

Freediving is constrained by **breath-hold duration and equalization ability**. A trained recreational freediver might dive to 20–30m for 1–2 minutes per dive, resting 2–3 minutes between dives.

Neither is objectively "deeper" for recreational purposes — most marine life worth seeing is found at 5–25m.

## Safety Model

Both activities are safe when practised correctly; the risk profiles are different.

Scuba's primary risks are decompression sickness (ascending too fast or ignoring NDL) and equipment failure. These risks are managed through training and gear maintenance.

Freediving's primary risk is **shallow water blackout** — loss of consciousness due to hypoxia on ascent. This is entirely preventable through the buddy system: one diver down, one watching from the surface at all times. Never freedive alone.

## Which Should You Choose?

**Choose scuba if:** You want extended bottom time, you are interested in wrecks or technical diving, you prefer a methodical exploratory pace, or you are not comfortable with breath-holding.

**Choose freediving if:** You swim or do yoga regularly, you want a more athletic/meditative water experience, you travel frequently and want minimal gear, or you want to interact naturally with large marine life.

Many serious underwater enthusiasts do both — scuba for extended exploration, freediving for photography and encounters. The skills are complementary rather than competitive.`,
  },
  {
    title: "Top 5 Freediving Fins for Beginners in India (2026)",
    slug: "freediving-fins-beginners-india",
    category: "Gear" as PostCategory,
    metaDescription:
      "The right pair of freediving fins can transform your diving. This guide reviews the top 5 fins available in India for beginners — from budget options to the best price-to-performance choices.",
    publishedAt: "2026-02-18",
    tags: ["gear", "fins", "beginner"],
    content: `Freediving fins are longer, stiffer, and fundamentally different from scuba fins. They are optimised for the long, efficient kick that covers depth efficiently with minimal oxygen consumption. Choosing the right pair matters — a poor-fitting foot pocket or unsuitable blade stiffness will undo your technique before you even get in the water.

## What to Look For

**Blade stiffness:** Rated soft, medium, hard, or carbon. Beginners almost always benefit from soft to medium stiffness — it is more forgiving of imperfect kick technique and requires less leg strength. Stiff or carbon blades require precise technique; in inexperienced fins, they create drag rather than propulsion.

**Foot pocket fit:** More important than the blade. A loose foot pocket creates energy loss on every kick; too tight causes cramps. Try fins with a thin fin sock (2mm neoprene) and size up if between sizes.

**Blade material:** Fiberglass and plastic blades are appropriate for beginners. Carbon fiber is excellent but fragile, expensive, and overkill until you have consistent technique.

## Top 5 Choices Available in India

### 1. Molchanovs Priduct Fins — Best Overall Choice

**Price range: ₹18,000–₹28,000**

Molchanovs fins are designed in direct collaboration with world record holders Alexey Molchanovs and Natalia Molchanovs — the same family behind the Molchanovs certification system. The blades deliver a progressive flex curve that rewards clean technique without punishing imperfect kicks, making them excellent from Wave 2 through advanced competition. The foot pockets are anatomically shaped and available in a wide size range. If you are serious about freediving long-term, Molchanovs fins are the gear the world's top freedivers actually train in.

### 2. Cressi Gara Modular — Best Budget Fiberglass

**Price range: ₹7,000–₹10,000**

The Gara Modular uses a replaceable fiberglass blade (soft or medium available) with Cressi's comfortable rubber foot pocket. The modular design means you can upgrade just the blade later without buying new pockets. Widely available in Indian dive shops and online. A solid entry-level option if Molchanovs fins are outside your current budget.

### 3. Mares Razor Pro — Mid-Range Alternative

**Price range: ₹9,000–₹14,000**

The Razor Pro has a thermoplastic rubber blade with good flex characteristics for beginners. Mares has reasonable Indian market distribution, making service and replacement easier. Slightly stiffer than the Gara Modular — suits swimmers with good kick technique.

### 4. Omer Stingray — Entry-Level Budget Option

**Price range: ₹4,500–₹7,000**

Omer's entry-level fin is the most affordable option on this list. Plastic blade, straightforward foot pocket. Perfectly functional for a first Molchanovs Wave 2 course or recreational diving before committing to a higher-end pair.

### 5. Beuchat Mundial One — Performance Step-Up

**Price range: ₹14,000–₹20,000**

For those who want a fiberglass performance fin short of Molchanovs, the Mundial One offers competition-grade performance. Medium stiffness fiberglass blade, refined foot pocket, and good depth stability. It will serve you through Wave 3 without needing an upgrade, though serious athletes tend to move to Molchanovs as they progress.

## Where to Buy in India

**Goa:** Diving shops in Baga and Calangute stock Cressi, Mares, and Beuchat; availability varies seasonally.

**Andaman (Havelock):** Dive centres rent and occasionally sell gear; selection is limited outside peak season.

**Online:** Amazon India and dedicated dive gear importers (DiveIndia, ScubaTech) carry most of the above brands. Sizing is a risk without trying on — order from shops that accept returns, and always measure your foot length against the manufacturer's size chart.

## One More Thing: Fin Bags

Freediving fins are long and fragile. Buy a fin bag (₹800–₹1,500) at the same time. Checked luggage without a bag destroys blade tips within two flights.`,
  },
];

export function getStaticPost(slug: string): StaticPost | undefined {
  return STATIC_POSTS.find((p) => p.slug === slug);
}
