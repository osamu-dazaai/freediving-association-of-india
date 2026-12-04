"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, UserRole } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import SafetyAdmin from "@/components/SafetyAdmin";
import ApplicationsAdmin from "@/components/ApplicationsAdmin";
import MemberAvatar from "@/components/MemberAvatar";

const ALL_ROLES: UserRole[] = [
  "member",
  "leader",
  "foundational_member",
  "content_leader",
  "instructor",
  "admin",
  "president",
];

const ROLE_LABEL: Record<string, string> = {
  president:           "President",
  admin:               "Admin",
  content_leader:      "Content Leader",
  foundational_member: "Foundational Member",
  instructor:          "Instructor",
  leader:              "Leader",
  member:              "Member",
};

interface Member {
  id:        string;
  email:     string | null;
  full_name: string | null;
  role:      UserRole;
  avatar_url: string | null;
}

export default function UsersPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [members, setMembers]   = useState<Member[]>([]);
  const [search, setSearch]     = useState("");
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving]     = useState<string | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const canAccess = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) router.push("/dashboard");
  }, [user, loading, canAccess, router]);

  useEffect(() => {
    if (!canAccess || !isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("id, email, full_name, role, avatar_url")
      .order("created_at", { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        else setMembers((data as Member[]) ?? []);
        setFetching(false);
      });
  }, [canAccess]);

  const updateRole = async (memberId: string, newRole: UserRole) => {
    setSaving(memberId);
    setError(null);
    const { data, error: err } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", memberId)
      .select("id");
    if (err) {
      setError(err.message);
    } else if (!data?.length) {
      setError("Role was not changed — you may not have permission.");
    } else {
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m))
      );
    }
    setSaving(null);
  };

  if (loading || !user || !canAccess) return null;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-10">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-2"
          style={{ color: "var(--fai-accent)" }}
        >
          Admin
        </span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">
          Member Management
        </h1>
        <p className="font-body text-on-surface-variant mt-1">
          View all members, assign roles, and edit profiles.
        </p>
      </div>

      <SafetyAdmin />
      <ApplicationsAdmin kind="judge" />

      <input
        type="text"
        placeholder="Search by name or email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="fai-input w-full mb-6"
      />

      {error && (
        <p className="font-body text-sm mb-6" style={{ color: "#ff716c" }}>{error}</p>
      )}

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading members…</p>
      ) : members.length === 0 ? (
        <p className="font-body text-on-surface-variant">No members found.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {members.filter((m) => {
            const q = search.toLowerCase();
            return !q || m.full_name?.toLowerCase().includes(q) || m.email?.toLowerCase().includes(q);
          }).map((m) => (
            <div
              key={m.id}
              className="glass neon-border p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <MemberAvatar name={m.full_name} url={m.avatar_url} size={40} fallback={m.email?.[0]?.toUpperCase() ?? "?"} />
              <div className="flex-1 min-w-0">
                <p className="font-headline font-bold text-on-surface truncate">
                  {m.full_name || "—"}
                </p>
                <p className="font-body text-sm text-on-surface-variant truncate">{m.email ?? "—"}</p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={m.id === user.id ? "/profile" : `/admin/users/${m.id}`}
                  className="btn-outline text-xs py-2 px-3 whitespace-nowrap"
                >
                  Edit profile
                </Link>
                <select
                  value={m.role ?? "member"}
                  disabled={saving === m.id || m.id === user.id}
                  onChange={(e) => updateRole(m.id, e.target.value as UserRole)}
                  className="fai-input text-sm py-2 px-3"
                  title={m.id === user.id ? "Cannot change your own role" : undefined}
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r ?? "member"}>
                      {ROLE_LABEL[r ?? "member"]}
                    </option>
                  ))}
                </select>
                {saving === m.id && (
                  <span className="font-label text-xs" style={{ color: "var(--fai-accent)" }}>
                    Saving…
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => router.push("/dashboard")}
        className="mt-10 btn-outline text-sm"
      >
        ← Back to Dashboard
      </button>

    </main>
  );
}
