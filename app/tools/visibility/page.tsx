import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { destinationSummaries } from "@/lib/visibility";
import VisibilityMapClient from "./VisibilityMapClient";

/**
 * The destination summaries are rendered into the HTML rather than fetched by
 * the browser, and this whole page is cached and re-rendered every 30 minutes.
 * The forecasts behind it only change twice a day, so the ordinary visit --
 * open the page, look at the map -- is served from Next's route cache and costs
 * no filesystem read and no API round trip. Only tapping a new point does work.
 */
export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Underwater Visibility Forecast — India | FAI Tools",
  description:
    "Three-day underwater visibility outlook for Indian dive sites, estimated from Copernicus and Sentinel-2 satellite data plus swell and rain forecasts. Vengurla, Goa, Varkala, Pondicherry, Kavaratti and Havelock, or tap any point on the coast.",
  keywords: [
    "underwater visibility India",
    "freediving visibility forecast",
    "dive conditions India",
    "sea visibility Varkala",
    "Lakshadweep diving visibility",
    "Andaman diving conditions",
  ],
  alternates: { canonical: "https://freedivingindia.org/tools/visibility" },
  openGraph: {
    title: "Underwater Visibility Forecast — India | FAI",
    description:
      "Where the water is clearest over the next three days, from satellite data. Six popular destinations, or tap anywhere on the Indian coast.",
    url: "https://freedivingindia.org/tools/visibility",
    type: "website",
  },
};

export default async function VisibilityPage() {
  const destinations = await destinationSummaries();
  const live = destinations.filter((d) => d.available);
  const updated = live.map((d) => d.generated).filter(Boolean).sort().at(-1) ?? null;

  return (
    <main
      className="min-h-screen pt-28 pb-24 px-6 max-w-6xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Underwater Visibility Forecast",
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          url: "https://freedivingindia.org/tools/visibility",
          description:
            "Three-day underwater visibility outlook for Indian dive sites from satellite data.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        }}
      />

      <div className="mb-10">
        <div className="flex items-center gap-3 mb-3">
          <Link
            href="/tools"
            className="font-label text-xs uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors"
          >
            Tools
          </Link>
        </div>
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Free Tool &middot; Satellite data
        </span>
        <h1 className="font-headline text-5xl md:text-6xl font-bold tracking-tight text-on-surface mb-4 leading-none">
          Visibility Outlook
        </h1>
        <p className="font-body text-lg text-on-surface-variant max-w-2xl leading-relaxed">
          Where the water should be clearest over the next three days, estimated from
          Copernicus and Sentinel-2 satellite imagery and projected forward with the
          swell and rain forecast. Pick one of the popular destinations, or tap
          anywhere on the Indian coast to build an outlook for that spot.
        </p>
      </div>

      <VisibilityMapClient destinations={destinations} />

      <div
        className="mt-10 p-5 rounded-lg flex gap-3 items-start"
        style={{ background: "rgba(255,113,108,0.05)", border: "1px solid rgba(255,113,108,0.2)" }}
      >
        <span
          className="material-symbols-outlined text-lg flex-shrink-0 mt-0.5"
          style={{ color: "#ff716c" }}
        >
          warning
        </span>
        <div>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            <strong className="text-on-surface">This is an estimate, not a dive plan.</strong>{" "}
            Satellites measure the surface layer, so a clear reading can still sit over a
            murky or green layer at depth. The wave and gust figures are a reminder, not a
            safety check.
          </p>
          <p className="font-body text-sm mt-2" style={{ color: "rgba(163,171,189,0.85)" }}>
            Always check{" "}
            <a
              href="https://incois.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--fai-accent)" }}
            >
              INCOIS
            </a>{" "}
            swell-surge and high-wave alerts before going out, and dive with a buddy.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-body text-xs" style={{ color: "rgba(163,171,189,0.7)" }}>
        <span>
          {live.length} of {destinations.length} destinations have a current outlook
        </span>
        {updated && (
          <span>
            Last run{" "}
            {new Date(updated).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        )}
        <span>Refreshed twice daily</span>
      </div>

      <div
        className="mt-12 p-8 text-center"
        style={{
          background: "rgba(var(--fai-accent-rgb),0.04)",
          border: "1px solid rgba(var(--fai-accent-rgb),0.1)",
          borderRadius: 12,
        }}
      >
        <p className="font-body text-sm text-on-surface-variant mb-4">
          Plan the rest of the session around the conditions.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/tools/safety-checklist"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "var(--fai-accent)" }}
          >
            Pre-Dive Safety Checklist
          </Link>
          <Link
            href="/tools/dive-log"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "var(--fai-accent)" }}
          >
            Dive Log
          </Link>
          <Link
            href="/locations"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "var(--fai-accent)" }}
          >
            Dive Locations
          </Link>
          <Link
            href="/safety"
            className="font-label text-xs uppercase tracking-wider"
            style={{ color: "rgba(163,171,189,0.6)" }}
          >
            Safety
          </Link>
        </div>
      </div>
    </main>
  );
}
