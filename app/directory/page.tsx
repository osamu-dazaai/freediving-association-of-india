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

const AGENCIES = ["All", "AIDA", "Molchanovs", "SSI", "PADI", "Other"];

export default function DirectoryPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [filtered, setFiltered] = useState<Instructor[]>([]);
  const [agency, setAgency] = useState("All");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) { setLoading(false); return; }
    supabase
      .from("instructors")
      .select("*")
      .order("name")
      .then(({ data }) => {
        const list = data ?? [];
        setInstructors(list);
        setFiltered(list);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let result = instructors;
    if (agency !== "All") result = result.filter((i) => i.agency === agency);
    if (location.trim()) {
      const q = location.toLowerCase();
      result = result.filter((i) => i.location.toLowerCase().includes(q));
    }
    setFiltered(result);
  }, [agency, location, instructors]);

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-6xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          Find Your Coach
        </span>
        <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">
          Instructor & School Directory
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-10">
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
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="fai-input max-w-xs"
          placeholder="Filter by city / state"
        />
      </div>

      {loading ? (
        <p className="font-body text-on-surface-variant">Loading directory…</p>
      ) : !isSupabaseConfigured ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">
            Directory requires Supabase. Add env vars and create a{" "}
            <code className="text-primary">public.instructors</code> table.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">
            No instructors found for this filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((instructor) => (
            <div
              key={instructor.id}
              className="glass neon-border p-6 card-hover"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-headline text-lg font-bold text-on-surface">
                  {instructor.name}
                </h3>
                <span
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1"
                  style={{
                    background: "rgba(0,240,255,0.1)",
                    color: "#00F0FF",
                    border: "1px solid rgba(0,240,255,0.2)",
                  }}
                >
                  {instructor.agency}
                </span>
              </div>
              {instructor.bio && (
                <p className="font-body text-sm text-on-surface-variant mb-3 leading-relaxed">
                  {instructor.bio}
                </p>
              )}
              <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body">
                <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>
                  location_on
                </span>
                {instructor.location}
              </div>
              {instructor.contact && (
                <div className="flex items-center gap-2 text-on-surface-variant text-xs font-body mt-1">
                  <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>
                    mail
                  </span>
                  {instructor.contact}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
