"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface BuddyProfile {
  id: string;
  display_name: string;
  location: string;
  bio: string;
  looking_for_buddy: boolean;
}

export default function BuddiesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [buddies, setBuddies] = useState<BuddyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectSent, setConnectSent] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) { setLoading(false); return; }
    supabase
      .from("profiles")
      .select("id, display_name, location, bio, looking_for_buddy")
      .eq("looking_for_buddy", true)
      .neq("id", user.id)
      .then(({ data }) => {
        setBuddies(data ?? []);
        setLoading(false);
      });
  }, [user]);

  const handleConnect = (id: string) => {
    setConnectSent((prev) => new Set([...prev, id]));
  };

  if (authLoading || !user) return null;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          Community · Members Only
        </span>
        <h1 className="font-headline text-5xl font-black tracking-tighter text-on-surface">
          Find a Buddy
        </h1>
        <p className="font-body text-on-surface-variant mt-2 max-w-xl">
          Connect with freedivers who are looking for a dive buddy. Contact
          details are shared only after mutual interest.
        </p>
      </div>

      {loading ? (
        <p className="font-body text-on-surface-variant">Loading profiles…</p>
      ) : !isSupabaseConfigured ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">
            Requires Supabase. Add env vars and a{" "}
            <code className="text-primary">public.profiles</code> table with{" "}
            <code className="text-primary">looking_for_buddy</code> field.
          </p>
        </div>
      ) : buddies.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <span
            className="material-symbols-outlined text-4xl mb-4 block"
            style={{ color: "#00F0FF" }}
          >
            scuba_diving
          </span>
          <p className="font-body text-on-surface-variant">
            No one is looking for a buddy right now. Be the first!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {buddies.map((buddy) => (
            <div key={buddy.id} className="glass neon-border p-6 card-hover">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-headline text-lg font-bold text-on-surface">
                  {buddy.display_name ?? "Anonymous Diver"}
                </h3>
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#00F0FF", boxShadow: "0 0 8px #00F0FF" }}
                />
              </div>
              {buddy.location && (
                <div className="flex items-center gap-2 text-on-surface-variant text-xs mb-2">
                  <span className="material-symbols-outlined text-sm" style={{ color: "#00F0FF" }}>
                    location_on
                  </span>
                  {buddy.location}
                </div>
              )}
              {buddy.bio && (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4">
                  {buddy.bio}
                </p>
              )}
              <button
                onClick={() => handleConnect(buddy.id)}
                disabled={connectSent.has(buddy.id)}
                className="font-label text-xs uppercase tracking-wider px-4 py-2 transition-all"
                style={{
                  background: connectSent.has(buddy.id)
                    ? "rgba(0,240,255,0.1)"
                    : "#00F0FF",
                  color: connectSent.has(buddy.id) ? "#00F0FF" : "#003640",
                  border: "1px solid rgba(0,240,255,0.4)",
                }}
              >
                {connectSent.has(buddy.id) ? "Request Sent ✓" : "Connect"}
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
