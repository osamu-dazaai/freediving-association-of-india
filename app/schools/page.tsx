import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Recommended Freediving Schools Worldwide",
  description:
    "FAI's curated list of world-class freediving schools — Apnea Bali, Camotes Freediving, Kaizen Freediving, Autonomous Training Amed. Contact info, specialisms, and locations.",
  keywords: [
    "freediving schools world",
    "Apnea Bali",
    "Camotes Freediving",
    "Kaizen Freediving",
    "Autonomous Training Amed",
    "best freediving school",
    "freediving instructor abroad",
  ],
  alternates: { canonical: "https://www.freedivingassociation.org/schools" },
  openGraph: {
    title: "Recommended Freediving Schools Worldwide | FAI",
    description:
      "World-class freediving schools handpicked by FAI — from Bali to the Philippines.",
    url: "https://www.freedivingassociation.org/schools",
    type: "article",
  },
};

interface School {
  name: string;
  location: string;
  country: string;
  tagline: string;
  badge?: string;
  instructor: string;
  instructorNote?: string;
  certifications: string[];
  specialities: string[];
  description: string;
  website: string;
  instagram?: string;
  mapEmbed: string; // Google Maps embed src
  mapLink: string;  // Full Google Maps URL
}

const schools: School[] = [
  {
    name: "Apnea Bali",
    location: "Amed, Bali",
    country: "Indonesia",
    tagline: "Women-led freediving excellence in Bali",
    badge: "Women-led",
    instructor: "Mirela Kardasevic & team",
    certifications: ["AIDA", "Molchanovs"],
    specialities: [
      "Women's retreats and women-only courses",
      "Beginner through advanced depth training",
      "Yoga and breathwork integration",
      "Underwater photography",
    ],
    description:
      "Apnea Bali is one of Southeast Asia's most respected freediving centres, built and led primarily by women. Based in Amed — Bali's crystal-clear freediving mecca — the school has earned a reputation for exceptional teaching standards and a uniquely welcoming atmosphere. Their women's retreat programmes are internationally recognised, drawing students from across Asia and Europe. The house reef drops sharply to 40m, and the marine life (including the famous USAT Liberty wreck) is extraordinary. Apnea Bali offers AIDA and Molchanovs certifications up to instructor level, and their approach to breathwork and yoga-informed relaxation technique sets them apart.",
    website: "apneabali.com",
    instagram: "@apneabali",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31627.35!2d115.642!3d-8.346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd1f5a52f7f6b0d%3A0x1234!2sAmed%2C+Bali%2C+Indonesia!5e0!3m2!1sen!2sin!4v1",
    mapLink: "https://maps.google.com/?q=Amed,+Bali,+Indonesia",
  },
  {
    name: "Camotes Freediving",
    location: "Camotes Islands",
    country: "Philippines",
    tagline: "Train with a world champion in the Philippines",
    instructor: "Thibault Ciccione",
    instructorNote: "AIDA World Champion, multiple world records",
    certifications: ["AIDA", "Molchanovs"],
    specialities: [
      "Depth coaching from a world record holder",
      "Competition preparation and performance mindset",
      "Monofin and bifin technique refinement",
      "Small group intensive courses",
    ],
    description:
      "Camotes Freediving is the school of Thibault Ciccione — AIDA World Champion and one of the most accomplished competitive freedivers of his generation. Located on the pristine Camotes Islands in Cebu, the school offers some of the most advanced depth coaching available anywhere in the world. Training with Thibault means learning technique from the inside: the nuances of the freefall, mouthfill equalization under pressure, and the mental frameworks that separate good freedivers from elite ones. The Camotes site features excellent visibility, calm protected waters, and a community atmosphere that draws serious athletes from across Asia and Europe. Courses fill quickly — booking well in advance is recommended.",
    website: "camotesfreediving.com",
    instagram: "@camotesfreediving",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126876.12!2d124.018!3d10.668!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33a9c7e5f5b5c8b1%3A0x5678!2sCamotes+Islands%2C+Philippines!5e0!3m2!1sen!2sin!4v1",
    mapLink: "https://maps.google.com/?q=Camotes+Islands,+Philippines",
  },
  {
    name: "Kaizen Freediving",
    location: "Amed, Bali",
    country: "Indonesia",
    tagline: "Technique-first freediving education",
    instructor: "Sergei Minaev",
    certifications: ["AIDA"],
    specialities: [
      "Biomechanics and hydrodynamics focus",
      "Video analysis and technique feedback",
      "Mouthfill and equalization mastery",
      "Advanced depth and competitive prep",
    ],
    description:
      "Kaizen Freediving, founded by Sergei Minaev in Amed, Bali, takes a precision-engineering approach to freediving education. Kaizen (Japanese for 'continuous improvement') is the philosophy here — every dive is analysed, every inefficiency addressed. Sergei's method draws on biomechanics, hydrodynamics, and detailed video review to help students identify and eliminate the technical flaws that limit depth. The school attracts intermediate and advanced freedivers who have plateaued and want to break through. The Amed site — shared with Apnea Bali — offers some of the best depth training conditions in Asia: calm, warm water with excellent visibility and a reef that drops to beyond training depths.",
    website: "kaizen-freediving.com",
    instagram: "@kaizen_freediving",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15813.5!2d115.642!3d-8.346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd1f5a52f7f6b0d%3A0x5555!2sAmed%2C+Bali%2C+Indonesia!5e0!3m2!1sen!2sin!4v1",
    mapLink: "https://maps.google.com/?q=Amed,+Bali,+Indonesia",
  },
  {
    name: "Autonomous Training",
    location: "Amed, Bali & Superhome",
    country: "Indonesia",
    tagline: "Structured depth progression for independent freedivers",
    instructor: "Autonomous Training team",
    certifications: ["AIDA", "Molchanovs"],
    specialities: [
      "Self-directed depth training programmes",
      "Freediving Amed — open water training packages",
      "Superhome — pool and dryland training facility",
      "Long-term training camp format",
    ],
    description:
      "Autonomous Training operates across two sites — Freediving Amed for open water depth work and Superhome for pool and dryland conditioning — offering a uniquely comprehensive training environment. The concept is built around empowering freedivers to understand their own physiology and training needs, rather than relying entirely on instructor-led sessions. Programmes are structured around multi-week camps where students follow a periodised depth progression, with coached sessions and independent practice days alternating. This model suits dedicated freedivers who want to make significant depth gains over a concentrated period. The dual Amed/Superhome setup means students can work on static apnea, CO₂ tables, and breathwork on off-water days — making every day of the camp productive.",
    website: "freedivingamed.com",
    instagram: "@freedivingamed",
    mapEmbed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15813.5!2d115.650!3d-8.340!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd1f5a52f7f6b0d%3A0x6666!2sAmed%2C+Bali%2C+Indonesia!5e0!3m2!1sen!2sin!4v1",
    mapLink: "https://maps.google.com/?q=Amed,+Bali,+Indonesia",
  },
];

