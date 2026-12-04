"use client";

import { withAlpha } from "@/lib/color";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import MemberAvatar from "@/components/MemberAvatar";

interface PublicProfile {
  id: string;
  full_name: string | null;
  bio: string | null;
  location: string | null;
  certifications: string | null;
  personal_bests: Record<string, string> | null;
  is_public: boolean;
  is_safety: boolean;
  is_judge: boolean;
  avatar_url: string | null;
}

const DISC_COLOR: Record<string, string> = {
  STA: "#a78bfa", DYN: "#60a5fa", DNF: "#4ade80",
  DYNB: "#818cf8", CWT: "var(--fai-accent)", CNF: "#2dd4bf", FIM: "#fb923c",
};

const DISC_LABEL: Record<string, string> = {
  STA: "Static Apnea", DYN: "Dynamic Monofin", DNF: "Dynamic No Fins",
  DYNB: "Dynamic Bifins", CWT: "Constant Weight", CNF: "CWT No Fins", FIM: "Free Immersion",
};

export default function MemberProfilePage() {
  const { user, loading: authLoading, role } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const memberId = params?.id ?? "";

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(!!memberId && isSupabaseConfigured);
  const [pbCount, setPbCount] = useState(0);
  const [connectStatus, setConnectStatus] = useState<"none" | "sent" | "connected">("none");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!memberId || !isSupabaseConfigured) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .rpc("public_profiles")
        .select("id, full_name, bio, location, certifications, personal_bests, is_public, is_safety, is_judge, avatar_url")
        .eq("id", memberId)
        .maybeSingle<PublicProfile>();

      if (!data || !data.is_public) { setLoading(false); return; }
      setProfile(data);

      const { count } = await supabase
        .from("pb_history")
        .select("id", { count: "exact", head: true })
        .eq("user_id", memberId);
      setPbCount(count ?? 0);
      setLoading(false);
    };

    fetchProfile();
  }, [memberId]);

  useEffect(() => {
    if (!user || !memberId || !isSupabaseConfigured) return;
    supabase
      .from("buddy_requests")
      .select("status")
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${memberId}),and(sender_id.eq.${memberId},recipient_id.eq.${user.id})`)
      .single()
      .then(({ data }) => {
        if (data?.status === "accepted") setConnectStatus("connected");
        else if (data) setConnectStatus("sent");
      });
  }, [user, memberId]);

  const handleConnect = async () => {
    if (!user || !isSupabaseConfigured) { router.push("/login"); return; }
    setSending(true);
    await supabase.from("buddy_requests").insert({ sender_id: user.id, recipient_id: memberId });
    setConnectStatus("sent");
    setSending(false);
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
        <div className="glass animate-pulse h-64" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
        <div className="glass neon-border p-16 text-center">
          <span className="material-symbols-outlined text-4xl mb-4 block" style={{ color: "rgba(var(--fai-accent-rgb),0.3)" }}>person_off</span>
          <h1 className="font-headline text-2xl font-bold text-on-surface mb-3">Profile Not Found</h1>
          <p className="font-body text-on-surface-variant mb-6">
            This member has not made their profile public, or the profile does not exist.
          </p>
          <Link href="/community/buddies" className="fai-btn text-sm inline-block">Find a Buddy →</Link>
        </div>
      </main>
    );
  }

  const pbs = profile.personal_bests ?? {};
  const pbEntries = Object.entries(pbs).filter(([, v]) => v && v.trim() !== "");
  const isOwnProfile = user?.id === memberId;
  const canEdit = isOwnProfile || role === "admin" || role === "president";

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
        <div className="flex items-center gap-5 min-w-0">
        <MemberAvatar name={profile.full_name} url={profile.avatar_url} size={80} />
        <div className="min-w-0">
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
            Member Profile
            {canEdit && (
              <Link href={isOwnProfile ? "/profile" : `/admin/users/${profile.id}`} className="ml-3 underline" style={{ color: "var(--fai-accent)" }}>
                Edit
              </Link>
            )}
          </span>
          <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-on-surface leading-none">
            {profile.full_name ?? "Anonymous Diver"}
          </h1>
          <div className="flex items-center gap-4 mt-3 flex-wrap">
            {profile.is_safety && (
              <span
                className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 4 }}
              >
                FAI Safety
              </span>
            )}
            {profile.is_judge && (
              <span
                className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 4 }}
              >
                FAI Judge
              </span>
            )}
            {profile.location && (
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>location_on</span>
                <span className="font-body text-sm text-on-surface-variant">{profile.location}</span>
              </div>
            )}
            {pbCount > 0 && (
              <span
                className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 4 }}
              >
                {pbCount} PB{pbCount !== 1 ? "s" : ""} logged
              </span>
            )}
          </div>
        </div>
        </div>

        {/* Connect button */}
        {!isOwnProfile && (
          <div>
            {connectStatus === "connected" ? (
              <span className="font-label text-xs uppercase tracking-widest px-4 py-2 inline-block" style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.3)", borderRadius: 4 }}>
                ✓ Buddies
              </span>
            ) : connectStatus === "sent" ? (
              <span className="font-label text-xs uppercase tracking-widest px-4 py-2 inline-block" style={{ color: "#a3abbd", border: "1px solid rgba(163,171,189,0.2)", borderRadius: 4 }}>
                Request Sent
              </span>
            ) : (
              <button
                onClick={handleConnect}
                disabled={sending}
                className="fai-btn text-sm"
              >
                {sending ? "Sending…" : "Connect as Buddy"}
              </button>
            )}
          </div>
        )}
        {isOwnProfile && (
          <Link href="/profile" className="fai-btn-ghost text-sm inline-block">Edit Profile →</Link>
        )}
      </div>

      {/* Bio */}
      {profile.bio && (
        <div className="glass p-6 mb-6" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
          <p className="font-body text-on-surface-variant leading-relaxed">{profile.bio}</p>
        </div>
      )}

      {/* Certifications */}
      {profile.certifications && (
        <div className="glass p-6 mb-6" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
          <h2 className="font-headline text-sm font-bold text-on-surface mb-2">Certifications</h2>
          <p className="font-body text-sm text-on-surface-variant">{profile.certifications}</p>
        </div>
      )}

      {/* Discipline PBs */}
      {pbEntries.length > 0 && (
        <div className="mb-6">
          <h2 className="font-headline text-lg font-bold text-on-surface mb-4">Personal Bests</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {pbEntries.map(([disc, val]) => {
              const color = DISC_COLOR[disc] ?? "var(--fai-accent)";
              return (
                <div
                  key={disc}
                  className="glass p-4"
                  style={{ borderRadius: 8, border: `1px solid ${withAlpha(color, "20")}` }}
                >
                  <div className="font-headline text-xl font-bold mb-1" style={{ color }}>
                    {val}
                  </div>
                  <div className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant">
                    {DISC_LABEL[disc] ?? disc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom nav */}
      <div className="flex gap-4 mt-10 flex-wrap">
        <Link href="/community/buddies" className="fai-btn-ghost text-sm inline-block">
          ← Find More Buddies
        </Link>
        <Link href="/community/leaderboard" className="fai-btn-ghost text-sm inline-block">
          Leaderboard →
        </Link>
      </div>
    </main>
  );
}
