export default function About() {
  return (
    <section
      id="about"
      className="relative py-32 px-8 md:px-16 max-w-7xl mx-auto"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-16">
        <div className="rope-mark">
          <div className="rl" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        {/* Left: Vision */}
        <div className="space-y-10 reveal-left">
          <h2 className="font-headline text-4xl md:text-6xl font-bold leading-tight tracking-tight text-on-surface">
            India&apos;s first national body dedicated to the{" "}
            <span style={{ color: "var(--fai-accent)" }} className="italic">
              art and science
            </span>{" "}
            of freediving
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: "verified",
                text: "AIDA affiliated body upholding global competitive standards.",
              },
              {
                icon: "security",
                text: "Safety-first training protocols by world-class educators.",
              },
              {
                icon: "sports_score",
                text: "Competitive excellence and recreational exploration.",
              },
              {
                icon: "groups",
                text: "Open to all levels, beginner to seasoned athlete.",
              },
            ].map(({ icon, text }) => (
              <div key={icon} className="flex items-start gap-4">
                <span
                  className="material-symbols-outlined flex-shrink-0"
                  style={{
                    color: "var(--fai-accent)",
                    fontVariationSettings: "'FILL' 1",
                  }}
                >
                  {icon}
                </span>
                <p className="font-body text-on-surface-variant text-sm leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Stats card */}
        <div className="glass neon-border p-10 relative overflow-hidden reveal-right">
          <div
            className="absolute -right-8 -top-8 w-40 h-40 rounded-full blur-3xl pointer-events-none"
            style={{ background: "rgba(var(--fai-accent-rgb),0.08)" }}
          />
          <div className="relative z-10 space-y-8">
            <div>
              <p
                className="font-label text-xs uppercase tracking-[0.12em] mb-1"
                style={{ color: "var(--fai-accent)" }}
              >
                Inaugural Mission
              </p>
              <h3 className="font-headline text-6xl font-extrabold tracking-tight text-on-surface">
                Est. 2026
              </h3>
            </div>

            <div
              className="grid grid-cols-2 gap-8 pt-8"
              style={{ borderTop: "1px solid rgba(64,72,87,0.4)" }}
            >
              <div>
                <p
                  className="text-3xl font-headline font-bold"
                  style={{ color: "var(--fai-accent)" }}
                >
                  100%
                </p>
                <p className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant mt-1">
                  Safety Compliance
                </p>
              </div>
              <div>
                <p
                  className="text-3xl font-headline font-bold"
                  style={{ color: "var(--fai-accent)" }}
                >
                  50+
                </p>
                <p className="text-[10px] font-label uppercase tracking-widest text-on-surface-variant mt-1">
                  National Records
                </p>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-xs font-label text-on-surface-variant uppercase tracking-wider">
                  Ecosystem Pressure
                </span>
                <span className="text-xs font-label" style={{ color: "var(--fai-accent)" }}>
                  3.2 BAR
                </span>
              </div>
              <div className="h-1 bg-black overflow-hidden">
                <div
                  className="h-full w-2/3"
                  style={{
                    background: "var(--fai-accent)",
                    boxShadow: "none",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
