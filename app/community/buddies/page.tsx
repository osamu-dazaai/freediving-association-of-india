"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CitySelect from "@/components/CitySelect";
import MemberAvatar from "@/components/MemberAvatar";

interface BuddyProfile {
  id:        string;
  full_name: string | null;
  location:  string | null;
  bio:       string | null;
  avatar_url: string | null;
}

interface BuddyRequest {
  id:           string;
  sender_id:    string;
  recipient_id: string;
  status:       "pending" | "accepted" | "declined";
  sender?:      { full_name: string | null; email: string | null; location: string | null };
  recipient?:   { full_name: string | null; email: string | null };
}

interface BuddyRequestRow {
  id:              string;
  sender_id:       string;
  recipient_id:    string;
  status:          BuddyRequest["status"];
  sender_name:     string | null;
  sender_location: string | null;
  sender_email:    string | null;
  recipient_name:  string | null;
  recipient_email: string | null;
}

export default function BuddiesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [buddies, setBuddies]         = useState<BuddyProfile[]>([]);
  const [requests, setRequests]       = useState<BuddyRequest[]>([]);
  const [sentIds, setSentIds]         = useState<Set<string>>(new Set());
  const [loading, setLoading]         = useState(isSupabaseConfigured);
  const [actionId, setActionId]       = useState<string | null>(null);
  const [locationFilter, setLocationFilter] = useState("");
  const [pbCountMap, setPbCountMap]   = useState<Record<string, number>>({});

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const fetchData = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;

    const [buddiesRes, requestsRes] = await Promise.all([
      // Other members' profiles are read through public_profiles(), which
      // returns safe columns only (no email or role).
      supabase
        .rpc("public_profiles")
        .select("id, full_name, location, bio, avatar_url")
        .eq("looking_for_buddy", true)
        .neq("id", user.id),
      // Emails come back only once a request is accepted.
      supabase.rpc("my_buddy_requests"),
    ]);

    const available = (buddiesRes.data ?? []) as BuddyProfile[];
    setBuddies(available);

    const reqs: BuddyRequest[] = ((requestsRes.data ?? []) as BuddyRequestRow[]).map((r) => ({
      id: r.id,
      sender_id: r.sender_id,
      recipient_id: r.recipient_id,
      status: r.status,
      sender: { full_name: r.sender_name, email: r.sender_email, location: r.sender_location },
      recipient: { full_name: r.recipient_name, email: r.recipient_email },
    }));
    setRequests(reqs);
    setSentIds(new Set(reqs.filter((r) => r.sender_id === user.id).map((r) => r.recipient_id)));

    // PB counts for accepted buddies + all available divers
    const allIds = Array.from(new Set([
      ...reqs.filter((r) => r.status === "accepted").map((r) => (r.sender_id === user.id ? r.recipient_id : r.sender_id)),
      ...available.map((b) => b.id),
    ]));
    if (allIds.length > 0) {
      const { data: pbRows } = await supabase
        .from("pb_history")
        .select("user_id")
        .in("user_id", allIds);
      const countMap: Record<string, number> = {};
      for (const row of pbRows ?? []) countMap[row.user_id] = (countMap[row.user_id] ?? 0) + 1;
      setPbCountMap(countMap);
    }

    setLoading(false);
  }, [user]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
  useEffect(() => { fetchData(); }, [fetchData]);

  const sendRequest = async (recipientId: string) => {
    if (!user || !isSupabaseConfigured) return;
    // Guard: skip if a request already exists in either direction
    const { data: existing } = await supabase
      .from("buddy_requests")
      .select("id")
      .or(`and(sender_id.eq.${user.id},recipient_id.eq.${recipientId}),and(sender_id.eq.${recipientId},recipient_id.eq.${user.id})`)
      .limit(1);
    if (existing && existing.length > 0) {
      setSentIds((prev) => new Set([...prev, recipientId]));
      return;
    }
    setActionId(recipientId);
    await supabase.from("buddy_requests").insert({ sender_id: user.id, recipient_id: recipientId });
    setSentIds((prev) => new Set([...prev, recipientId]));
    setActionId(null);
  };

  const respond = async (requestId: string, status: "accepted" | "declined") => {
    if (!isSupabaseConfigured) return;
    setActionId(requestId);
    await supabase.from("buddy_requests").update({ status }).eq("id", requestId);
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
    setActionId(null);
  };

  if (authLoading || !user) return null;

  const incoming = requests.filter((r) => r.recipient_id === user.id && r.status === "pending");
  // Deduplicate accepted by partner ID — mutual requests produce two rows, only show one
  const accepted = (() => {
    const seen = new Set<string>();
    return requests.filter((r) => {
      if (r.status !== "accepted") return false;
      const partnerId = r.sender_id === user.id ? r.recipient_id : r.sender_id;
      if (seen.has(partnerId)) return false;
      seen.add(partnerId);
      return true;
    });
  })();

  const filtered = locationFilter
    ? buddies.filter((b) => b.location === locationFilter)
    : buddies;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-10">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
          Community · Members Only
        </span>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-on-surface">Find a Buddy</h1>
        <p className="font-body text-on-surface-variant mt-2 max-w-xl">
          Connect with freedivers who are looking for a dive buddy. Toggle your availability from your dashboard.
        </p>
      </div>

      {/* Incoming requests */}
      {incoming.length > 0 && (
        <section className="mb-10">
          <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
            Buddy Requests ({incoming.length})
          </h2>
          <div className="flex flex-col gap-3">
            {incoming.map((r) => (
              <div key={r.id} className="glass neon-border p-5 flex flex-col sm:flex-row sm:items-center gap-4" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.35)" }}>
                <div className="flex-1">
                  <p className="font-headline font-bold text-on-surface">{r.sender?.full_name ?? "Anonymous Diver"}</p>
                  {r.sender?.location && (
                    <p className="font-body text-xs text-on-surface-variant mt-0.5">{r.sender.location}</p>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => respond(r.id, "accepted")}
                    disabled={actionId === r.id}
                    className="btn-primary text-sm py-2 px-5"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => respond(r.id, "declined")}
                    disabled={actionId === r.id}
                    className="btn-outline text-sm py-2 px-5"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Accepted — show contact */}
      {accepted.length > 0 && (
        <section className="mb-10">
          <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
            Connected Buddies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accepted.map((r) => {
              const other = r.sender_id === user.id ? r.recipient : r.sender;
              const otherEmail = r.sender_id === user.id ? r.recipient?.email : r.sender?.email;
              const otherId = r.sender_id === user.id ? r.recipient_id : r.sender_id;
              const pbCount = pbCountMap[otherId] ?? 0;
              return (
                <div key={r.id} className="glass p-5" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="font-headline font-bold text-on-surface">{other?.full_name ?? "Diver"}</p>
                    {pbCount > 0 && (
                      <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5 shrink-0"
                        style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 4 }}>
                        {pbCount} PB{pbCount !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <a
                    href={`mailto:${otherEmail}`}
                    className="font-body text-sm block"
                    style={{ color: "var(--fai-accent)" }}
                  >
                    {otherEmail}
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Browse */}
      <section>
        <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
          <h2 className="font-label text-xs uppercase tracking-[0.15em]" style={{ color: "rgba(163,171,189,0.6)" }}>
            Available Divers
          </h2>
          <div className="w-52">
            <CitySelect
              value={locationFilter}
              onChange={setLocationFilter}
              placeholder="Filter by city…"
            />
          </div>
        </div>

        {loading ? (
          <p className="font-body text-on-surface-variant">Loading…</p>
        ) : filtered.length === 0 ? (
          <div className="glass neon-border p-12 text-center">
            <span className="material-symbols-outlined text-4xl mb-4 block" style={{ color: "var(--fai-accent)" }}>
              scuba_diving
            </span>
            <p className="font-body text-on-surface-variant">
              {locationFilter ? "No divers found in that location." : "No one is listed as available right now. Toggle your status from your dashboard!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((buddy) => {
              const alreadySent = sentIds.has(buddy.id);
              const pbCount = pbCountMap[buddy.id] ?? 0;
              return (
                <div key={buddy.id} className="glass neon-border p-6 card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar name={buddy.full_name} url={buddy.avatar_url} size={40} />
                      <h3 className="font-headline text-lg font-bold text-on-surface">
                        {buddy.full_name ?? "Anonymous Diver"}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {pbCount > 0 && (
                        <span
                          className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
                          style={{ background: "rgba(var(--fai-accent-rgb),0.08)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)", borderRadius: 4 }}
                        >
                          {pbCount} PB{pbCount !== 1 ? "s" : ""}
                        </span>
                      )}
                      <div className="w-2 h-2 rounded-full" style={{ background: "var(--fai-accent)", boxShadow: "none" }} />
                    </div>
                  </div>
                  {buddy.location && (
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-2">
                      <span className="material-symbols-outlined text-sm" style={{ color: "var(--fai-accent)" }}>location_on</span>
                      {buddy.location}
                    </div>
                  )}
                  {buddy.bio && (
                    <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4">{buddy.bio}</p>
                  )}
                  <button
                    onClick={() => sendRequest(buddy.id)}
                    disabled={alreadySent || actionId === buddy.id}
                    className="font-label text-xs uppercase tracking-wider px-4 py-2 transition-all"
                    style={{
                      background: alreadySent ? "rgba(var(--fai-accent-rgb),0.1)" : "var(--fai-accent)",
                      color:      alreadySent ? "var(--fai-accent)" : "#003640",
                      border:     "1px solid rgba(var(--fai-accent-rgb),0.4)",
                    }}
                  >
                    {alreadySent ? "Request Sent ✓" : actionId === buddy.id ? "Sending…" : "Connect"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
