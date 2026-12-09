import type { Metadata } from "next";
import Link from "next/link";
import EventPhoto from "@/components/EventPhoto";
import NwaiResults from "@/components/NwaiResults";
import { NWAI_PHOTOS, PHOTO_GROUPS, GALLERY_URL, photo } from "@/lib/nwaiPhotos";

const AIDA_EVENT_URL = "https://www.aidainternational.org/Events/EventDetails-5224";

export const metadata: Metadata = {
  title: "Namaste World Apnea India 2026 — Results & Photos | FAI",
  description:
    "Results and photos from Namaste World Apnea India 2026, India's first AIDA freediving competition, held 28–29 November 2026 at The School of Raya, Bengaluru.",
  alternates: { canonical: "https://freedivingindia.org/events/namaste-world-apnea-india-2026" },
  openGraph: {
    title: "Namaste World Apnea India 2026",
    description: "India's first AIDA freediving competition, in photos.",
    images: [{ url: "/photos/nwai-2026/viky5651.jpg", width: 2400, height: 1600 }],
  },
};

const FACTS: [string, string][] = [
  ["Dates", "28–29 November 2026"],
  ["Venue", "The School of Raya, Bengaluru"],
  ["Disciplines", "Static (STA), dynamic with monofin (DYN), with bifins (DYNB), no fins (DNF)"],
  ["Organiser", "Archana Sankaranarayanan"],
];

export default function NwaiEventPage() {
  return (
    <main className="min-h-screen pt-28 pb-24 px-6" style={{ position: "relative", zIndex: 10 }}>
      <div className="max-w-6xl mx-auto">
        <Link href="/events" className="font-body text-sm text-on-surface-variant hover:text-on-surface">
          ← Events
        </Link>

        <header className="mt-6 mb-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-10 items-start">
          <div>
            <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-4 leading-tight">
              Namaste World Apnea India 2026
            </h1>
            <p className="font-body text-lg text-on-surface-variant leading-relaxed mb-6">
              India&apos;s first AIDA freediving competition, the inaugural edition: two days in the pool, and the
              people who made it happen.
            </p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 font-body text-sm mb-6">
              {FACTS.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-on-surface-variant">{k}</dt>
                  <dd className="m-0 text-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-3 flex-wrap">
              <a href="#results" className="btn-primary text-sm">
                Results
              </a>
              <a href={AIDA_EVENT_URL} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm">
                Event on AIDA
              </a>
              <a href={GALLERY_URL} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm">
                The full gallery at Flashbulbzz
              </a>
            </div>
          </div>
          <EventPhoto photo={photo("viky5651")} aspect="3 / 2" sizes="(min-width: 1024px) 680px, 100vw" priority />
        </header>

        <NwaiResults />

        {PHOTO_GROUPS.map((group) => {
          const photos = NWAI_PHOTOS.filter((p) => p.group === group.id && p.src !== photo("viky5651").src);
          if (photos.length === 0) return null;
          return (
            <section key={group.id} className="mt-14">
              <h2 className="font-headline text-2xl font-bold text-on-surface mb-5">{group.title}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((p) => (
                  <a key={p.src} href={p.src} target="_blank" rel="noopener noreferrer" className="block min-w-0">
                    <EventPhoto photo={p} aspect="4 / 5" sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw" />
                  </a>
                ))}
              </div>
            </section>
          );
        })}

        <p className="mt-16 font-body text-xs text-on-surface-variant max-w-2xl">
          Photographs by Flashbulbzz, used with permission. They are not covered by this site&apos;s content licence:
          ask Flashbulbzz before reusing them. If you appear in a photo and would like it removed, contact FAI.
        </p>
      </div>
    </main>
  );
}
