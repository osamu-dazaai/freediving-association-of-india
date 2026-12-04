"use client";

import { withAlpha } from "@/lib/color";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CitySelect from "@/components/CitySelect";
import AvatarUpload from "@/components/AvatarUpload";
import {
  ROLE_LABEL, DISCIPLINES, DISC_COLOR, CERT_AGENCIES, CERT_LEVELS,
  parseCert, staToMmSs, type ProfileData, type PBs, type PbHistoryEntry,
} from "@/lib/profileFields";

/**
 * The profile form. `own` edits the signed-in member's profile (and logs new
 * PBs to the feed); `admin` lets an admin or president edit someone else's —
 * row-level security already allows that, and role / safety changes stay
 * guarded by their own triggers, which this form never touches.
 */
export default function ProfileEditor({ targetId, mode }: { targetId: string; mode: "own" | "admin" }) {
  const own = mode === "own";
  const { user, role: myRole } = useAuth();
  const router = useRouter();

  const [form, setForm]     = useState<ProfileData>({ full_name: "", bio: "", location: "", certifications: "", instagram: "" });
  const [certAgency, setCertAgency] = useState("");
  const [certLevel, setCertLevel]   = useState("");
  const [pbs, setPbs]       = useState<PBs>({});
  const [origPbs, setOrigPbs] = useState<PBs>({});
  const [isPublic, setIsPublic] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [email, setEmail]   = useState<string | null>(null);
  const [role, setRole]     = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [fetched, setFetched] = useState(false);
  const [missing, setMissing] = useState(false);
  const [pbHistory, setPbHistory] = useState<PbHistoryEntry[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("full_name, bio, location, certifications, instagram, personal_bests, is_public, avatar_url, email, role")
      .eq("id", targetId)
      .maybeSingle()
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
          setAvatarUrl(data.avatar_url ?? null);
          setEmail(data.email ?? null);
          setRole(data.role ?? null);
        } else if (!own) {
          setMissing(true);
        }
        setFetched(true);
      });
  }, [targetId, own]);

  useEffect(() => {
    if (!own || !isSupabaseConfigured) return;
    supabase
      .from("pb_history")
      .select("id, discipline, value, created_at")
      .eq("user_id", targetId)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => setPbHistory(data ?? []));
  }, [targetId, own]);

  const logNewPbs = async () => {
    if (!user) return;
    const changed = DISCIPLINES.filter(({ key }) => {
      const nv = pbs[key]?.trim();
      return nv && nv !== origPbs[key]?.trim();
    });
    if (changed.length === 0) return;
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
  };

  const handleSave = async () => {
    if (!user || !isSupabaseConfigured) return;
    setSaving(true);
    setError(null);
    const fields = { ...form, personal_bests: pbs, is_public: isPublic };
    let err: string | null = null;
    if (own) {
      const { error: e } = await supabase
        .from("profiles")
        .upsert({ id: user.id, email: user.email, ...fields }, { onConflict: "id" });
      err = e?.message ?? null;
    } else {
      const { data, error: e } = await supabase.from("profiles").update(fields).eq("id", targetId).select("id");
      err = e?.message ?? (!data?.length ? "Not saved — you may not have permission to edit this profile." : null);
    }
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    if (own) await logNewPbs();
    setOrigPbs({ ...pbs });
  };

  if (!fetched) return (
    <main className="min-h-screen pt-28 flex items-center justify-center" style={{ zIndex: 10 }}>
      <div className="w-6 h-6 rounded-full animate-pulse" style={{ background: "var(--fai-accent)" }} />
    </main>
  );

  if (missing) return (
    <main className="min-h-screen pt-28 px-6 max-w-4xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <p className="font-body text-on-surface-variant mb-6">No member with that id.</p>
      <button onClick={() => router.push("/admin/users")} className="btn-outline text-sm">← Member Management</button>
    </main>
  );

  const shownRole = own ? myRole : role;
  const shownEmail = own ? user?.email : email;
  const backHref = own ? "/dashboard" : "/admin/users";

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-6 mb-10">
          <AvatarUpload userId={targetId} name={form.full_name || shownEmail || ""} url={avatarUrl} onChange={setAvatarUrl} />
          <div className="min-w-0">
            <span className="block font-label text-xs uppercase tracking-[0.15em] mb-1" style={{ color: "var(--fai-accent)" }}>
              {own ? "" : "Editing · "}{shownRole ? (ROLE_LABEL[shownRole] ?? shownRole) : "Member"}
            </span>
            <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface leading-none">
              {form.full_name || (own ? "My Profile" : "Unnamed member")}
            </h1>
            <p className="font-body text-xs mt-1 truncate" style={{ color: "rgba(163,171,189,0.5)" }}>
              {shownEmail}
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
                  {isPublic ? `${own ? "Your" : "This"} profile is visible to logged-in members` : `${own ? "Your" : "This"} profile is private`}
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
                {own
                  ? "Your PBs are visible on your public profile. Outstanding performances may be featured on the community leaderboard by FAI leaders."
                  : "Corrections made here are not logged as new PBs and do not notify buddies."}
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
            onClick={() => router.push(backHref)}
            className="ml-auto btn-outline text-sm"
          >
            {own ? "← Dashboard" : "← Member Management"}
          </button>
        </div>

        {/* PB History */}
        {own && pbHistory.length > 0 && (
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
        {own && (<div
          className="mt-8 p-5 flex gap-3 items-start"
          style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)", borderRadius: 8 }}
        >
          <span className="material-symbols-outlined text-base mt-0.5 flex-shrink-0" style={{ color: "var(--fai-accent)" }}>
            info
          </span>
          <p className="font-body text-xs leading-relaxed" style={{ color: "rgba(163,171,189,0.7)" }}>
            The <a href="/community/leaderboard" style={{ color: "var(--fai-accent)" }}>community leaderboard</a> shows the top 10 verified PBs per discipline, curated by FAI leaders. Add your bests here — if they&apos;re among the top performances, a leader will add them to the leaderboard.
          </p>
        </div>)}
      </div>
    </main>
  );
}
