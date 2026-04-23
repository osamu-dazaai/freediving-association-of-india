import type { Metadata } from "next";
import MarineLifeClient from "@/components/MarineLifeClient";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Marine Life Guide India — Freediving with Turtles, Rays & Sharks",
  description:
    "The complete guide to Indian underwater wildlife encountered while freediving. Species cards for turtles, mantas, sharks, dolphins, and reef fish — with depth, season, and diver tips.",
  keywords: [
    "marine life freediving India",
    "freediving Andaman marine life",
    "manta ray India freediving",
    "sea turtle freediving India",
    "freediving wildlife India",
    "Indian ocean marine life",
  ],
  alternates: { canonical: "https://freedivingindia.org/marine-life" },
  openGraph: {
    title: "Marine Life Guide India | FAI",
    description:
      "24 species encountered while freediving in India — turtles, mantas, reef sharks, dolphins, and more. With depth ranges, best seasons, and approach tips.",
    url: "https://freedivingindia.org/marine-life",
    type: "website",
  },
};

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Marine Life Encountered While Freediving in India",
  description: "Species guide for Indian freediving destinations",
  url: "https://freedivingindia.org/marine-life",
};

export default function MarineLifePage() {
  return (
    <>
      <JsonLd data={itemListSchema} />
      <MarineLifeClient />
    </>
  );
}
