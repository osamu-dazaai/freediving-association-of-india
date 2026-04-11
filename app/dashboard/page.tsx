"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const ROLE_LABEL: Record<string, string> = {
  president:          "President",
  admin:              "Admin",
  content_leader:     "Content Leader",
  foundational_member:"Foundational Member",
  leader:             "Leader",
  member:             "Member",
};

export default function DashboardPage() {
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading || !user) return null;

  const canCMS     = role === "admin" || role === "president" || role === "content_leader";
  const canAssembly = role === "admin" || role === "president" || role === "foundational_member";

  const cards = [
    canCMS && {
      href: "/admin/cms",
      icon: "edit_note",
      label: "CMS",
      desc: "Manage blog posts",
    },
    canCMS && {
      href: "/admin/ai-import",
      icon: "smart_toy",
      label: "AI Import",
      desc: "Paste AI article and publish",
    },
    canAssembly && {
      href: "/assembly",
      icon: "how_to_vote",
      label: "Assembly",
      desc: role === "president" || role === "admin"
        ? "Create and manage polls & elections"
        : "View and participate in polls & elections",
    },
    {
      href: "/community/leaderboard",
      icon: "leaderboard",
      label: "Leaderboard",
      desc: role === "leader" || role === "admin" || role === "president"
        ? "Manage community records"
        : "View community records",
    },
    {
      href: "/community/buddies",
      icon: "group",
      label: "Find a Buddy",
      desc: "Connect with freedivers",
    },
  ].filter(Boolean) as { href: string; icon: string; label: string; desc: string }[];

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
          {role ? ROLE_LABEL[role] ?? role : "Member"} Portal
        </span>
        <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface">
          Dashboard
        </h1>
        <p className="font-body text-on-surface-variant mt-2">{user.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map(({ href, icon, label, desc }) => (
          <Link key={label} href={href} className="glass neon-border p-6 block card-hover">
            <span className="material-symbols-outlined text-3xl mb-3 block" style={{ color: "#00F0FF" }}>
              {icon}
            </span>
            <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{label}</h3>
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
