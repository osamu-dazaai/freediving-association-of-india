import type { Metadata } from "next";
import CompetitionsClient from "@/components/CompetitionsClient";

export const metadata: Metadata = {
  title: "Freediving Competitions India — Calendar & Results | FAI",
  description:
    "Official calendar of Indian freediving competitions and national championship results 2022–2026. Find upcoming AIDA pool and depth events in India.",
  keywords: [
    "freediving competition india",
    "indian freediving championship",
    "aida pool competition india",
    "freediving nationals india",
    "freediving events 2026 india",
    "freediving association of india competition",
  ],
  // Link-only until its placeholder events and results are replaced with real
  // data: kept out of search, the sitemap and the footer.
  robots: { index: false, follow: true },
};

export default function CompetitionsPage() {
  return <CompetitionsClient />;
}
