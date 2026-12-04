"use client";

import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  status: string;
  description: string;
  link: string | null;
}

export default function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true })
      .then(({ data }) => {
        setEvents(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <section
      id="events"
      className="relative py-32 px-8 md:px-16 max-w-7xl mx-auto"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-12">
        <div className="rope-mark rm-deep">
          <div className="rl" />
          <div className="rl" />
          <div className="rl" />
        </div>
      </div>

      <div className="text-center mb-16 reveal">
        <h2 className="text-6xl md:text-8xl font-headline font-bold tracking-tight mb-4 text-on-surface">
          Events
        </h2>
        <p className="text-on-surface-variant text-xl max-w-2xl mx-auto font-body">
          Competitions, workshops, and meetups across India.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass h-64 animate-pulse" />
          ))}
        </div>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {events.map(({ id, title, date, location, status, description, link }, i) => (
            <div
              key={id}
              className={`event-card glass p-8 flex flex-col h-96 reveal d${(i % 3) + 1}`}
            >
              <div className="mb-auto">
                <div
                  className="flex items-center gap-2 px-3 py-1 w-fit rounded-full"
                  style={{
                    background: "rgba(6,14,27,0.6)",
                    border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                  }}
                >
                  <div className="pulse-dot" />
                  <span
                    className="text-[10px] uppercase tracking-widest font-headline font-bold"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {status}
                  </span>
                </div>
              </div>

              <div className="mt-auto">
                <h3 className="text-2xl font-headline font-bold mb-3 text-on-surface">
                  {title}
                </h3>
                {description && (
                  <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed line-clamp-2">
                    {description}
                  </p>
                )}
                <div
                  className="flex items-center gap-2 mb-2"
                  style={{ color: "rgba(var(--fai-accent-rgb),0.7)" }}
                >
                  <span className="material-symbols-outlined text-sm">calendar_today</span>
                  <span className="text-xs font-headline uppercase tracking-widest">{date}</span>
                </div>
                {location && (
                  <div
                    className="flex items-center gap-2 mb-5"
                    style={{ color: "rgba(var(--fai-accent-rgb),0.7)" }}
                  >
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    <span className="text-xs font-headline uppercase tracking-widest">{location}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-on-surface-variant">
                  {link ? (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-headline uppercase tracking-widest"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      Learn More
                    </a>
                  ) : (
                    <span className="text-sm font-headline uppercase tracking-widest">Stay Tuned</span>
                  )}
                  <span className="material-symbols-outlined">arrow_forward</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass neon-border p-16 text-center reveal max-w-2xl mx-auto">
          <span
            className="material-symbols-outlined text-4xl mb-4 block"
            style={{ color: "rgba(var(--fai-accent-rgb),0.4)" }}
          >
            event
          </span>
          <h3 className="font-headline text-2xl font-bold text-on-surface mb-3">
            No Upcoming Events
          </h3>
          <p className="font-body text-on-surface-variant mb-6 leading-relaxed">
            We&apos;re planning our next competition and workshop calendar.
            Follow us to be the first to know.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="https://www.instagram.com/freedivingassociationofindia/"
              target="_blank"
              rel="noopener noreferrer"
              className="fai-btn"
            >
              Follow on Instagram
            </a>
            <a href="#join" className="fai-btn-ghost">
              Join the Community
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
