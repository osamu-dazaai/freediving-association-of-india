import type { Metadata } from "next";
import CompetitionsClient from "@/components/CompetitionsClient";
import { JsonLd } from "@/components/JsonLd";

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
};

const upcomingEventsSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Upcoming Freediving Competitions in India 2026",
  url: "https://freedivingindia.org/competitions",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      item: {
        "@type": "SportsEvent",
        name: "FAI National Freediving Championship 2026 — Pool",
        startDate: "2026-09-13",
        endDate: "2026-09-14",
        location: {
          "@type": "Place",
          name: "SAI Aquatic Centre, New Delhi",
          address: { "@type": "PostalAddress", addressCountry: "IN", addressLocality: "New Delhi" },
        },
        organizer: { "@type": "Organization", name: "Freediving Association of India" },
        description: "AIDA pool disciplines: STA, DYN, DYNB, DNF. National records eligible.",
      },
    },
    {
      "@type": "ListItem",
      position: 2,
      item: {
        "@type": "SportsEvent",
        name: "FAI National Freediving Championship 2026 — Depth",
        startDate: "2026-11-08",
        endDate: "2026-11-10",
        location: {
          "@type": "Place",
          name: "Havelock Island, Andaman & Nicobar Islands",
          address: { "@type": "PostalAddress", addressCountry: "IN", addressLocality: "Havelock Island" },
        },
        organizer: { "@type": "Organization", name: "Freediving Association of India" },
        description: "Open water depth disciplines: CWT, CWTB, CNF, FIM. National records eligible.",
      },
    },
  ],
};

export default function CompetitionsPage() {
  return (
    <>
      <JsonLd data={upcomingEventsSchema} />
      <CompetitionsClient />
    </>
  );
}
