import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Underwater Photography for Freedivers — India Guide | FAI",
  description:
    "Learn underwater photography as a freediver: camera gear, housing selection, settings for Indian waters, composition tips, post-processing, and the best locations to shoot.",
  keywords: [
    "underwater photography freediving",
    "underwater photography India",
    "freediving photography",
    "underwater camera housing",
    "underwater photography tips",
    "GoPro underwater freediving",
    "underwater photography Andaman",
    "freediving photos India",
  ],
  alternates: { canonical: "https://freedivingindia.org/learn/underwater-photography" },
  openGraph: {
    title: "Underwater Photography for Freedivers | FAI",
    description:
      "From action cams to mirrorless housings — how to capture stunning freediving images in Indian waters.",
    url: "https://freedivingindia.org/learn/underwater-photography",
    type: "article",
  },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Underwater Photography for Freedivers — India Guide",
  description:
    "Complete guide to freediving photography in India: gear, settings, composition, post-processing, and best locations.",
  url: "https://freedivingindia.org/learn/underwater-photography",
  author: { "@type": "Organization", name: "Freediving Association of India" },
  publisher: { "@type": "Organization", name: "Freediving Association of India", url: "https://freedivingindia.org" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What camera is best for underwater photography while freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For beginners, action cameras like the GoPro Hero 12 or Insta360 X4 are excellent — compact, neutrally buoyant in a housing, and produce great wide-angle footage. For serious photography, Sony A7C or A6700 in a Nauticam or Ikelite housing delivers professional results.",
      },
    },
    {
      "@type": "Question",
      name: "How deep can I take my camera while freediving?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Waterproof action cameras are typically rated to 10–60m depending on housing. Mirrorless/DSLR housings designed for freediving are rated to 100m+. Always stay well within the housing rating. Pressure gates on ports can fail at depth — never exceed your housing's rated depth.",
      },
    },
    {
      "@type": "Question",
      name: "Why do my underwater photos look blue/green?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Water absorbs red wavelengths first, leaving images with a blue-green cast. Solutions: shoot in RAW and correct colour balance in post; use a red or magenta filter (for natural light shooting at 3–15m); add a strobe or video light to restore true colour.",
      },
    },
    {
      "@type": "Question",
      name: "Should I use a strobe or video light for freediving photography?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Strobes are ideal for still photography — they freeze motion and restore colour. Video lights work for both video and stills but create backscatter in particle-heavy water. For freediving at Indian sites with moderate visibility (5–15m), a compact video light like the Kraken Solar Flare Mini is versatile.",
      },
    },
    {
      "@type": "Question",
      name: "How do I avoid backscatter in underwater photos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Backscatter is caused by particles illuminated by your light source. Position strobes on long arms angled away from the lens axis. Shoot downward or horizontal to avoid stirring up sand. In turbid water, turn off strobes and rely on natural light from above.",
      },
    },
    {
      "@type": "Question",
      name: "What is the best underwater photography location in India?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The Andaman Islands (especially Havelock / Swaraj Dweep) offer the best visibility — 15–30m in the dry season. Netrani Island in Karnataka is exceptional for whale sharks and manta rays. Lakshadweep is world-class but access is restricted.",
      },
    },
    {
      "@type": "Question",
      name: "Can I take a camera while doing a freediving course?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Most instructors ask students not to use cameras during training dives to maintain full focus on technique and safety. After completing your AIDA 2★ course, you can freely incorporate a camera into recreational dives.",
      },
    },
    {
      "@type": "Question",
      name: "What shutter speed should I use for underwater photography?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Use 1/200s or faster to freeze fish movement. In natural light without strobes, 1/60–1/125s can work for slower subjects like turtles. With strobes, set your shutter to your camera's sync speed (typically 1/200s or 1/250s for mirrorless cameras).",
      },
    },
  ],
};

