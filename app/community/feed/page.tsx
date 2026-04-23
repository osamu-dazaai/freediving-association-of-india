"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import Link from "next/link";

const EMOJIS = ["🎂", "🔥", "🤿", "💪"];

interface PbEntry {
  id: string;
  user_id: string;
  display_name: string | null;
  discipline: string;
  value: string;
  unit: string;
  created_at: string;
  celebrations: { emoji: string; count: number; sentByMe: boolean }[];
}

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

export default function FeedPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [entries, setEntries] = useState<PbEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [celebrating, setCelebrating] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const loadFeed = useCallback(async () => {
    if (!user || !isSupabaseConfigured) { setLoading(false); return; }

    // Get accepted buddy IDs
    const { data: conns } = await supabase
      .from("buddy_requests")
      .select("sender_id, recipient_id")
      .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
      .eq("status", "accepted");

    const buddyIds = (conns ?? []).map((c) =>
      c.sender_id === user.id ? c.recipient_id : c.sender_id
    );

    // Include own PBs too
    const feedUserIds = [user.id, ...buddyIds];

    const { data: pbs } = await supabase
      .from("pb_history")
      .select("id, user_id, display_name, discipline, value, unit, created_at")
      .in("user_id", feedUserIds)
      .order("created_at", { ascending: false })
      .limit(40);

    if (!pbs || pbs.length === 0) { setLoading(false); return; }

    const pbIds = pbs.map((p) => p.id);
    const { data: celebs } = await supabase
      .from("celebrations")
      .select("pb_history_id, emoji, sender_id")
      .in("pb_history_id", pbIds);

    const celebMap: Record<string, { emoji: string; count: number; sentByMe: boolean }[]> = {};
    for (const pb of pbs) {
      const pbCelebs = (celebs ?? []).filter((c) => c.pb_history_id === pb.id);
      const emojiGroups: Record<string, { count: number; sentByMe: boolean }> = {};
      for (const c of pbCelebs) {
        if (!emojiGroups[c.emoji]) emojiGroups[c.emoji] = { count: 0, sentByMe: false };
        emojiGroups[c.emoji].count++;
        if (c.sender_id === user.id) emojiGroups[c.emoji].sentByMe = true;
      }
      celebMap[pb.id] = Object.entries(emojiGroups).map(([emoji, v]) => ({ emoji, ...v }));
    }

    setEntries(pbs.map((pb) => ({ ...pb, celebrations: celebMap[pb.id] ?? [] })));
    setLoading(false);
  }, [user]);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  const celebrate = async (pbId: string, emoji: string) => {
    if (!user || !isSupabaseConfigured) return;
    setCelebrating(`${pbId}-${emoji}`);

    const existing = entries.find((e) => e.id === pbId)
      ?.celebrations.find((c) => c.emoji === emoji && c.sentByMe);

    if (existing) {
      await supabase.from("celebrations").delete()
        .eq("pb_history_id", pbId).eq("sender_id", user.id).eq("emoji", emoji);
    } else {
      await supabase.from("celebrations").insert({ pb_history_id: pbId, sender_id: user.id, emoji });
    }

    // Optimistic update
    setEntries((prev) => prev.map((e) => {
      if (e.id !== pbId) return e;
      const has = e.celebrations.find((c) => c.emoji === emoji);
      if (existing) {
        return { ...e, celebrations: e.celebrations.map((c) =>
          c.emoji === emoji ? { ...c, count: c.count - 1, sentByMe: false } : c
        ).filter((c) => c.count > 0) };
      }
      if (has) {
        return { ...e, celebrations: e.celebrations.map((c) =>
          c.emoji === emoji ? { ...c, count: c.count + 1, sentByMe: true } : c
        )};
      }
      return { ...e, celebrations: [...e.celebrations, { emoji, count: 1, sentByMe: true }] };
    }));

    setCelebrating(null);
  };

  if (authLoading || !user) return null;

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-2xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="mb-10">
        <span className="block font-label text-xs uppercase tracking-[0.3em] mb-2" style={{ color: "#00F0FF" }}>
          Community
        </span>
        <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">Activity Feed</h1>
        <p className="font-body text-on-surface-variant mt-2">New PBs from you and your buddies.</p>
      </div>

      {loading ? (
        <div className="flex justify-center pt-20">
          <div className="w-6 h-6 rounded-full animate-pulse" style={{ background: "#00F0FF" }} />
        </div>
      ) : entries.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <span className="text-4xl block mb-4">🤿</span>
          <p className="font-headline text-lg font-bold text-on-surface mb-2">Feed is empty</p>
          <p className="font-body text-sm text-on-surface-variant mb-6">
            Connect with buddies and save your PBs from your profile — they&apos;ll show up here.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/community/buddies" className="btn-primary text-sm">Find Buddies</Link>
            <Link href="/profile" className="btn-outline text-sm">Update My PBs</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const isOwn = entry.user_id === user.id;
            return (
              <div key={entry.id} className="glass neon-border p-5" style={{ borderColor: isOwn ? "rgba(0,240,255,0.3)" : "rgba(0,240,255,0.1)" }}>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-headline text-sm font-black flex-shrink-0"
                    style={{ background: "rgba(0,240,255,0.12)", border: "1px solid rgba(0,240,255,0.25)", color: "#00F0FF" }}>
                    {initials(entry.display_name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-headline text-sm font-bold text-on-surface">
                        {isOwn ? "You" : (entry.display_name ?? "A diver")}
                      </span>
                      <span className="font-body text-xs text-on-surface-variant">set a new PB</span>
                      <span className="font-label text-[9px] uppercase tracking-widest ml-auto flex-shrink-0" style={{ color: "rgba(163,171,189,0.4)" }}>
                        {timeAgo(entry.created_at)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-3">
                      <span className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5"
                        style={{ background: "rgba(0,240,255,0.08)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.2)", borderRadius: 4 }}>
                        {entry.discipline}
                      </span>
                      <span className="font-headline text-2xl font-black" style={{ color: "#00F0FF" }}>
                        {entry.value}
                      </span>
                    </div>

                    {/* Celebrations */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {EMOJIS.map((emoji) => {
                        const cel = entry.celebrations.find((c) => c.emoji === emoji);
                        const active = cel?.sentByMe ?? false;
                        const count = cel?.count ?? 0;
                        const key = `${entry.id}-${emoji}`;
                        return (
                          <button key={emoji}
                            onClick={() => celebrate(entry.id, emoji)}
                            disabled={celebrating === key}
                            className="flex items-center gap-1 px-2.5 py-1 transition-all"
                            style={{
                              background: active ? "rgba(0,240,255,0.12)" : "rgba(255,255,255,0.04)",
                              border: `1px solid ${active ? "rgba(0,240,255,0.4)" : "rgba(255,255,255,0.08)"}`,
                              borderRadius: 20,
                            }}>
                            <span className="text-sm">{emoji}</span>
                            {count > 0 && (
                              <span className="font-label text-[10px]" style={{ color: active ? "#00F0FF" : "rgba(163,171,189,0.5)" }}>
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
