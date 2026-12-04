import dynamic from "next/dynamic";
import Hero from "@/components/Hero";
import About from "@/components/About";
import TeamGrid from "@/components/TeamGrid";
import RecordsTable from "@/components/RecordsTable";
import JoinCTA from "@/components/JoinCTA";
import Footer from "@/components/Footer";
import EventPhotoBand from "@/components/EventPhotoBand";
import { JsonLd } from "@/components/JsonLd";

const OceanCanvas = dynamic(() => import("@/components/OceanCanvas"));
const Events = dynamic(() => import("@/components/Events"));

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "SportsOrganization",
  name: "Freediving Association of India",
  alternateName: "FAI",
  url: "https://freedivingindia.org",
  logo: "https://freedivingindia.org/icon.png",
  description:
    "India's national governing body for freediving and breath-hold diving. AIDA affiliated. Certified instructors, national records, courses across India.",
  foundingDate: "2026",
  sport: "Freediving",
  areaServed: "India",
  address: { "@type": "PostalAddress", addressCountry: "IN" },
  sameAs: [
    "https://www.freedivingassociation.org",
    "https://www.instagram.com/freedivingassociationofindia",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Freediving Association of India",
  url: "https://freedivingindia.org",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://freedivingindia.org/blog?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export const revalidate = 3600; // records come from Supabase — re-read hourly

export default function HomePage() {
  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      <OceanCanvas />
      <main style={{ position: "relative", zIndex: 10 }}>
        <Hero />
        <EventPhotoBand />
        <About />
        <TeamGrid />
        <RecordsTable />
        <Events />
        <JoinCTA />
      </main>
      <Footer />
    </>
  );
}
