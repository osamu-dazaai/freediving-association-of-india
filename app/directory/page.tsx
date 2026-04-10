"use client";

import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Instructor {
  id: string;
  name: string;
  agency: string;
  location: string;
  contact: string;
  bio: string;
}

interface Athlete {
  id: string;
  name: string;
  nationality: string;
  disciplines: string[];
  certifications: string;
  bio: string;
}

interface Judge {
  id: string;
  name: string;
  level: string;
  location: string;
  bio: string;
}

type Tab = "instructors" | "athletes" | "judges";

const AGENCIES = ["All", "AIDA", "Molchanovs", "SSI", "PADI", "Other"];

export default function DirectoryPage() {
  const [tab, setTab] = useState<Tab>("instructors");

  // Instructors
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [filteredInstructors, setFilteredInstructors] = useState<Instructor[]>([]);
  const [agency, setAgency] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");

  // Athletes
  const [athletes, setAthletes] = useState<Athlete[]>([]);

  // Judges
  const [judges, setJudges] = useState<Judge[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return; }

    Promise.all([
      supabase.from("instructors").select("*").order("name"),
      supabase.from("athletes").select("*").order("name"),
      supabase.from("judges").select("*").order("name"),
    ]).then(([{ data: iData }, { data: aData }, { data: jData }]) => {
      setInstructors(iData ?? []);
      setFilteredInstructors(iData ?? []);
      setAthletes(aData ?? []);
      setJudges(jData ?? []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    let result = instructors;
    if (agency !== "All") result = result.filter((i) => i.agency === agency);
    if (locationFilter.trim()) {
      const q = locationFilter.toLowerCase();
      result = result.filter((i) => i.location.toLowerCase().includes(q));
    }
    setFilteredInstructors(result);
  }, [agency, locationFilter, instructors]);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "instructors", label: "Instructors", count: instructors.length },
    { key: "athletes",    label: "Athletes",    count: athletes.length },
    { key: "judges",      label: "Judges",      count: judges.length },
  ];

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-6xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-10">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          Indian Freediving Community
        </span>
        <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">
          Directory
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-10" style={{ borderBottom: "1px solid rgba(0,240,255,0.1)" }}>
        {tabs.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className="px-5 py-3 font-label text-xs uppercase tracking-wider transition-all relative"
            style={{
              color: tab === key ? "#00F0FF" : "rgba(163,171,189,0.6)",
              background: "transparent",
              border: "none",
            }}
          >
            {label}
            {count > 0 && (
              <span
                className="ml-2 font-label text-[10px]"
                style={{
                  background: tab === key ? "rgba(0,240,255,0.12)" : "rgba(255,255,255,0.06)",
                  color: tab === key ? "#00F0FF" : "rgba(163,171,189,0.5)",
                  padding: "1px 6px",
                  borderRadius: 10,
                }}
              >
                {count}
              </span>
            )}
            {tab === key && (
              <span
                style={{
                  position: "absolute",
                  bottom: -1,
                  left: 0,
                  right: 0,
                  height: 2,
                  background: "#00F0FF",
                  borderRadius: 1,
                }}
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="font-body text-on-surface-variant">Loading directory…</p>
      ) : !isSupabaseConfigured ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">
            Directory requires Supabase. Add env vars and run{" "}
            <code className="text-primary">scripts/seed.sql</code> in the SQL Editor.
          </p>
        </div>
      ) : (
        <>
          {/* ── Instructors tab ── */}
          {tab === "instructors" && (
            <>
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex gap-2 flex-wrap">
                  {AGENCIES.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAgency(a)}
                      className="px-4 py-2 font-label text-xs uppercase tracking-wider transition-all"
                      style={{
                        background: agency === a ? "#00F0FF" : "rgba(57,71,95,0.38)",
                        color: agency === a ? "#003640" : "#a3abbd",
                        border: "1px solid rgba(0,240,255,0.2)",
                      }}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="fai-input max-w-xs"
                  placeholder="Filter by city / state"
                />
              </div>

              {filteredInstructors.length === 0 ? (
                <div className="glass neon-border p-12 text-center">
                  <p className="font-body text-on-surface-variant">No instructors found for this filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredInstructors.map((i) => (
                    <div key={i.id} className="glass neon-border p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-headline text-lg font-bold text-on-surface">{i.name}</h3>
                        <span
                          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0"
                          style={{ background: "rgba(0,240,255,0.1)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.2)" }}
                        >
                          {i.agency}
                        </span>
                      </div>
                      {i.bio && (
                        <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed">{i.bio}</p>
                      )}
                      <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body">
                        <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>location_on</span>
                        {i.location}
                      </div>
                      {i.contact && (
                        <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body mt-1">
                          <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>language</span>
                          {i.contact}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Athletes tab ── */}
          {tab === "athletes" && (
            <>
              {athletes.length === 0 ? (
                <div className="glass neon-border p-12 text-center">
                  <p className="font-body text-on-surface-variant">
                    No athletes yet. Run <code className="text-primary">scripts/seed.sql</code> to add the initial roster.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {athletes.map((a) => (
                    <div key={a.id} className="glass neon-border p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-headline text-lg font-bold text-on-surface">{a.name}</h3>
                        <span
                          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0"
                          style={{ background: "rgba(101,175,255,0.1)", color: "#65afff", border: "1px solid rgba(101,175,255,0.2)" }}
                        >
                          {a.nationality}
                        </span>
                      </div>
                      {a.bio && (
                        <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed">{a.bio}</p>
                      )}
                      {a.disciplines && a.disciplines.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {a.disciplines.map((d) => (
                            <span
                              key={d}
                              className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
                              style={{ background: "rgba(0,240,255,0.07)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.15)", borderRadius: 3 }}
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      )}
                      {a.certifications && (
                        <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body">
                          <span className="material-symbols-outlined text-sm" style={{ color: "#65afff" }}>verified</span>
                          {a.certifications}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Judges tab ── */}
          {tab === "judges" && (
            <>
              {judges.length === 0 ? (
                <div className="glass neon-border p-12 text-center">
                  <p className="font-body text-on-surface-variant">
                    No judges listed yet. Run <code className="text-primary">scripts/seed.sql</code> to add the initial roster.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {judges.map((j) => (
                    <div key={j.id} className="glass neon-border p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-headline text-lg font-bold text-on-surface">{j.name}</h3>
                        <span
                          className="font-label text-[10px] uppercase tracking-wider px-2 py-1 flex-shrink-0"
                          style={{ background: "rgba(222,232,255,0.07)", color: "#dee8ff", border: "1px solid rgba(222,232,255,0.15)" }}
                        >
                          {j.level}
                        </span>
                      </div>
                      {j.bio && (
                        <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed">{j.bio}</p>
                      )}
                      {j.location && (
                        <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body">
                          <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>location_on</span>
                          {j.location}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
