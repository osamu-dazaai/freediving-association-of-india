import { withAlpha } from "@/lib/color";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Tools — Calculators & Training Aids | FAI",
  description:
    "Free online freediving tools: CO₂/O₂ breathing table generator with live timer, depth & pressure calculator, and more. Built for Indian freedivers.",
  keywords: [
    "freediving tools",
    "CO2 table freediving",
    "freediving depth calculator",
    "breath-hold training",
    "freediving pressure calculator",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools" },
  openGraph: {
    title: "Freediving Tools — Calculators & Training Aids | FAI",
    description: "CO₂/O₂ breathing tables, depth & pressure calculator, and more freediving tools.",
    url: "https://freedivingindia.org/tools",
    type: "website",
  },
};

const tools = [
  {
    href: "/tools/breathing-tables",
    title: "Breathing Table Generator",
    description:
      "Generate personalised CO₂ and O₂ training tables with a live countdown timer. Set your starting hold time and let the app pace your session.",
    icon: "air",
    tag: "Training",
    tagColor: "var(--fai-accent)",
  },
  {
    href: "/tools/depth-calculator",
    title: "Depth & Pressure Calculator",
    description:
      "Convert between metres, feet, ATM, bar, and msw. Calculate pressure and lung volume compression at any freediving depth.",
    icon: "straighten",
    tag: "Planning",
    tagColor: "#7B61FF",
  },
  {
    href: "/tools/dive-log",
    title: "Dive Log",
    description:
      "Track your freediving sessions locally in your browser. Log depth, duration, discipline, and notes. Export your history as CSV anytime.",
    icon: "history",
    tag: "Tracking",
    tagColor: "#22c55e",
  },
  {
    href: "/tools/safety-checklist",
    title: "Pre-Dive Safety Checklist",
    description:
      "Run through 30+ critical safety checks before every session — buddy, conditions, gear, and personal readiness. Printable and saved between visits.",
    icon: "checklist",
    tag: "Safety",
    tagColor: "#ff716c",
  },
  {
    href: "/tools/breath-hold-tracker",
    title: "Breath-Hold Progress Tracker",
    description:
      "Log your static apnea sessions and track personal bests over time. Sparkline chart shows your progression at a glance. Export to CSV anytime.",
    icon: "air",
    tag: "Progress",
    tagColor: "#f59e0b",
  },
  {
    href: "/tools/weight-calculator",
    title: "Weight & Wetsuit Calculator",
    description:
      "Calculate your ideal ballast weight for freediving based on body weight, wetsuit thickness, and water type. Includes a wetsuit thickness guide for all Indian dive sites.",
    icon: "monitor_weight",
    tag: "Planning",
    tagColor: "#22d3ee",
  },
  {
    href: "/tools/visibility",
    title: "Underwater Visibility Outlook",
    description:
      "Three-day visibility forecast for Indian dive sites from Copernicus and Sentinel-2 satellite data. Six popular destinations, or tap any point on the coast.",
    icon: "visibility",
    tag: "Conditions",
    tagColor: "var(--fai-accent)",
  },
];

export default function ToolsPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Freediving Tools by FAI",
    itemListElement: tools.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      description: t.description,
      url: `https://freedivingindia.org${t.href}`,
    })),
  };

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={itemListSchema} />

      <div className="mb-16">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Free Online Tools
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-6">
          Freediving Tools
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Calculators and training aids built specifically for freedivers. All tools
          run client-side — no account required.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {tools.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="glass neon-border p-8 block card-hover group"
          >
            <div className="flex items-start gap-5 mb-6">
              <div
                className="w-12 h-12 flex items-center justify-center flex-shrink-0"
                style={{
                  background: `${withAlpha(tool.tagColor, "15")}`,
                  border: `1px solid ${withAlpha(tool.tagColor, "30")}`,
                  borderRadius: 10,
                }}
              >
                <span
                  className="material-symbols-outlined text-2xl"
                  style={{ color: tool.tagColor }}
                >
                  {tool.icon}
                </span>
              </div>
              <div>
                <span
                  className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 inline-block mb-2"
                  style={{
                    background: `${withAlpha(tool.tagColor, "12")}`,
                    border: `1px solid ${withAlpha(tool.tagColor, "25")}`,
                    borderRadius: 3,
                    color: tool.tagColor,
                  }}
                >
                  {tool.tag}
                </span>
                <h2 className="font-headline text-2xl font-bold text-on-surface">
                  {tool.title}
                </h2>
              </div>
            </div>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
              {tool.description}
            </p>
            <span
              className="inline-flex items-center gap-2 font-label text-xs uppercase tracking-wider transition-gap group-hover:gap-3"
              style={{ color: tool.tagColor }}
            >
              Open tool
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </Link>
        ))}
      </div>

      <div
        className="mt-16 p-8 text-center"
        style={{
          background: "rgba(var(--fai-accent-rgb),0.04)",
          border: "1px solid rgba(var(--fai-accent-rgb),0.1)",
          borderRadius: 12,
        }}
      >
        <p className="font-body text-on-surface-variant text-sm mb-4">
          More tools coming soon — surface interval planner and equalisation depth tracker.
        </p>
        <div className="flex flex-wrap justify-center gap-4 mt-2">
          <Link href="/training" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
            Training Plans & Drills →
          </Link>
          <Link
            href="/#join"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "rgba(163,171,189,0.6)" }}
          >
            Join FAI to get notified
          </Link>
        </div>
      </div>
    </main>
  );
}