const cameras = [
  {
    level: "Beginner",
    levelColor: "#22c55e",
    name: "Action Camera (GoPro / Insta360)",
    desc: "Compact, wide-angle, neutrally buoyant, and tough. The GoPro Hero 12 and Insta360 Ace Pro shoot 5K and are excellent in tropical Indian waters. Add a red filter for natural light dives at 3–12m.",
    pros: ["Affordable (₹25,000–₹50,000 with housing)", "Buoyancy close to neutral", "Easy one-hand operation", "Great video & time-lapse"],
    cons: ["Fixed wide lens — no macro", "Low-light performance limited", "Compressed RAW only on top models"],
    cost: "₹25,000 – ₹55,000",
  },
  {
    level: "Intermediate",
    levelColor: "#f59e0b",
    name: "Compact Camera (Sony RX100 / Canon G7X)",
    desc: "Large sensor in a small body. Sony RX100 VII in a Nauticam housing is a favourite freediving setup — RAW, good low light, and port options for wide + macro.",
    pros: ["RAW files", "Zoom + macro capability", "Better low-light than action cams", "Port system for lens options"],
    cons: ["Housing cost rivals the camera (₹60,000–₹90,000)", "Slightly more bulky", "Floats / sinks depend on housing + port"],
    cost: "₹90,000 – ₹1,60,000",
  },
  {
    level: "Advanced",
    levelColor: "#7B61FF",
    name: "Mirrorless (Sony A7C / A6700 / Olympus OM-5)",
    desc: "Professional image quality, interchangeable lenses, and full port systems. Nauticam, Ikelite, and Saga housings are popular. The Olympus OM-5 is natively waterproof to 45m — an excellent freediving choice.",
    pros: ["Maximum image quality", "Full lens system (fisheye to macro)", "Best low-light performance", "Complete manual control"],
    cons: ["Expensive total system (₹2,00,000–₹6,00,000)", "Heavy above water", "Significant learning curve"],
    cost: "₹2,00,000 – ₹6,00,000+",
  },
];

const settings = [
  {
    setting: "Shutter Speed",
    value: "1/200s – 1/500s",
    why: "Freezes fish movement. Go higher (1/500s) for fast-moving pelagics. With strobes, match your sync speed.",
  },
  {
    setting: "Aperture",
    value: "f/8 – f/11",
    why: "Wide depth of field keeps both subject and reef in focus. Widen (f/5.6) for subject-only isolation.",
  },
  {
    setting: "ISO",
    value: "100 – 400",
    why: "Keep ISO low in well-lit tropical water. Raise to 800–1600 when shooting in cave systems or on overcast days.",
  },
  {
    setting: "White Balance",
    value: "Custom / RAW",
    why: "Shoot RAW and set correct white balance in post. Custom WB on a grey card at depth gives the most accurate results.",
  },
  {
    setting: "Drive Mode",
    value: "Continuous (4–10fps)",
    why: "Burst mode during subject approach increases your keeper rate. Storage is cheap; missed moments are not.",
  },
  {
    setting: "Focus Mode",
    value: "AF-C / Animal Eye-AF",
    why: "Continuous autofocus tracks moving fish. Modern cameras with animal eye-AF (Sony, OM System) excel in underwater environments.",
  },
];

const compositionTips = [
  {
    title: "Rule of Thirds",
    desc: "Place your subject at an intersection of the compositional grid rather than dead centre. Leave space in the direction the fish is swimming — it adds dynamism and a sense of movement.",
    icon: "grid_on",
  },
  {
    title: "Shoot Up — Use the Light",
    desc: "Position below and shoot upward toward the surface light. Blue-water backgrounds, light rays, and silhouettes are all created by this angle. It is the single most powerful composition in freediving photography.",
    icon: "arrow_upward",
  },
  {
    title: "Get as Close as Possible",
    desc: "Water reduces clarity over distance — get within 1m of your subject whenever safe to do so. A wide lens at close range creates dramatic perspective distortion that makes images feel immersive.",
    icon: "zoom_in",
  },
  {
    title: "Incorporate a Human",
    desc: "A freediver in frame gives scale, emotion, and storytelling. A diver silhouette against a blue-water column is one of the most compelling images in ocean photography. Position them near the surface light.",
    icon: "person",
  },
  {
    title: "Silhouettes",
    desc: "Expose for the bright surface — your subject becomes a striking dark silhouette against the blue. Works best with distinctive shapes: mantas, turtles, freedivers, or schools of fish.",
    icon: "flare",
  },
  {
    title: "Patience Over Chasing",
    desc: "Hovering still and letting subjects approach you produces far better images than pursuing them. A calm diver with controlled breathing is invisible to most marine life within 30 seconds.",
    icon: "hourglass_empty",
  },
];

