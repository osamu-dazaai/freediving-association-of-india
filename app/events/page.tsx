import type { Metadata } from "next";
import EventsRegistry from "@/components/EventsRegistry";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "Freediving Events in India — Competitions, Workshops & Meetups",
  description:
    "Upcoming freediving competitions, AIDA workshops, and community meetups across India. Register interest and be the first to know when events open.",
  keywords: [
    "freediving events India",
    "freediving competition India",
    "AIDA freediving workshop India",
    "freediving meetup India",
    "freediving contest India 2026",
  ],
  alternates: { canonical: "https://freedivingindia.org/events" },
  openGraph: {
    title: "Freediving Events India | FAI",
    description: "Competitions, workshops, and community meetups. Register your interest to get early access.",
    url: "https://freedivingindia.org/events",
    type: "website",
  },
};

const eventSchema = {
  "@context": "https://schema.org",
  "@type": "EventSeries",
  name: "FAI Freediving Events India",
  description: "Annual freediving competitions, AIDA workshops, and community meetups organised by the Freediving Association of India.",
  organizer: {
    "@type": "SportsOrganization",
    name: "Freediving Association of India",
    url: "https://freedivingindia.org",
  },
  location: { "@type": "Country", name: "India" },
  url: "https://freedivingindia.org/events",
};

export default function EventsPage() {
  return (
    <>
      <JsonLd data={eventSchema} />
      <main className="min-h-screen pt-28 pb-24" style={{ position: "relative", zIndex: 10 }}>
        <section className="px-6 max-w-4xl mx-auto mb-16">
          <span
            className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
            style={{ color: "var(--fai-accent)" }}
          >
            FAI Calendar
          </span>
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface mb-4 leading-none">
            Events
          </h1>
          <p className="font-body text-xl text-on-surface-variant leading-relaxed max-w-2xl">
            Competitions, workshops, and community meetups across India. Register your interest to be first in line when events open for registration.
          </p>
        </section>

        <EventsRegistry />
      </main>
    </>
  );
}
