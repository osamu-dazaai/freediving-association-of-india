"use client";

import { withAlpha } from "@/lib/color";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CitySelect from "@/components/CitySelect";

const ROLE_LABEL: Record<string, string> = {
  president:           "President",
  admin:               "Administrator",
  content_leader:      "Content Leader",
  foundational_member: "Foundational Member",
  leader:              "Leader",
  member:              "Member",
};

const DISCIPLINES = [
  { key: "STA",  label: "Static Apnea (STA)",           unit: "time",   placeholder: "e.g. 3:45" },
  { key: "DYN",  label: "Dynamic Monofin (DYN)",         unit: "metres", placeholder: "e.g. 100m" },
  { key: "DNF",  label: "Dynamic No Fins (DNF)",         unit: "metres", placeholder: "e.g. 45m" },
  { key: "DYNB", label: "Dynamic Bifins (DYNB)",         unit: "metres", placeholder: "e.g. 75m" },
  { key: "CWT",  label: "Constant Weight (CWT)",         unit: "metres", placeholder: "e.g. 25m" },
  { key: "CNF",  label: "CWT No Fins (CNF)",             unit: "metres", placeholder: "e.g. 15m" },
  { key: "FIM",  label: "Free Immersion (FIM)",          unit: "metres", placeholder: "e.g. 30m" },
];

const DISC_COLOR: Record<string, string> = {
  STA: "#a78bfa", DYN: "#60a5fa", DNF: "#4ade80",
  DYNB: "#818cf8", CWT: "var(--fai-accent)", CNF: "#2dd4bf", FIM: "#fb923c",
};

const CERT_AGENCIES = ["Molchanovs", "AIDA", "SSI", "PADI", "Other"] as const;
const CERT_LEVELS: Record<string, string[]> = {
  Molchanovs: ["Wave 1", "Wave 2", "Wave 3", "Wave 4", "Instructor"],
  AIDA:       ["1★", "2★", "3★", "4★", "Instructor Trainee", "Instructor"],
  SSI:        ["Level 1", "Level 2", "Level 3", "Instructor"],
  PADI:       ["Freediver", "Advanced Freediver", "Master Freediver", "Instructor"],
  Other:      ["Beginner", "Intermediate", "Advanced", "Instructor"],
};

function parseCert(cert: string): { agency: string; level: string } {
  for (const a of CERT_AGENCIES) {
    if (cert.startsWith(a)) return { agency: a, level: cert.slice(a.length).trim() };
  }
  return { agency: "", level: cert };
}

function staToMmSs(val: string): { min: string; sec: string } {
  const m = val.match(/^(\d+):(\d{1,2})$/);
  if (m) return { min: m[1], sec: m[2].padStart(2, "0") };
  return { min: "", sec: "" };
}

interface PbHistoryEntry {
  id: string;
  discipline: string;
  value: string;
  created_at: string;
}

interface ProfileData {
  full_name:      string;
  bio:            string;
  location:       string;
  certifications: string;
  instagram:      string;
}

type PBs = Record<string, string>;