const locations = [
  {
    name: "Andaman Islands — Havelock / Neil",
    visibility: "15–30m",
    season: "Nov – May",
    highlights: "Reef sharks, turtles, giant clams, Napoleon wrasse, manta rays (season-dependent). The most consistent visibility in India.",
    rating: 5,
  },
  {
    name: "Netrani Island, Karnataka",
    visibility: "10–25m",
    season: "Oct – Feb",
    highlights: "Whale sharks (seasonal), leopard sharks, enormous schools of barracuda and snapper, reef environments at 5–20m.",
    rating: 5,
  },
  {
    name: "Lakshadweep",
    visibility: "20–40m",
    season: "Oct – May",
    highlights: "World-class hammerhead aggregations, mantas, pristine coral, crystal lagoons. Limited access — requires special permits.",
    rating: 5,
  },
  {
    name: "Pondicherry / Tamil Nadu Coast",
    visibility: "3–10m",
    season: "Jan – Mar",
    highlights: "Rocky reef, moray eels, octopus, Pondicherry sharks, colourful coral at 5–15m. Variable conditions but accessible.",
    rating: 3,
  },
  {
    name: "Bhogwe / Tarkarli, Maharashtra",
    visibility: "3–8m",
    season: "Oct – Feb",
    highlights: "River-meets-ocean environments, Olive Ridley turtles during season. Lower visibility but lush macro subjects near rocky ledges.",
    rating: 3,
  },
];

