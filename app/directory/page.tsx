"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Instructor {
  id: string; name: string; agency: string; location: string; contact: string; bio: string;
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
interface Athlete {
  id: string; name: string; nationality: string; disciplines: string[];
  certifications: string; bio: string; image_url: string; instagram: string;
}
interface Judge {
  id: string; name: string; level: string; location: string; bio: string;
}

type Tab = "athletes" | "instructors" | "judges";
const AGENCIES = ["All", "Molchanovs", "AIDA", "SSI", "PADI", "Other"];

// Blog slugs for athletes who have profile articles. Only list posts that
// exist in `posts` — the Poorva Ghiya / Smruti Mirani entries pointed at
// articles that were never written and 404'd.
const ATHLETE_BLOG: Record<string, string> = {};

function Avatar({ name, imageUrl, size = 52 }: { name: string; imageUrl?: string; size?: number }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  if (imageUrl) {
    return (
      <Image
        src={imageUrl} alt={name} width={size} height={size}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}
      />
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "rgba(var(--fai-accent-rgb),0.1)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontFamily: "var(--font-headline)", fontSize: size * 0.35, fontWeight: 700, color: "var(--fai-accent)" }}>
      {initials}
    </div>
  );
}

export default function DirectoryPage() {
  const [tab, setTab] = useState<Tab>("athletes");
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [agency, setAgency] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [judges, setJudges] = useState<Judge[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    Promise.all([
      supabase.from("instructors").select("*").order("name"),
      supabase.from("athletes").select("*").order("name"),
      supabase.from("judges").select("*").order("name"),
    ]).then(([{ data: iData }, { data: aData }, { data: jData }]) => {
      setInstructors(iData ?? []);
      setAthletes(aData ?? []);
      setJudges(jData ?? []);
      setLoading(false);
    });
  }, []);

  const filteredInstructors = useMemo(() => {
    let result = instructors;
    if (agency !== "All") result = result.filter(i => i.agency === agency);
    if (locationFilter.trim()) {
      const q = locationFilter.toLowerCase();
      result = result.filter(i => i.location.toLowerCase().includes(q));
    }
    return result;
  }, [agency, locationFilter, instructors]);

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "athletes",    label: "Athletes",    count: athletes.length },
    { key: "instructors", label: "Instructors", count: instructors.length },
    { key: "judges",      label: "Judges",      count: judges.length },
  ];

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-6xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="mb-10">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
          Indian Freediving Community
        </span>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-on-surface">Directory</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-10" style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
        {tabs.map(({ key, label, count }) => (
          <button key={key} onClick={() => setTab(key)}
            className="px-5 py-3 font-label text-xs uppercase tracking-wider transition-all relative"
            style={{ color: tab === key ? "var(--fai-accent)" : "rgba(163,171,189,0.6)", background: "transparent", border: "none" }}
          >
            {label}
            {count > 0 && (
              <span className="ml-2 font-label text-[10px]" style={{ background: tab === key ? "rgba(var(--fai-accent-rgb),0.12)" : "rgba(255,255,255,0.06)", color: tab === key ? "var(--fai-accent)" : "rgba(163,171,189,0.5)", padding: "1px 6px", borderRadius: 10 }}>
                {count}
              </span>
            )}
            {tab === key && <span style={{ position: "absolute", bottom: -1, left: 0, right: 0, height: 2, background: "var(--fai-accent)", borderRadius: 1 }} />}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="font-body text-on-surface-variant">Loading directory…</p>
      ) : !isSupabaseConfigured ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">Directory requires Supabase. Add env vars and run <code className="text-primary">scripts/seed.sql</code>.</p>
        </div>
      ) : (
        <>
          {/* ── Athletes tab — tabular view ── */}
          {tab === "athletes" && (
            <>
              {athletes.length === 0 ? (
                <div className="glass neon-border p-12 text-center">
                  <p className="font-body text-on-surface-variant">No athletes yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: "separate", borderSpacing: "0 8px" }}>
                    <thead>
                      <tr>
                        {["Athlete", "Disciplines", "Membership", "Profile"].map(h => (
                          <th key={h} className="font-label text-[10px] uppercase tracking-[0.12em] pb-3 text-left" style={{ color: "rgba(var(--fai-accent-rgb),0.5)", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)", paddingRight: "1.5rem" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {athletes.map((a) => {
                        const blogSlug = ATHLETE_BLOG[a.name];
                        return (
                          <tr key={a.id} className="glass" style={{ background: "rgba(14,22,38,0.5)" }}>
                            {/* Athlete col */}
                            <td style={{ padding: "1rem 1.5rem 1rem 1rem", verticalAlign: "middle" }}>
                              <div className="flex items-center gap-3">
                                <Avatar name={a.name} imageUrl={a.image_url} size={48} />
                                <div>
                                  <div className="font-headline font-bold text-on-surface" style={{ fontSize: "0.95rem" }}>{a.name}</div>
                                  <span className="font-label text-[10px] uppercase tracking-wider" style={{ color: "var(--color-secondary)" }}>{a.nationality}</span>
                                </div>
                              </div>
                            </td>
                            {/* Disciplines col */}
                            <td style={{ padding: "1rem 1.5rem 1rem 0", verticalAlign: "middle" }}>
                              <div className="flex flex-wrap gap-1.5">
                                {(a.disciplines ?? []).map(d => (
                                  <span key={d} className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5" style={{ background: "rgba(var(--fai-accent-rgb),0.07)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.15)", borderRadius: 3 }}>
                                    {d}
                                  </span>
                                ))}
                              </div>
                            </td>
                            {/* Certifications col */}
                            <td style={{ padding: "1rem 1.5rem 1rem 0", verticalAlign: "middle" }}>
                              {a.certifications && (
                                <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-body">
                                  <span className="material-symbols-outlined text-sm" style={{ color: "var(--color-secondary)", fontVariationSettings: "'FILL' 1" }}>verified</span>
                                  {a.certifications}
                                </div>
                              )}
                            </td>
                            {/* Blog link col */}
                            <td style={{ padding: "1rem 1rem 1rem 0", verticalAlign: "middle" }}>
                              {blogSlug ? (
                                <Link href={`/blog/${blogSlug}`} className="font-label text-xs uppercase tracking-wider inline-flex items-center gap-1" style={{ color: "var(--fai-accent)" }}>
                                  Read profile
                                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                </Link>
                              ) : (
                                <span className="font-label text-xs" style={{ color: "rgba(163,171,189,0.3)" }}>—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── Instructors tab ── */}
          {tab === "instructors" && (
            <>
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex gap-2 flex-wrap">
                  {AGENCIES.map(a => (
                    <button key={a} onClick={() => setAgency(a)} className="px-4 py-2 font-label text-xs uppercase tracking-wider transition-all"
                      style={{ background: agency === a ? "var(--fai-accent)" : "rgba(57,71,95,0.38)", color: agency === a ? "#003640" : "#a3abbd", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                      {a}
                    </button>
                  ))}
                </div>
                <input type="text" value={locationFilter} onChange={e => setLocationFilter(e.target.value)} className="fai-input max-w-xs" placeholder="Filter by city / state" />
              </div>
              {filteredInstructors.length === 0 ? (
                <div className="glass neon-border p-12 text-center"><p className="font-body text-on-surface-variant">No instructors found.</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: "separate", borderSpacing: "0 8px" }}>
                    <thead>
                      <tr>
                        {["Instructor", "Certification", "Location", "Contact", ""].map(h => (
                          <th key={h} className="font-label text-[10px] uppercase tracking-[0.12em] pb-3 text-left" style={{ color: "rgba(var(--fai-accent-rgb),0.5)", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)", paddingRight: "1.5rem" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInstructors.map(i => (
                        <tr key={i.id} className="glass" style={{ background: "rgba(14,22,38,0.5)" }}>
                          <td style={{ padding: "1rem 1.5rem 1rem 1rem", verticalAlign: "middle" }}>
                            <div className="flex items-center gap-3">
                              <Avatar name={i.name} size={40} />
                              <div>
                                <Link href={`/directory/${slugify(i.name)}`} className="font-headline font-bold text-on-surface hover:text-primary transition-colors" style={{ fontSize: "0.95rem" }}>{i.name}</Link>
                                {i.bio && <div className="font-body text-xs text-on-surface-variant mt-0.5 max-w-xs truncate">{i.bio}</div>}
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "1rem 1.5rem 1rem 0", verticalAlign: "middle" }}>
                            <span className="font-label text-[10px] uppercase tracking-wider px-2 py-1" style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                              {i.agency}
                            </span>
                          </td>
                          <td style={{ padding: "1rem 1.5rem 1rem 0", verticalAlign: "middle" }}>
                            <div className="flex items-center gap-1.5 font-body text-xs text-on-surface-variant">
                              <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>location_on</span>
                              {i.location}
                            </div>
                          </td>
                          <td style={{ padding: "1rem 1rem 1rem 0", verticalAlign: "middle" }}>
                            {i.contact ? (
                              <a href={i.contact.startsWith("http") ? i.contact : `https://${i.contact}`} target="_blank" rel="noopener noreferrer" className="font-label text-xs uppercase tracking-wider inline-flex items-center gap-1" style={{ color: "var(--fai-accent)" }}>
                                Visit
                                <span className="material-symbols-outlined text-sm">arrow_forward</span>
                              </a>
                            ) : (
                              <span className="font-label text-xs" style={{ color: "rgba(163,171,189,0.3)" }}>—</span>
                            )}
                          </td>
                          <td style={{ padding: "1rem 1rem 1rem 0", verticalAlign: "middle" }}>
                            <Link href={`/directory/${slugify(i.name)}`} className="font-label text-xs uppercase tracking-wider inline-flex items-center gap-1" style={{ color: "rgba(var(--fai-accent-rgb),0.7)" }}>
                              Profile
                              <span className="material-symbols-outlined text-sm">person</span>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── Judges tab ── */}
          {tab === "judges" && (
            <>
              {judges.length === 0 ? (
                <div className="glass neon-border p-12 text-center"><p className="font-body text-on-surface-variant">No judges listed yet.</p></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full" style={{ borderCollapse: "separate", borderSpacing: "0 8px" }}>
                    <thead>
                      <tr>
                        {["Judge", "Level", "Location"].map(h => (
                          <th key={h} className="font-label text-[10px] uppercase tracking-[0.12em] pb-3 text-left" style={{ color: "rgba(var(--fai-accent-rgb),0.5)", borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)", paddingRight: "1.5rem" }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {judges.map(j => (
                        <tr key={j.id} className="glass" style={{ background: "rgba(14,22,38,0.5)" }}>
                          <td style={{ padding: "1rem 1.5rem 1rem 1rem", verticalAlign: "middle" }}>
                            <div className="flex items-center gap-3">
                              <Avatar name={j.name} size={40} />
                              <div>
                                <div className="font-headline font-bold text-on-surface" style={{ fontSize: "0.95rem" }}>{j.name}</div>
                                {j.bio && <div className="font-body text-xs text-on-surface-variant mt-0.5 max-w-xs truncate">{j.bio}</div>}
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: "1rem 1.5rem 1rem 0", verticalAlign: "middle" }}>
                            <span className="font-label text-[10px] uppercase tracking-wider px-2 py-1" style={{ background: "rgba(222,232,255,0.07)", color: "#dee8ff", border: "1px solid rgba(222,232,255,0.15)" }}>
                              {j.level}
                            </span>
                          </td>
                          <td style={{ padding: "1rem 1rem 1rem 0", verticalAlign: "middle" }}>
                            {j.location && (
                              <div className="flex items-center gap-1.5 font-body text-xs text-on-surface-variant">
                                <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>location_on</span>
                                {j.location}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
