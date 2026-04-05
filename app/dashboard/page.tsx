"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          Member Portal
        </span>
        <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface">
          Dashboard
        </h1>
        <p className="font-body text-on-surface-variant mt-2">
          {user.email}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { href: "/admin/write", icon: "edit", label: "Write Post", desc: "Publish to the blog" },
          { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers" },
          { href: "/community/leaderboard", icon: "leaderboard", label: "Leaderboard", desc: "Submit your PB" },
        ].map(({ href, icon, label, desc }) => (
          <Link
            key={label}
            href={href}
            className="glass neon-border p-6 block card-hover"
          >
            <span
              className="material-symbols-outlined text-3xl mb-3 block"
              style={{ color: "#00F0FF" }}
            >
              {icon}
            </span>
            <h3 className="font-headline text-lg font-bold text-on-surface mb-1">
              {label}
            </h3>
            <p className="font-body text-sm text-on-surface-variant">{desc}</p>
          </Link>
        ))}
      </div>

      <button
        onClick={async () => { await signOut(); router.push("/"); }}
        className="mt-12 btn-outline text-sm"
      >
        Sign Out
      </button>
    </main>
  );
}
