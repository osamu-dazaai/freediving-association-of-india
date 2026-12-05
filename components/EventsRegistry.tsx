"use client";

import { useEffect, useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  status: string;
  description: string;
  link: string | null;
  /** Site-hosted photo for the card, e.g. /photos/... */
  cover_image: string | null;
  /** Site path of the event's photo page. */
  gallery_url: string | null;
  /** Shown under the cover photo, e.g. "Photo: Flashbulbzz". */
  cover_credit: string | null;
}

export default function EventsRegistry() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  // Registration form state
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formLevel, setFormLevel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true })
      .then(({ data }) => {
        setEvents(data ?? []);
        setLoading(false);
      });
  }, []);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured || !selectedEvent) return;
    setSubmitting(true);
    setSubmitMsg(null);

    const { error } = await supabase.from("event_registrations").insert({
      event_id: selectedEvent.id,
      name: formName,
      email: formEmail,
      city: formCity,
      aida_level: formLevel,
    });

    if (error) {
      setSubmitMsg(error.message);
    } else {
      setSubmitMsg("Registration received! We'll be in touch soon.");
      setFormName(""); setFormEmail(""); setFormCity(""); setFormLevel("");
    }
    setSubmitting(false);
  };

  const statusColor: Record<string, string> = {
    upcoming: "var(--fai-accent)",
    open: "#00d084",
    closed: "#a3abbd",
    "registration open": "#00d084",
    announced: "var(--color-secondary)",
    completed: "#a3abbd",
  };

  return (
    <section className="px-6 max-w-6xl mx-auto">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass h-48 animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="mb-12">
          {/* Interest prompt — above the fold */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
            <div className="glass neon-border p-8">
              <span
                className="material-symbols-outlined text-3xl mb-4 block"
                style={{ color: "var(--fai-accent)" }}
              >
                notifications_active
              </span>
              <h2 className="font-headline text-2xl font-bold text-on-surface mb-3">
                Be First to Know
              </h2>
              <p className="font-body text-on-surface-variant mb-4 leading-relaxed">
                Leave your details and we&apos;ll notify you the moment registration opens for any FAI event — competitions, workshops, and community meetups.
              </p>
              <a href="#register-form" className="fai-btn text-sm inline-block">
                Register Interest Below ↓
              </a>
            </div>
            <div className="glass p-8" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-4">What&apos;s Coming</h3>
              <ul className="space-y-3">
                {[
                  { icon: "emoji_events", label: "National Championships" },
                  { icon: "school", label: "Instructor Workshops" },
                  { icon: "group", label: "Community Meetups" },
                ].map(({ icon, label }) => (
                  <li key={label} className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-lg" style={{ color: "var(--fai-accent)" }}>{icon}</span>
                    <span className="font-body text-sm text-on-surface-variant">{label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* Calendar notice */}
          <div
            className="flex items-center gap-4 p-5 max-w-2xl"
            style={{
              background: "rgba(var(--fai-accent-rgb),0.04)",
              border: "1px solid rgba(var(--fai-accent-rgb),0.12)",
              borderRadius: 8,
            }}
          >
            <span
              className="material-symbols-outlined text-2xl shrink-0"
              style={{ color: "rgba(var(--fai-accent-rgb),0.5)" }}
            >
              event
            </span>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed">
              <span className="font-bold text-on-surface">Calendar being finalised</span> — we are confirming venues and dates for the 2026–2027 season. Events will appear here once confirmed.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {events.map((event) => (
            <div key={event.id} className="glass neon-border p-6 overflow-hidden">
              {event.cover_image && (
                <div className="relative -mx-6 -mt-6 mb-5" style={{ aspectRatio: "16 / 9" }}>
                  <Image
                    src={event.cover_image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 560px, 100vw"
                    className="object-cover"
                    style={{ objectPosition: "50% 8%" }}
                  />
                  {event.cover_credit && (
                    <span
                      className="absolute right-2 bottom-2 font-body text-[11px] px-2 py-0.5"
                      style={{ background: "rgba(4,12,24,0.6)", color: "#d6e3ef", borderRadius: 6 }}
                    >
                      {event.cover_credit}
                    </span>
                  )}
                </div>
              )}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-headline text-xl font-bold text-on-surface mb-1">{event.title}</h2>
                  <div className="flex items-center gap-3">
                    <span
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 rounded"
                      style={{
                        background: `${statusColor[event.status?.toLowerCase()] ?? "#a3abbd"}18`,
                        color: statusColor[event.status?.toLowerCase()] ?? "#a3abbd",
                        border: `1px solid ${statusColor[event.status?.toLowerCase()] ?? "#a3abbd"}40`,
                      }}
                    >
                      {event.status}
                    </span>
                  </div>
                </div>
              </div>
              {event.description && (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4 line-clamp-2">
                  {event.description}
                </p>
              )}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>calendar_today</span>
                  <span className="font-body text-xs text-on-surface-variant">{event.date}</span>
                </div>
                {event.location && (
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>location_on</span>
                    <span className="font-body text-xs text-on-surface-variant">{event.location}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-3 flex-wrap">
                {event.gallery_url && (
                  <Link href={event.gallery_url} className="fai-btn text-sm">
                    See the photos
                  </Link>
                )}
                {event.link && (
                  <a
                    href={event.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fai-btn-ghost text-sm"
                  >
                    Learn More
                  </a>
                )}
                {event.status?.toLowerCase() !== "completed" && (
                  <button
                    onClick={() => { setSelectedEvent(event); setSubmitMsg(null); }}
                    className="fai-btn text-sm"
                  >
                    Register Interest
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* General interest form (always shown) */}
      <div id="register-form" className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
        <div>
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
            {selectedEvent ? `Register for ${selectedEvent.title}` : "Register Interest"}
          </h2>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-6">
            {selectedEvent
              ? `Submit your details for ${selectedEvent.title}. We will contact you when registration opens.`
              : "Leave your details and we will notify you about upcoming events, workshops, and competitions in India."}
          </p>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
                Full Name *
              </label>
              <input
                type="text"
                required
                className="fai-input w-full"
                placeholder="Your name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>
            <div>
              <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
                Email Address *
              </label>
              <input
                type="email"
                required
                className="fai-input w-full"
                placeholder="you@example.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
                  City
                </label>
                <input
                  type="text"
                  className="fai-input w-full"
                  placeholder="Mumbai, Goa…"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                />
              </div>
              <div>
                <label className="font-label text-xs uppercase tracking-wider text-on-surface-variant block mb-2">
                  AIDA Level
                </label>
                <select
                  className="fai-input w-full"
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                >
                  <option value="">Select…</option>
                  <option value="none">No certification yet</option>
                  <option value="aida1">AIDA 1</option>
                  <option value="aida2">AIDA 2</option>
                  <option value="aida3">AIDA 3</option>
                  <option value="aida4">AIDA 4</option>
                  <option value="instructor">Instructor</option>
                </select>
              </div>
            </div>
            {submitMsg && (
              <p
                className="font-body text-sm"
                style={{ color: submitMsg.includes("received") ? "var(--fai-accent)" : "#ff716c" }}
              >
                {submitMsg}
              </p>
            )}
            <div className="flex gap-3">
              <button type="submit" className="fai-btn" disabled={submitting || !isSupabaseConfigured}>
                {submitting ? "Submitting…" : "Register Interest"}
              </button>
              {selectedEvent && (
                <button type="button" onClick={() => setSelectedEvent(null)} className="fai-btn-ghost">
                  Clear
                </button>
              )}
            </div>
            {!isSupabaseConfigured && (
              <p className="font-body text-xs text-on-surface-variant">
                Registration requires Supabase to be configured.
              </p>
            )}
          </form>
        </div>

        <div className="glass neon-border p-6 h-fit">
          <h3 className="font-headline text-lg font-bold text-on-surface mb-4">What to Expect</h3>
          <ul className="space-y-4">
            {[
              { icon: "emoji_events", title: "National Championships", body: "AIDA-format pool and depth competitions with national rankings and record opportunities." },
              { icon: "school", title: "Instructor Workshops", body: "Advanced clinics run by international instructors — equalization, freefall, rescue." },
              { icon: "group", title: "Community Meetups", body: "Informal freediving sessions, buddy matchmaking, and technique clinics at key locations." },
            ].map(({ icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <span className="material-symbols-outlined text-xl flex-shrink-0 mt-0.5" style={{ color: "var(--fai-accent)" }}>
                  {icon}
                </span>
                <div>
                  <div className="font-headline text-sm font-bold text-on-surface mb-1">{title}</div>
                  <p className="font-body text-xs text-on-surface-variant leading-relaxed">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