export default function UnderwaterPhotographyPage() {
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
          Learn · Photography
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          Underwater Photography
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Capture the silence of a freedive — from choosing your first housing to
          composing blue-water silhouettes. A practical guide built for Indian conditions.
        </p>
      </div>

      {/* Section 1: Gear */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-2">
          1. Camera Systems
        </h2>
        <p className="font-body text-on-surface-variant mb-8 text-sm">
          Match your system to your experience level and dive depth. More gear is not better
          when it compromises your breath-hold.
        </p>
        <div className="space-y-6">
          {cameras.map((cam) => (
            <div
              key={cam.name}
              className="p-7 rounded-2xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
            >
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1 rounded"
                  style={{ background: `${withAlpha(cam.levelColor, "15")}`, color: cam.levelColor, border: `1px solid ${withAlpha(cam.levelColor, "30")}` }}
                >
                  {cam.level}
                </span>
                <h3 className="font-headline text-2xl font-bold text-on-surface">{cam.name}</h3>
                <span className="ml-auto font-body text-sm font-medium" style={{ color: "var(--fai-accent)" }}>{cam.cost}</span>
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-5">{cam.desc}</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Pros</p>
                  <ul className="space-y-1">
                    {cam.pros.map((p) => (
                      <li key={p} className="flex items-start gap-2 font-body text-sm text-on-surface-variant">
                        <span className="text-xs mt-0.5" style={{ color: "#22c55e" }}>✓</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant mb-2">Cons</p>
                  <ul className="space-y-1">
                    {cam.cons.map((c) => (
                      <li key={c} className="flex items-start gap-2 font-body text-sm text-on-surface-variant">
                        <span className="text-xs mt-0.5" style={{ color: "#ff716c" }}>✕</span> {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Camera Settings */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          2. Camera Settings for Tropical Waters
        </h2>
        <div className="overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ background: "rgba(var(--fai-accent-rgb),0.06)" }}>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Setting</th>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Starting Value</th>
                <th className="text-left px-5 py-3 font-label text-xs uppercase tracking-widest text-on-surface-variant">Why</th>
              </tr>
            </thead>
            <tbody>
              {settings.map((s, i) => (
                <tr key={s.setting} style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : undefined }}>
                  <td className="px-5 py-4 text-on-surface font-medium whitespace-nowrap">{s.setting}</td>
                  <td className="px-5 py-4 whitespace-nowrap" style={{ color: "var(--fai-accent)" }}>{s.value}</td>
                  <td className="px-5 py-4 text-on-surface-variant leading-relaxed">{s.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Breath Control for Photography */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          3. Breath Control While Shooting
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div
            className="p-6 rounded-xl"
            style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
          >
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
              The Photographer&apos;s Paradox
            </h3>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4">
              Photography demands mental focus — which competes with relaxed breath-hold. The excitement of a rare
              sighting can cause you to tense up and exhale prematurely. The solution is to build your freediving
              base first, then layer photography on top.
            </p>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              A freediver who can comfortably hold for 3 minutes can shoot for 90 seconds with focus to spare.
              An uncomfortable freediver with a 1-minute breath-hold has almost no time to compose a shot.
            </p>
          </div>
          <div
            className="p-6 rounded-xl"
            style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
          >
            <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
              Shooting Technique Tips
            </h3>
            <ul className="space-y-3">
              {[
                "Descend to your shooting depth before you start composing — use the first 15 seconds to equalise and stabilise.",
                "Set your camera in burst mode and take multiple shots — you will cull on land.",
                "Hold the camera steady before pressing the shutter — exhale control reduces camera shake.",
                "Scan the scene wide, then zoom in mentally — identify your best subject before approaching.",
                "Leave the bottom 30 seconds of your breath-hold for a controlled, relaxed ascent.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-3 font-body text-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-base flex-shrink-0 mt-0.5" style={{ color: "var(--fai-accent)" }}>
                    check_circle
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 4: Composition */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          4. Composition Techniques
        </h2>
        <div className="grid md:grid-cols-2 gap-5">
          {compositionTips.map((tip) => (
            <div
              key={tip.title}
              className="p-6 rounded-xl"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <span className="material-symbols-outlined text-2xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                {tip.icon}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">{tip.title}</h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{tip.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Post-Processing */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          5. Post-Processing Underwater Images
        </h2>
        <div className="space-y-4">
          {[
            {
              step: "1",
              title: "Correct White Balance First",
              desc: "In Lightroom / Capture One, use an eyedropper on a neutral grey area (sand, rocks, or a diver's wetsuit). Underwater RAW files often need white balance pushed into the 8000–12000K range to remove the blue cast.",
            },
            {
              step: "2",
              title: "Raise Clarity & Dehaze",
              desc: "Underwater images often suffer from low contrast due to light scatter. Add +15–30 Clarity and +10–20 Dehaze to increase micro-contrast and give the image depth. Avoid over-doing it — skin and coral textures should look natural.",
            },
            {
              step: "3",
              title: "Boost Reds & Oranges in HSL",
              desc: "Water absorbs red light. In the HSL panel, raise Reds and Oranges luminance to restore warmth to coral, fish, and skin tones. A small lift (+10–25) makes a big difference on warm-subject images.",
            },
            {
              step: "4",
              title: "Spot Heal Backscatter",
              desc: "White dots from backscatter (illuminated particles) are removed with the Heal/Clone tool. Work systematically across the background on dark water areas. In burst mode, pick the frame with fewest particles.",
            },
            {
              step: "5",
              title: "Sharpen Selectively",
              desc: "Apply sharpening with masking: hold Alt while moving the Sharpening Masking slider to confine sharpening to edges. This prevents amplifying noise in the blue water background.",
            },
            {
              step: "6",
              title: "Export for Social vs Print",
              desc: "For Instagram / WhatsApp: export JPEG at 2000px on the long edge, sRGB, quality 85. For print: full resolution TIFF or 300dpi JPEG. Underwater images look best with a subtle dark vignette to focus attention inward.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-6 rounded-xl flex gap-5 items-start"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <div
                className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full font-headline font-bold text-sm"
                style={{ background: "rgba(var(--fai-accent-rgb),0.12)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}
              >
                {item.step}
              </div>
              <div>
                <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{item.title}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 6: India Locations */}
      <section className="mb-16">
        <h2 className="font-headline text-4xl font-bold text-on-surface mb-6">
          6. Best Locations for Underwater Photography in India
        </h2>
        <div className="space-y-5">
          {locations.map((loc) => (
            <div
              key={loc.name}
              className="p-6 rounded-xl"
              style={{ background: "rgba(var(--fai-accent-rgb),0.03)", border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}
            >
              <div className="flex flex-wrap items-start gap-4 mb-3">
                <h3 className="font-headline text-xl font-bold text-on-surface flex-1">{loc.name}</h3>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} style={{ color: i < loc.rating ? "var(--fai-accent)" : "rgba(163,171,189,0.3)", fontSize: 16 }}>★</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-6 mb-3">
                <div>
                  <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">Visibility</span>
                  <p className="font-body text-sm text-on-surface mt-0.5">{loc.visibility}</p>
                </div>
                <div>
                  <span className="font-label text-[10px] uppercase tracking-wider text-on-surface-variant">Best Season</span>
                  <p className="font-body text-sm text-on-surface mt-0.5">{loc.season}</p>
                </div>
              </div>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed">{loc.highlights}</p>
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
          Improve Your Breath-Hold First
        </h2>
        <p className="font-body text-on-surface-variant text-sm mb-6 max-w-md mx-auto">
          Great underwater photos start with a relaxed, long breath-hold. Build your freediving
          base with an AIDA 2★ course — then the camera becomes an extension of your dive, not a distraction.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/courses" className="fai-btn">Browse Courses</Link>
          <Link href="/tools/breath-hold-tracker" className="fai-btn-ghost">Track Breath-Holds</Link>
          <Link href="/learn" className="fai-btn-ghost">Learn Hub</Link>
        </div>
      </section>
    </main>
  );
}
