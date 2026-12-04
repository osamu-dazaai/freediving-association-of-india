import Link from "next/link";
import Image from "next/image";

const FOOTER_LINKS = [
  ["/learn", "Learn"],
  ["/courses", "Courses"],
  ["/locations", "Locations"],
  ["/events", "Events"],
  ["/competitions", "Competitions"],
  ["/records", "Records"],
  ["/blog", "Blog"],
  ["/directory", "Directory"],

  ["/gear", "Gear Guide"],
  ["/training", "Training"],
  ["/learn/nutrition", "Nutrition"],
  ["/tools", "Tools"],
  ["/glossary", "Glossary"],
  ["/safety", "Dive Safety"],
  ["/faq", "FAQ"],
  ["/plan", "Season Planner"],

  ["/privacy", "Privacy Policy"],
  ["/code-of-conduct", "Code of Conduct"],
] as const;

export default function Footer() {
  return (
    <footer
      className="relative py-16 px-8 overflow-hidden"
      style={{
        background: "#040c18",
        borderTop: "1px solid rgba(var(--fai-accent-rgb),0.18)",
        zIndex: 10,
      }}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-10">
        <div className="flex flex-col items-center md:items-start gap-3 shrink-0">
          {/* The mark is navy-on-white; on the near-black footer it needs a light
              plate to stay legible. The asset itself stays transparent. */}
          <div
            className="rounded-full bg-white flex items-center justify-center shrink-0"
            style={{ width: 80, height: 80, padding: 5 }}
          >
            <Image
              src="/logo.png"
              alt="Freediving Association of India"
              width={70}
              height={70}
            />
          </div>
          <p className="text-xs font-body" style={{ color: "rgba(163,171,189,0.55)" }}>
            © 2026 Freediving Association of India. Breathe deep.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center md:justify-start gap-x-8 gap-y-3 font-headline font-bold text-[10px] uppercase tracking-widest max-w-lg">
          {FOOTER_LINKS.map(([href, label]) => (
            <Link
              key={label}
              href={href}
              className="transition-colors hover:text-primary"
              style={{ color: "rgba(163,171,189,0.55)" }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div
          className="text-xs flex items-center gap-1 shrink-0"
          style={{ color: "rgba(163,171,189,0.55)" }}
        >
          Made with{" "}
          <span
            className="material-symbols-outlined scale-75"
            style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
          >
            scuba_diving
          </span>{" "}
          in India
        </div>
      </div>
    </footer>
  );
}