export default function SchoolsPage() {
  return (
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
          World Schools
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6 leading-none">
          Recommended<br />Freediving Schools
        </h1>
        <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
          FAI-recommended schools from around the world, selected for
          teaching quality, safety standards, and the calibre of their
          instructors. Each school has trained Indian freedivers.
        </p>
        <div
          className="mt-6 p-4 flex items-start gap-3"
          style={{
            background: "rgba(var(--fai-accent-rgb),0.04)",
            border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
            borderRadius: 8,
          }}
        >
          <span
            className="material-symbols-outlined text-lg mt-0.5 flex-shrink-0"
            style={{ color: "var(--fai-accent)" }}
          >
            info
          </span>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            These schools are recommended based on FAI&apos;s assessment of their
            standards. Indian freedivers travelling abroad for training are
            encouraged to contact the school directly to discuss goals and
            availability before booking.
          </p>
        </div>
      </section>

      {/* School cards */}
      <section className="px-6 max-w-6xl mx-auto space-y-14 mb-24">
        {schools.map((s, i) => (
          <div key={s.name} className="glass neon-border overflow-hidden">
            {/* Map embed */}
            <div style={{ height: 240, position: "relative" }}>
              <iframe
                src={s.mapEmbed}
                width="100%"
                height="100%"
                style={{ border: 0, display: "block", filter: "saturate(0.7) brightness(0.85)" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Map of ${s.name}`}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 60,
                  background: "linear-gradient(transparent, rgba(6,14,27,0.9))",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  left: 16,
                  fontFamily: "var(--font-headline)",
                  fontSize: "0.42rem",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: "rgba(var(--fai-accent-rgb),0.7)",
                  background: "rgba(6,14,27,0.7)",
                  padding: "3px 8px",
                  borderRadius: 4,
                  backdropFilter: "blur(8px)",
                }}
              >
                {`${String(i + 1).padStart(2, "0")} / ${String(schools.length).padStart(2, "0")}`}
              </div>
            </div>

            {/* Content */}
            <div className="p-8">
              {/* Header row */}
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h2 className="font-headline text-2xl font-bold text-on-surface">
                      {s.name}
                    </h2>
                    {s.badge && (
                      <span
                        className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                        style={{
                          background: "rgba(255,105,180,0.12)",
                          border: "1px solid rgba(255,105,180,0.35)",
                          borderRadius: 4,
                          color: "#ffb3d9",
                        }}
                      >
                        {s.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm" style={{ color: "var(--color-secondary)" }}>
                      location_on
                    </span>
                    <span className="font-body text-sm text-on-surface-variant">
                      {s.location}, {s.country}
                    </span>
                  </div>
                </div>
                <a
                  href={`https://${s.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fai-btn-ghost text-sm"
                  style={{ flexShrink: 0 }}
                >
                  Visit Website →
                </a>
              </div>

              <p
                className="font-headline text-base font-medium mb-4"
                style={{ color: "var(--fai-accent)", opacity: 0.8 }}
              >
                {s.tagline}
              </p>

              {/* Instructor */}
              <div className="flex items-start gap-3 mb-6">
                <span
                  className="material-symbols-outlined text-lg flex-shrink-0 mt-0.5"
                  style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                >
                  person
                </span>
                <div>
                  <span className="font-headline text-sm font-bold text-on-surface">
                    {s.instructor}
                  </span>
                  {s.instructorNote && (
                    <span className="font-body text-xs text-on-surface-variant ml-2">
                      — {s.instructorNote}
                    </span>
                  )}
                </div>
              </div>

              {/* Certifications */}
              <div className="flex gap-2 flex-wrap mb-6">
                {s.certifications.map((c) => (
                  <span
                    key={c}
                    className="font-label text-[10px] uppercase tracking-widest px-3 py-1"
                    style={{
                      background: "rgba(var(--fai-accent-rgb),0.07)",
                      border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                      borderRadius: 4,
                      color: "var(--fai-accent)",
                    }}
                  >
                    {c}
                  </span>
                ))}
              </div>

              {/* Description */}
              <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
                {s.description}
              </p>

              {/* Specialities */}
              <div className="mb-6">
                <h3 className="font-headline text-sm font-bold text-on-surface mb-3">
                  What They Offer
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {s.specialities.map((sp) => (
                    <li key={sp} className="flex items-start gap-2">
                      <span
                        className="material-symbols-outlined text-sm mt-0.5 flex-shrink-0"
                        style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                      >
                        check_circle
                      </span>
                      <span className="font-body text-xs text-on-surface-variant">{sp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact row */}
              <div className="flex flex-wrap gap-4 pt-4" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
                <a
                  href={`https://${s.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-base" style={{ color: "var(--fai-accent)" }}>language</span>
                  {s.website}
                </a>
                {s.instagram && (
                  <span className="flex items-center gap-2 font-body text-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-base" style={{ color: "var(--fai-accent)" }}>photo_camera</span>
                    {s.instagram}
                  </span>
                )}
                <a
                  href={s.mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-base" style={{ color: "var(--color-secondary)" }}>map</span>
                  View on Google Maps
                </a>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="px-6 max-w-4xl mx-auto text-center">
        <div className="glass neon-border p-12" style={{ borderRadius: 12 }}>
          <h2 className="font-headline text-3xl font-bold text-on-surface mb-4">
            Looking for Schools in India?
          </h2>
          <p className="font-body text-on-surface-variant mb-8 max-w-xl mx-auto leading-relaxed">
            Find certified AIDA and Molchanovs instructors based in the
            Andamans, Chennai, and across India in our instructor directory.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/directory" className="fai-btn">
              Indian Instructor Directory
            </Link>
            <Link href="/locations" className="fai-btn-ghost">
              Dive Locations in India →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
