"use client";

import { withAlpha } from "@/lib/color";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import MemberAvatar from "@/components/MemberAvatar";

const EMOJIS = ["🎂", "🔥", "🤿", "💪"];

const PALETTE: [string, string][] = [
  ["rgba(0,61,64,0.8)",   "var(--fai-accent)"],
  ["rgba(45,10,92,0.8)",  "#a78bfa"],
  ["rgba(6,40,20,0.8)",   "#4ade80"],
  ["rgba(60,15,30,0.8)",  "#f87171"],
  ["rgba(50,35,5,0.8)",   "#fbbf24"],
  ["rgba(5,25,55,0.8)",   "#60a5fa"],
];

const DISC_COLOR: Record<string, string> = {
  STA: "#a78bfa", DYN: "#60a5fa", DNF: "#4ade80",
  DYNB: "#818cf8", CWT: "var(--fai-accent)", CNF: "#2dd4bf", FIM: "#fb923c",
};

interface CelebGroup {
  emoji: string;
  count: number;
  sentByMe: boolean;
  senderNames: string[];
}

interface PbEntry {
  id: string;
  user_id: string;
  display_name: string | null;
  discipline: string;
  value: string;
  unit: string;
  created_at: string;
  celebrations: CelebGroup[];
  avatar_url: string | null;
}

function nameColor(name: string | null): [string, string] {
  if (!name) return PALETTE[0];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % PALETTE.length;
  return PALETTE[h];
}

