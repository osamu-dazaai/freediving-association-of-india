"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ProfileEditor from "@/components/ProfileEditor";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading || !user) return (
    <main className="min-h-screen pt-28 flex items-center justify-center" style={{ zIndex: 10 }}>
      <div className="w-6 h-6 rounded-full animate-pulse" style={{ background: "var(--fai-accent)" }} />
    </main>
  );

  return <ProfileEditor key={user.id} targetId={user.id} mode="own" />;
}
