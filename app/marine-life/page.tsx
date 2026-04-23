import type { Metadata } from "next";
import MarineLifeClient from "@/components/MarineLifeClient";

export const metadata: Metadata = {
  title: "Marine Life Guide — What to See Freediving in India | FAI",
  description:
    "Complete guide to 24 marine species encountered freediving in India. Hawksbill turtles, manta rays, whale sharks, spinner dolphins and more — with depth ranges, best seasons, and diver tips.",
  keywords: [
    "marine life freediving india",
    "what to see freediving andaman",
    "marine life goa diving",
    "lakshadweep marine life",
    "netrani island marine life",
    "indian ocean wildlife",
    "freediving wildlife india",
  ],
};

export default function MarineLifePage() {
  return <MarineLifeClient />;
}
