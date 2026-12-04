import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import CourseBookingSection from "@/components/CourseBookingSection";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Instructor {
  id: string;
  name: string;
  slug: string;
  agency: string;
  location: string;
  contact: string;
  bio: string;
  whatsapp: string | null;
}

async function fetchInstructor(slug: string): Promise<Instructor | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.from("instructors").select("*").eq("slug", slug).maybeSingle();
  return (data as Instructor | null) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const instructor = await fetchInstructor(slug);
  if (!instructor) return { title: "Instructor | FAI" };
  return {
    title: `${instructor.name} — Freediving Instructor | Freediving Association of India`,
    description: `${instructor.name} is an ${instructor.agency}-certified freediving instructor based in ${instructor.location}, India.${instructor.bio ? " " + instructor.bio.slice(0, 120) : ""}`,
    keywords: [`${instructor.name} freediving instructor`, `freediving ${instructor.location}`, `${instructor.agency} instructor India`],
  };
}

export default async function InstructorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const instructor = await fetchInstructor(slug);
  if (!instructor) notFound();

  const initials = instructor.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const contactUrl = instructor.contact
    ? instructor.contact.startsWith("http")
      ? instructor.contact
      : `https://${instructor.contact}`
    : null;

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: instructor.name,
    jobTitle: `Freediving Instructor`,
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: `${instructor.agency} Certified Freediving Instructor`,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: instructor.location,
      addressCountry: "IN",
    },
    ...(contactUrl ? { url: contactUrl } : {}),
    ...(instructor.bio ? { description: instructor.bio } : {}),
    memberOf: {
      "@type": "Organization",
      name: "Freediving Association of India",
      url: "https://freedivingindia.org",
    },
  };

  return (
    <>
      <JsonLd data={personSchema} />
      <main
        className="min-h-screen pt-28 pb-20 px-6"
        style={{ position: "relative", zIndex: 10 }}
      >
        <div className="max-w-3xl mx-auto">
          {/* Back link */}
          <Link
            href="/directory"
            className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-wider mb-10 transition-opacity hover:opacity-70"
            style={{ color: "var(--fai-accent)" }}
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Directory
          </Link>

          {/* Hero */}
          <div className="flex items-start gap-6 mb-10">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center font-headline text-2xl font-bold flex-shrink-0"
              style={{
                background: "rgba(var(--fai-accent-rgb),0.1)",
                border: "2px solid rgba(var(--fai-accent-rgb),0.3)",
                color: "var(--fai-accent)",
              }}
            >
              {initials}
            </div>
            <div>
              <span
                className="block font-label text-xs uppercase tracking-[0.15em] mb-1"
                style={{ color: "var(--fai-accent)" }}
              >
                Freediving Instructor
              </span>
              <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface leading-none mb-2">
                {instructor.name}
              </h1>
              <div className="flex flex-wrap gap-3 items-center">
                <span
                  className="font-label text-xs uppercase tracking-wider px-3 py-1"
                  style={{
                    background: "rgba(var(--fai-accent-rgb),0.1)",
                    color: "var(--fai-accent)",
                    border: "1px solid rgba(var(--fai-accent-rgb),0.25)",
                  }}
                >
                  {instructor.agency} Certified
                </span>
                {instructor.location && (
                  <span
                    className="flex items-center gap-1 font-body text-sm"
                    style={{ color: "rgba(163,171,189,0.8)" }}
                  >
                    <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>
                      location_on
                    </span>
                    {instructor.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bio */}
            <div className="md:col-span-2 glass neon-border p-7">
              <h2 className="font-headline text-lg font-bold text-on-surface mb-4">About</h2>
              {instructor.bio ? (
                <p className="font-body text-sm leading-relaxed" style={{ color: "rgba(163,171,189,0.85)" }}>
                  {instructor.bio}
                </p>
              ) : (
                <p className="font-body text-sm" style={{ color: "rgba(163,171,189,0.4)" }}>
                  No bio provided yet.
                </p>
              )}
            </div>

            {/* Sidebar */}
            <div className="flex flex-col gap-4">
              {/* Certification card */}
              <div className="glass neon-border p-5">
                <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(163,171,189,0.6)" }}>
                  Certification
                </h3>
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-base"
                    style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  <span className="font-headline font-bold text-on-surface">{instructor.agency}</span>
                </div>
                <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
                  Certified Freediving Instructor
                </p>
              </div>

              {/* Location card */}
              {instructor.location && (
                <div className="glass neon-border p-5">
                  <h3 className="font-label text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(163,171,189,0.6)" }}>
                    Based In
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base" style={{ color: "var(--fai-accent)" }}>
                      location_on
                    </span>
                    <span className="font-body text-sm text-on-surface">{instructor.location}</span>
                  </div>
                </div>
              )}

              {/* Contact CTA */}
              {contactUrl && (
                <a
                  href={contactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-sm text-center"
                >
                  Contact / Book a Course
                </a>
              )}
            </div>
          </div>

          {/* Course booking */}
          <CourseBookingSection instructorId={instructor.id} instructorName={instructor.name} />

          {/* Back to directory callout */}
          <div
            className="mt-10 p-5 flex gap-3 items-center"
            style={{
              background: "rgba(var(--fai-accent-rgb),0.04)",
              border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
              borderRadius: 8,
            }}
          >
            <span className="material-symbols-outlined text-base flex-shrink-0" style={{ color: "var(--fai-accent)" }}>
              group
            </span>
            <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(163,171,189,0.7)" }}>
              Find more certified freediving instructors, athletes, and judges in the{" "}
              <Link href="/directory" style={{ color: "var(--fai-accent)" }}>
                FAI Directory
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
