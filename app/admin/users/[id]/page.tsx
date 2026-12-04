"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ProfileEditor from "@/components/ProfileEditor";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Admin / president: edit any member's profile. */
export default function EditMemberPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const canAccess = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
    // Your own profile is edited on /profile, where new PBs reach the feed.
    if (user && id === user.id) router.replace("/profile");
  }, [user, loading, role, canAccess, router, id]);

  if (loading || !user || !canAccess) return null;

  if (!UUID.test(id ?? "")) return (
    <main className="min-h-screen pt-28 px-6 max-w-4xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <p className="font-body text-on-surface-variant mb-6">That is not a member link.</p>
      <button onClick={() => router.push("/admin/users")} className="btn-outline text-sm">← Member Management</button>
    </main>
  );

  if (id === user.id) return null;

  return <ProfileEditor key={id} targetId={id} mode="admin" />;
}
