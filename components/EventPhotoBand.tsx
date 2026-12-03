import Link from "next/link";
import EventPhoto from "@/components/EventPhoto";
import { photo } from "@/lib/nwaiPhotos";

/** Homepage: the inaugural competition, told in five photos. */
export default function EventPhotoBand() {
  return (
    <section className="relative px-6 md:px-16 py-24 max-w-7xl mx-auto" style={{ zIndex: 10 }}>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="font-body text-sm mb-2" style={{ color: "var(--accent-solid)" }}>
            28–29 November 2026 · The School of Raya, Bengaluru
          </p>
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-on-surface mb-3">
            Namaste World Apnea India 2026
          </h2>
          <p className="font-body text-on-surface-variant leading-relaxed">
            India&apos;s first AIDA freediving competition: two days of static and dynamic apnea in the pool, made
            possible by its safety divers, judges and volunteers.
          </p>
        </div>
        <Link href="/events/namaste-world-apnea-india-2026" className="btn-outline text-sm self-start md:self-auto whitespace-nowrap">
          See all the photos
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <EventPhoto
          photo={photo("viky5651")}
          aspect="3 / 2"
          sizes="(min-width: 768px) 600px, 100vw"
          className="col-span-2 md:row-span-2"
        />
        <EventPhoto photo={photo("viky3425")} aspect="4 / 3" sizes="(min-width: 768px) 300px, 50vw" />
        <EventPhoto photo={photo("viky4475")} aspect="4 / 3" sizes="(min-width: 768px) 300px, 50vw" focus="50% 8%" />
        <EventPhoto photo={photo("viky5695")} aspect="4 / 3" sizes="(min-width: 768px) 300px, 50vw" />
        <EventPhoto photo={photo("viky8103")} aspect="4 / 3" sizes="(min-width: 768px) 300px, 50vw" />
      </div>
    </section>
  );
}