export default function ProfilePage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [form, setForm]     = useState<ProfileData>({ full_name: "", bio: "", location: "", certifications: "", instagram: "" });
  const [certAgency, setCertAgency] = useState("");
  const [certLevel, setCertLevel]   = useState("");
  const [pbs, setPbs]       = useState<PBs>({});
  const [origPbs, setOrigPbs] = useState<PBs>({});
  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);
  const [pbHistory, setPbHistory] = useState<PbHistoryEntry[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("full_name, bio, location, certifications, instagram, personal_bests, is_public")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          const cert = data.certifications ?? "";
          const { agency, level } = parseCert(cert);
          setCertAgency(agency);
          setCertLevel(level);
          setForm({
            full_name:      data.full_name ?? "",
            bio:            data.bio       ?? "",
            location:       data.location  ?? "",
            certifications: cert,
            instagram:      data.instagram ?? "",
          });
          const loadedPbs = (data.personal_bests as PBs) ?? {};
          setPbs(loadedPbs);
          setOrigPbs(loadedPbs);
          setIsPublic(data.is_public ?? false);
        }
        setFetched(true);
      });
  }, [user]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from("pb_history")
      .select("id, discipline, value, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setPbHistory(data ?? []));
  }, [user]);

  const handleSave = async () => {
    if (!user || !isSupabaseConfigured) return;
    setSaving(true);
    setError(null);
    const { error: err } = await supabase
      .from("profiles")
      .upsert({ id: user.id, email: user.email, ...form, personal_bests: pbs, is_public: isPublic }, { onConflict: "id" });
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);

      // Log new PBs to pb_history and notify buddies
      const changed = DISCIPLINES.filter(({ key }) => {
        const nv = pbs[key]?.trim();
        return nv && nv !== origPbs[key]?.trim();
      });
      if (changed.length > 0) {
        const { data: inserted } = await supabase
          .from("pb_history")
          .insert(changed.map(({ key, unit }) => ({
            user_id: user.id,
            display_name: form.full_name || user.email,
            discipline: key,
            value: pbs[key].trim(),
            unit,
          })))
          .select("id, discipline, value");

        if (inserted && inserted.length > 0) {
          const { data: conns } = await supabase
            .from("buddy_requests")
            .select("sender_id, recipient_id")
            .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
            .eq("status", "accepted");
          const buddyIds = (conns ?? []).map((c) =>
            c.sender_id === user.id ? c.recipient_id : c.sender_id
          );
          if (buddyIds.length > 0) {
            await supabase.from("notifications").insert(
              buddyIds.flatMap((bid) =>
                inserted.map((pb) => ({
                  user_id: bid,
                  type: "new_pb",
                  payload: {
                    actor_id: user.id,
                    actor_name: form.full_name || user.email,
                    discipline: pb.discipline,
                    value: pb.value,
                    pb_history_id: pb.id,
                  },
                }))
              )
            );
          }
        }
        setOrigPbs({ ...pbs });
      }
    }
  };

  if (loading || !user || !fetched) return (
    <main className="min-h-screen pt-28 flex items-center justify-center" style={{ zIndex: 10 }}>
      <div className="w-6 h-6 rounded-full animate-pulse" style={{ background: "var(--fai-accent)" }} />
    </main>
  );

  const initials = form.full_name
    ? form.full_name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : user.email?.[0]?.toUpperCase() ?? "?";

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-6 mb-10">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center font-headline text-2xl font-bold flex-shrink-0"
            style={{ background: "rgba(var(--fai-accent-rgb),0.12)", border: "2px solid rgba(var(--fai-accent-rgb),0.3)", color: "var(--fai-accent)" }}
          >
            {initials}
          </div>
          <div>
            <span className="block font-label text-xs uppercase tracking-[0.15em] mb-1" style={{ color: "var(--fai-accent)" }}>
              {role ? (ROLE_LABEL[role] ?? role) : "Member"}
            </span>
            <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface leading-none">
              {form.full_name || "My Profile"}
            </h1>
            <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
              {user.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left — Basic info */}
          <div className="glass neon-border p-7 flex flex-col gap-5">
            <h2 className="font-headline text-lg font-bold text-on-surface">Basic Info</h2>

            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>Full Name</label>
              <input type="text" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} placeholder="Your full name" className="fai-input w-full" />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>Location</label>
              <CitySelect
                value={form.location}
                onChange={(city) => setForm((f) => ({ ...f, location: city }))}
                placeholder="Search city…"
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>School</label>
              <select
                value={certAgency}
                onChange={(e) => {
                  setCertAgency(e.target.value);
                  setCertLevel("");
                  setForm((f) => ({ ...f, certifications: e.target.value }));
                }}
                className="fai-input w-full"
              >
                <option value="">Select agency…</option>
                {CERT_AGENCIES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            {certAgency && (
              <div>
                <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>Level</label>
                <select
                  value={certLevel}
                  onChange={(e) => {
                    setCertLevel(e.target.value);
                    setForm((f) => ({ ...f, certifications: `${certAgency} ${e.target.value}`.trim() }));
                  }}
                  className="fai-input w-full"
                >
                  <option value="">Select level…</option>
                  {(CERT_LEVELS[certAgency] ?? []).map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            )}

            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>Instagram Handle</label>
              <input type="text" value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} placeholder="@yourhandle" className="fai-input w-full" />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
                Bio
              </label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Tell the community about your freediving journey…"
                className="fai-input w-full resize-none"
              />
            </div>

            {/* Public profile toggle */}
            <div
              className="flex items-center justify-between p-4 rounded"
              style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
            >
              <div>
                <p className="font-label text-xs uppercase tracking-widest text-on-surface">Public Profile</p>
                <p className="font-body text-xs mt-0.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                  {isPublic ? "Your profile is visible to logged-in members" : "Your profile is private"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPublic((v) => !v)}
                className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
                style={{ background: isPublic ? "var(--fai-accent)" : "rgba(163,171,189,0.2)" }}
                aria-pressed={isPublic}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 rounded-full transition-all"
                  style={{
                    background: isPublic ? "#003640" : "#a3abbd",
                    left: isPublic ? "calc(100% - 1.375rem)" : "0.125rem",
                  }}
                />
              </button>
            </div>
          </div>

          {/* Right — Personal bests */}
          <div className="glass neon-border p-7 flex flex-col gap-5">
            <div>
              <h2 className="font-headline text-lg font-bold text-on-surface mb-1">Personal Bests</h2>
              <p className="font-body text-xs" style={{ color: "rgba(163,171,189,0.6)" }}>
                Your PBs are visible on your public profile. Outstanding performances may be featured on the community leaderboard by FAI leaders.
              </p>
            </div>

            {DISCIPLINES.map(({ key, label, unit, placeholder }) => {
              if (key === "STA") {
                const { min, sec } = staToMmSs(pbs["STA"] ?? "");
                return (
                  <div key={key}>
                    <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
                      {label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number" min={0} max={30}
                        value={min}
                        onChange={(e) => {
                          const m = e.target.value.replace(/\D/g, "");
                          const s = sec || "00";
                          setPbs((p) => ({ ...p, STA: m ? `${m}:${s.padStart(2, "0")}` : "" }));
                        }}
                        placeholder="min"
                        className="fai-input w-20 text-center"
                      />
                      <span className="font-headline font-bold text-on-surface">:</span>
                      <input
                        type="number" min={0} max={59}
                        value={sec}
                        onChange={(e) => {
                          const s = Math.min(59, parseInt(e.target.value.replace(/\D/g, "") || "0", 10));
                          const m = min || "0";
                          setPbs((p) => ({ ...p, STA: `${m}:${String(s).padStart(2, "0")}` }));
                        }}
                        placeholder="sec"
                        className="fai-input w-20 text-center"
                      />
                      <span className="font-body text-xs text-on-surface-variant">mm : ss</span>
                      {pbs["STA"] && (
                        <span className="font-headline text-sm font-bold ml-2" style={{ color: DISC_COLOR["STA"] }}>
                          {pbs["STA"]}
                        </span>
                      )}
                    </div>
                  </div>
                );
              }
              return (
                <div key={key}>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-2" style={{ color: "rgba(163,171,189,0.7)" }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    value={pbs[key] ?? ""}
                    onChange={(e) => setPbs((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="fai-input w-full"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Save */}
        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary text-sm py-3 px-10"
          >
            {saving ? "Saving…" : "Save Profile"}
          </button>
          {saved && (
            <span className="font-label text-xs uppercase tracking-widest" style={{ color: "var(--fai-accent)" }}>
              ✓ Saved
            </span>
          )}
          {error && (
            <span className="font-body text-xs" style={{ color: "#ff716c" }}>{error}</span>
          )}
          <button
            onClick={() => router.push("/dashboard")}
            className="ml-auto btn-outline text-sm"
          >
            ← Dashboard
          </button>
        </div>

        {/* PB History */}
        {pbHistory.length > 0 && (
          <div className="mt-10">
            <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
              My PB History
            </h2>
            <div className="flex flex-col gap-2">
              {pbHistory.map((entry) => {
                const dc = DISC_COLOR[entry.discipline] ?? "var(--fai-accent)";
                return (
                  <div
                    key={entry.id}
                    className="glass px-4 py-3 flex items-center gap-3"
                    style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.08)", borderRadius: 8 }}
                  >
                    <span
                      className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 flex-shrink-0"
                      style={{ background: `${withAlpha(dc, "12")}`, color: dc, border: `1px solid ${withAlpha(dc, "33")}`, borderRadius: 4 }}
                    >
                      {entry.discipline}
                    </span>
                    <span className="font-headline text-sm font-bold text-on-surface flex-1">{entry.value}</span>
                    <span className="font-label text-[10px]" style={{ color: "rgba(163,171,189,0.35)" }}>
                      {new Date(entry.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Info callout */}
        <div
          className="mt-8 p-5 flex gap-3 items-start"
          style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)", borderRadius: 8 }}
        >
          <span className="material-symbols-outlined text-base mt-0.5 flex-shrink-0" style={{ color: "var(--fai-accent)" }}>
            info
          </span>
          <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(163,171,189,0.7)" }}>
            The <a href="/community/leaderboard" style={{ color: "var(--fai-accent)" }}>community leaderboard</a> shows the top 10 verified PBs per discipline, curated by FAI leaders. Add your bests here — if they&apos;re among the top performances, a leader will add them to the leaderboard.
          </p>
        </div>
      </div>
    </main>
  );
}
