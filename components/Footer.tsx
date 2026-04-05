import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="relative py-16 px-8 overflow-hidden"
      style={{
        background: "#040c18",
        borderTop: "1px solid rgba(0,240,255,0.18)",
        zIndex: 10,
      }}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div
            className="font-headline font-black text-2xl tracking-tighter"
            style={{ color: "#00F0FF" }}
          >
            FAI
          </div>
          <p className="text-xs font-body" style={{ color: "rgba(163,171,189,0.55)" }}>
            © 2025 Freediving Association of India. Breathe deep.
          </p>
        </div>

        <nav className="flex flex-wrap justify-center gap-8 font-headline font-bold text-[10px] uppercase tracking-widest">
          {[
            ["#", "Privacy Protocol"],
            ["#", "Dive Safety"],
            ["#", "Affiliates"],
            ["#", "Contact"],
            ["/blog", "Blog"],
            ["/directory", "Directory"],
          ].map(([href, label]) => (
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
          className="text-xs flex items-center gap-1"
          style={{ color: "rgba(163,171,189,0.55)" }}
        >
          Made with{" "}
          <span
            className="material-symbols-outlined scale-75"
            style={{ color: "#00F0FF", fontVariationSettings: "'FILL' 1" }}
          >
            scuba_diving
          </span>{" "}
          in India
        </div>
      </div>
    </footer>
  );
}