function discColor(d: string): string { return DISC_COLOR[d] ?? "var(--fai-accent)"; }

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function initials(name: string | null): string {
  if (!name) return "?";
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

function isToday(iso: string): boolean {
  const d = new Date(iso), n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}

export default function FeedPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<PbEntry[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [celebrating, setCelebrating] = useState<string | null>(null);
  const [celebratingAll, setCelebratingAll] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const loadFeed = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;

    const { data: conns } = await supabase
      .from("buddy_requests")
      .select("sender_id, recipient_id")
      .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .eq("status", "accepted");

    const buddyIds = (conns ?? []).map((c) =>
      c.sender_id === user.id ? c.recipient_id : c.sender_id
    );

    if (buddyIds.length === 0) { setLoading(false); return; }

    const { data: pbs } = await supabase
      .from("pb_history")
      .select("id, user_id, display_name, discipline, value, unit, created_at")
      .in("user_id", buddyIds)
      .order("created_at", { ascending: false })
      .limit(40);

    if (!pbs || pbs.length === 0) { setLoading(false); return; }

    const pbIds = pbs.map((p) => p.id);
    const { data: celebs } = await supabase
      .from("celebrations")
      .select("pb_history_id, emoji, sender_id")
      .in("pb_history_id", pbIds);

    const senderIds = [...new Set((celebs ?? []).map((c) => c.sender_id))];
    const senderNameMap: Record<string, string | null> = {};
    if (senderIds.length > 0) {
      const { data: profiles } = await supabase
        .rpc("public_profiles")
        .select("id, full_name")
        .in("id", senderIds);
      for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) senderNameMap[p.id] = p.full_name;
    }

    const celebMap: Record<string, CelebGroup[]> = {};
    for (const pb of pbs) {
      const pbCelebs = (celebs ?? []).filter((c) => c.pb_history_id === pb.id);
      const groups: Record<string, CelebGroup> = {};
      for (const c of pbCelebs) {
        if (!groups[c.emoji]) groups[c.emoji] = { emoji: c.emoji, count: 0, sentByMe: false, senderNames: [] };
        groups[c.emoji].count++;
        if (c.sender_id === user.id) groups[c.emoji].sentByMe = true;
        const name = senderNameMap[c.sender_id] ?? null;
        if (name && groups[c.emoji].senderNames.length < 3) groups[c.emoji].senderNames.push(name);
      }
      celebMap[pb.id] = Object.values(groups);
    }

    const avatarMap: Record<string, string | null> = {};
    const { data: buddyProfiles } = await supabase
      .rpc("public_profiles")
      .select("id, avatar_url")
      .in("id", [...new Set(pbs.map((p) => p.user_id))]);
    for (const p of (buddyProfiles ?? []) as { id: string; avatar_url: string | null }[]) avatarMap[p.id] = p.avatar_url;

    setEntries(pbs.map((pb) => ({ ...pb, celebrations: celebMap[pb.id] ?? [], avatar_url: avatarMap[pb.user_id] ?? null })));
    setLoading(false);
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { loadFeed(); }, [loadFeed]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    const ch = supabase
      .channel("pb_feed_rt")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "pb_history" }, () => loadFeed())
      .subscribe();
    channelRef.current = ch;
    return () => { ch.unsubscribe(); };
  }, [user, loadFeed]);

  const celebrate = async (pbId: string, emoji: string) => {
    if (!user || !isSupabaseConfigured) return;
    const key = `${pbId}-${emoji}`;
    setCelebrating(key);
    const existing = entries.find((e) => e.id === pbId)?.celebrations.find((c) => c.emoji === emoji && c.sentByMe);
    if (existing) {
      await supabase.from("celebrations").delete().eq("pb_history_id", pbId).eq("sender_id", user.id).eq("emoji", emoji);
    } else {
      await supabase.from("celebrations").insert({ pb_history_id: pbId, sender_id: user.id, emoji });
    }
    setEntries((prev) => prev.map((e) => {
      if (e.id !== pbId) return e;
      const cel = e.celebrations.find((c) => c.emoji === emoji);
      if (existing) {
        return { ...e, celebrations: e.celebrations.map((c) =>
          c.emoji === emoji ? { ...c, count: c.count - 1, sentByMe: false } : c
        ).filter((c) => c.count > 0) };
      }
      if (cel) return { ...e, celebrations: e.celebrations.map((c) =>
        c.emoji === emoji ? { ...c, count: c.count + 1, sentByMe: true } : c
      )};
      return { ...e, celebrations: [...e.celebrations, { emoji, count: 1, sentByMe: true, senderNames: [] }] };
    }));
    setCelebrating(null);
  };

  const celebrateAll = async () => {
    if (!user || !isSupabaseConfigured) return;
    setCelebratingAll(true);
    const targets = entries.filter((e) =>
      isToday(e.created_at) && !e.celebrations.some((c) => c.emoji === "🎂" && c.sentByMe)
    );
    await Promise.all(targets.map((e) =>
      supabase.from("celebrations").insert({ pb_history_id: e.id, sender_id: user.id, emoji: "🎂" })
    ));
    setEntries((prev) => prev.map((e) => {
      if (!targets.find((t) => t.id === e.id)) return e;
      const cel = e.celebrations.find((c) => c.emoji === "🎂");
      if (cel) return { ...e, celebrations: e.celebrations.map((c) => c.emoji === "🎂" ? { ...c, count: c.count + 1, sentByMe: true } : c) };
      return { ...e, celebrations: [...e.celebrations, { emoji: "🎂", count: 1, sentByMe: true, senderNames: [] }] };
    }));
    setCelebratingAll(false);
  };

  if (authLoading || !user) return null;

  const todayUncelebrated = entries.filter((e) =>
    isToday(e.created_at) && !e.celebrations.some((c) => c.emoji === "🎂" && c.sentByMe)
  ).length;

  return (
    <main className="min-h-screen pt-28 pb-20 px-4 max-w-[520px] mx-auto" style={{ position: "relative", zIndex: 10 }}>
      {/* Header */}
      <div className="mb-8 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
            Community
          </span>
          <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">Activity Feed</h1>
          <p className="font-body text-sm mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
            Live PBs from your dive buddies
          </p>
        </div>
        {todayUncelebrated > 0 && (
          <button
            onClick={celebrateAll}
            disabled={celebratingAll}
            className="flex items-center gap-2 px-4 py-2 font-label text-xs uppercase tracking-wider shrink-0"
            style={{
              background: "rgba(var(--fai-accent-rgb),0.06)",
              border: "1px solid rgba(var(--fai-accent-rgb),0.25)",
              color: "var(--fai-accent)",
              borderRadius: 8,
              cursor: "pointer",
              opacity: celebratingAll ? 0.6 : 1,
            }}
          >
            🎂 Celebrate All{" "}
            <span style={{ background: "var(--fai-accent)", color: "#003640", borderRadius: 99, padding: "1px 7px", fontWeight: 900 }}>
              {todayUncelebrated}
            </span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center pt-20">
          <div className="w-6 h-6 rounded-full animate-pulse" style={{ background: "var(--fai-accent)" }} />
        </div>
      ) : entries.length === 0 ? (
        <div className="glass neon-border p-12 text-center" style={{ borderRadius: 16 }}>
          <span className="text-4xl block mb-4">🤿</span>
          <p className="font-headline text-lg font-bold text-on-surface mb-2">No buddy activity yet</p>
          <p className="font-body text-sm text-on-surface-variant mb-6">
            Connect with buddies — their PBs will appear here.
          </p>
          <Link href="/community/buddies" className="btn-primary text-sm">Find Buddies</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {entries.map((entry) => {
            const [avatarBg, avatarText] = nameColor(entry.display_name);
            const dc = discColor(entry.discipline);
            const allCelebSenders = entry.celebrations
              .flatMap((c) => c.senderNames)
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .slice(0, 3);
            const totalCelebs = entry.celebrations.reduce((s, c) => s + c.count, 0);
            const iCelebrated = entry.celebrations.some((c) => c.sentByMe);
            return (
              <article
                key={entry.id}
                style={{
                  background: "rgba(13,22,38,0.95)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 16,
                  overflow: "hidden",
                  boxShadow: "0 4px 32px rgba(0,0,0,0.35)",
                }}
              >
                {/* Discipline colour strip */}
                <div style={{ height: 3, background: `linear-gradient(90deg, ${withAlpha(dc, "cc")} 0%, ${withAlpha(dc, "00")} 100%)` }} />

                <div className="p-5">
                  {/* Header row */}
                  <div className="flex items-center gap-3 mb-4">
                    <MemberAvatar
                      name={entry.display_name}
                      url={entry.avatar_url}
                      size={44}
                      tint={{ bg: avatarBg, text: avatarText, border: withAlpha(avatarText, "55") }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-headline text-sm font-bold text-on-surface leading-tight truncate">
                        {entry.display_name ?? "A diver"}
                      </p>
                      <p className="font-body text-xs mt-0.5" style={{ color: "rgba(163,171,189,0.45)" }}>
                        set a new personal best
                      </p>
                    </div>
                    <span className="font-label text-[10px] shrink-0" style={{ color: "rgba(163,171,189,0.3)" }}>
                      {timeAgo(entry.created_at)}
                    </span>
                  </div>

                  {/* PB card */}
                  <div
                    className="rounded-xl px-5 py-4 mb-4 flex items-center justify-between"
                    style={{ background: `${withAlpha(dc, "0d")}`, border: `1px solid ${withAlpha(dc, "28")}` }}
                  >
                    <div>
                      <span
                        className="font-label text-[10px] uppercase tracking-[0.18em] block mb-1"
                        style={{ color: `${withAlpha(dc, "bb")}` }}
                      >
                        {entry.discipline}
                      </span>
                      <span className="font-headline text-4xl font-bold" style={{ color: dc }}>
                        {entry.value}
                      </span>
                    </div>
                    <span className="text-3xl select-none" style={{ opacity: 0.35 }}>🏅</span>
                  </div>

                  {/* Reactions */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {EMOJIS.map((emoji) => {
                      const cel = entry.celebrations.find((c) => c.emoji === emoji);
                      const active = cel?.sentByMe ?? false;
                      const count = cel?.count ?? 0;
                      const busy = celebrating === `${entry.id}-${emoji}`;
                      return (
                        <button
                          key={emoji}
                          onClick={() => celebrate(entry.id, emoji)}
                          disabled={busy}
                          title={active ? "Remove reaction" : "React"}
                          className="flex items-center gap-1.5 px-3 py-1.5 transition-all"
                          style={{
                            background: active ? "rgba(var(--fai-accent-rgb),0.1)" : "rgba(255,255,255,0.04)",
                            border: `1px solid ${active ? "rgba(var(--fai-accent-rgb),0.4)" : "rgba(255,255,255,0.08)"}`,
                            borderRadius: 99,
                            cursor: busy ? "not-allowed" : "pointer",
                            opacity: busy ? 0.6 : 1,
                            transform: active ? "scale(1.05)" : "scale(1)",
                          }}
                        >
                          <span className="text-base leading-none">{emoji}</span>
                          {count > 0 && (
                            <span
                              className="font-label text-[11px] font-bold"
                              style={{ color: active ? "var(--fai-accent)" : "rgba(163,171,189,0.5)" }}
                            >
                              {count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Celebration footer */}
                  {totalCelebs > 0 && (
                    <div
                      className="flex items-center gap-2 pt-3"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      {allCelebSenders.length > 0 && (
                        <div className="flex -space-x-1.5">
                          {allCelebSenders.map((name, i) => {
                            const [bg, tc] = nameColor(name);
                            return (
                              <div
                                key={i}
                                className="w-5 h-5 rounded-full flex items-center justify-center font-headline font-bold"
                                style={{
                                  fontSize: 7,
                                  background: bg,
                                  border: "1.5px solid rgba(13,22,38,0.95)",
                                  color: tc,
                                  zIndex: 3 - i,
                                }}
                              >
                                {initials(name)}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <span className="font-body text-[11px]" style={{ color: "rgba(163,171,189,0.4)" }}>
                        {totalCelebs === 1 ? "1 celebration" : `${totalCelebs} celebrations`}
                        {iCelebrated && (
                          <span style={{ color: "var(--fai-accent)" }}> · You celebrated this</span>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
