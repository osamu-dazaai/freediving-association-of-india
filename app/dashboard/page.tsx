"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, UserRole } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Card {
  href: string;
  icon: string;
  label: string;
  desc: string;
  accent?: boolean;
}

interface Section {
  title?: string;
  cards: Card[];
}

const ROLE_LABEL: Record<string, string> = {
  president:          "President",
  admin:              "Administrator",
  content_leader:     "Content Leader",
  foundational_member:"Foundational Member",
  leader:             "Leader",
  member:             "Member",
};

const ROLE_TAGLINE: Record<string, string> = {
  president:          "Full access to all association tools and governance.",
  admin:              "Manage content, members, and community records.",
  content_leader:     "Create and publish content for the association.",
  foundational_member:"Core member access including governance and community tools.",
  leader:             "Manage community records and connect with members.",
  member:             "Your gateway to the FAI community.",
};

function getSections(role: UserRole): Section[] {
  const canCMS     = role === "admin" || role === "president" || role === "content_leader";
  const canPublish = role === "admin" || role === "president";
  const canAssembly = role === "admin" || role === "president" || role === "foundational_member";
  const canApproveRecords = role === "admin" || role === "president" || role === "leader";
  const canUserManagement = role === "admin" || role === "president";

  const profileCard: Card = {
    href: "/profile",
    icon: "person",
    label: "My Profile",
    desc: "View and edit your profile, certifications, and bio.",
  };

  if (role === "president" || role === "admin") {
    return [
      {
        title: "Overview",
        cards: [
          { href: "/admin/users", icon: "group", label: "Member Management", desc: "View all members, search, and assign roles.", accent: true },
          { href: "/admin/instructors", icon: "school", label: "Manage Instructors", desc: "Add or remove instructors from the directory.", accent: true },
          { href: "/admin/cms", icon: "edit_note", label: "Blog CMS", desc: "Manage and publish blog posts.", accent: true },
          { href: "/admin/ai-import", icon: "smart_toy", label: "AI Import", desc: "Paste an AI article and publish instantly.", accent: true },
        ],
      },
      {
        title: "Governance",
        cards: [
          { href: "/assembly", icon: "how_to_vote", label: "Assembly", desc: "Create and manage polls & elections." },
        ],
      },
      {
        title: "Community",
        cards: [
          { href: "/community/leaderboard", icon: "leaderboard", label: "Leaderboard", desc: "Manage and approve community records." },
          { href: "/directory", icon: "badge", label: "Member Directory", desc: "Browse certified instructors and members." },
          { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers near you." },
        ],
      },
      {
        title: "Account",
        cards: [profileCard],
      },
    ];
  }

  if (role === "content_leader") {
    return [
      {
        title: "Content",
        cards: [
          { href: "/admin/cms", icon: "edit_note", label: "Blog CMS", desc: "Write and manage blog posts.", accent: true },
          { href: "/admin/ai-import", icon: "smart_toy", label: "AI Import", desc: "Paste an AI article and publish instantly.", accent: true },
        ],
      },
      {
        title: "Community",
        cards: [
          { href: "/community/leaderboard", icon: "leaderboard", label: "Leaderboard", desc: "View community records." },
          { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers near you." },
        ],
      },
      {
        title: "Account",
        cards: [profileCard],
      },
    ];
  }

  if (role === "foundational_member") {
    return [
      {
        title: "Governance",
        cards: [
          { href: "/assembly", icon: "how_to_vote", label: "Assembly", desc: "Participate in polls & elections.", accent: true },
        ],
      },
      {
        title: "Community",
        cards: [
          { href: "/community/leaderboard", icon: "leaderboard", label: "Leaderboard", desc: "View and submit personal bests." },
          { href: "/directory", icon: "badge", label: "Member Directory", desc: "Browse certified instructors." },
          { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers near you." },
        ],
      },
      {
        title: "Resources",
        cards: [
          { href: "/learn", icon: "school", label: "Learning Path", desc: "Start your freediving journey." },
          { href: "/safety", icon: "health_and_safety", label: "Safety", desc: "Core safety rules and rescue steps." },
        ],
      },
      {
        title: "Account",
        cards: [profileCard],
      },
    ];
  }

  if (role === "leader") {
    return [
      {
        title: "Leadership",
        cards: [
          { href: "/community/leaderboard", icon: "leaderboard", label: "Manage Records", desc: "Approve and manage community personal bests.", accent: true },
          { href: "/directory", icon: "badge", label: "Member Directory", desc: "Browse certified instructors and members." },
        ],
      },
      {
        title: "Community",
        cards: [
          { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers near you." },
        ],
      },
      {
        title: "Resources",
        cards: [
          { href: "/learn", icon: "school", label: "Learning Path", desc: "Freediving guides and AIDA levels." },
          { href: "/safety", icon: "health_and_safety", label: "Safety", desc: "Core safety rules and rescue steps." },
        ],
      },
      {
        title: "Account",
        cards: [profileCard],
      },
    ];
  }

  // member (default)
  return [
    {
      title: "Community",
      cards: [
        { href: "/community/leaderboard", icon: "leaderboard", label: "Submit a PB", desc: "Log your personal best and see the leaderboard.", accent: true },
        { href: "/community/buddies", icon: "group", label: "Find a Buddy", desc: "Connect with freedivers near you." },
        { href: "/directory", icon: "badge", label: "Instructor Directory", desc: "Find certified FAI instructors." },
      ],
    },
    {
      title: "Resources",
      cards: [
        { href: "/learn", icon: "school", label: "Learning Path", desc: "8-step guide to get started freediving." },
        { href: "/safety", icon: "health_and_safety", label: "Safety Guidelines", desc: "Core rules, blackout rescue, and myths." },
      ],
    },
    {
      title: "Account",
      cards: [profileCard],
    },
  ];
}

function BuddyToggle({ userId }: { userId: string }) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [toggling, setToggling]   = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("looking_for_buddy")
      .eq("id", userId)
      .single()
      .then(({ data }) => setAvailable(data?.looking_for_buddy ?? false));
  }, [userId]);

  const toggle = async () => {
    if (available === null || !isSupabaseConfigured) return;
    setToggling(true);
    const next = !available;
    await supabase.from("profiles").update({ looking_for_buddy: next }).eq("id", userId);
    setAvailable(next);
    setToggling(false);
  };

  if (available === null) return null;

  return (
    <div
      className="glass neon-border px-6 py-4 flex items-center justify-between mb-10"
      style={{ borderColor: available ? "rgba(0,240,255,0.35)" : "rgba(64,72,87,0.3)" }}
    >
      <div>
        <p className="font-label text-xs uppercase tracking-[0.2em] mb-0.5" style={{ color: "rgba(163,171,189,0.6)" }}>
          Dive Buddy Status
        </p>
        <p className="font-body text-sm text-on-surface">
          {available ? "You're listed as available for a dive buddy." : "You're not currently listed as available."}
        </p>
      </div>
      <button
        onClick={toggle}
        disabled={toggling}
        aria-label="Toggle buddy availability"
        className="relative ml-6 shrink-0 w-12 h-6 rounded-full transition-all duration-300"
        style={{
          background: available ? "#00F0FF" : "rgba(64,72,87,0.5)",
          boxShadow:  available ? "0 0 12px rgba(0,240,255,0.5)" : "none",
          opacity:    toggling ? 0.6 : 1,
        }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-all duration-300"
          style={{
            background:  available ? "#003640" : "rgba(163,171,189,0.8)",
            transform:   available ? "translateX(24px)" : "translateX(0)",
          }}
        />
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading || !user) return null;

  const sections = getSections(role);
  const roleLabel = role ? (ROLE_LABEL[role] ?? role) : "Member";
  const tagline = role ? (ROLE_TAGLINE[role] ?? "") : ROLE_TAGLINE["member"];

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      {/* Header */}
      <div className="mb-10">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
          style={{ color: "#00F0FF" }}
        >
          {roleLabel} Portal
        </span>
        <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface">
          Dashboard
        </h1>
        <p className="font-body text-on-surface-variant mt-1">{tagline}</p>
        <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
          {user.email}
        </p>
      </div>

      <BuddyToggle userId={user.id} />

      {/* Sections */}
      <div className="flex flex-col gap-10">
        {sections.map((section) => (
          <div key={section.title ?? "main"}>
            {section.title && (
              <h2
                className="font-label text-xs uppercase tracking-[0.25em] mb-4"
                style={{ color: "rgba(163,171,189,0.6)" }}
              >
                {section.title}
              </h2>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {section.cards.map(({ href, icon, label, desc, accent }) => (
                <Link
                  key={label}
                  href={href}
                  className="glass neon-border p-6 block card-hover"
                  style={accent ? { borderColor: "rgba(0,240,255,0.35)" } : undefined}
                >
                  <span
                    className="material-symbols-outlined text-3xl mb-3 block"
                    style={{ color: accent ? "#00F0FF" : "rgba(163,171,189,0.7)" }}
                  >
                    {icon}
                  </span>
                  <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{label}</h3>
                  <p className="font-body text-sm text-on-surface-variant">{desc}</p>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={async () => { await signOut(); router.push("/"); }}
        className="mt-14 btn-outline text-sm"
      >
        Sign Out
      </button>
    </main>
  );
}
