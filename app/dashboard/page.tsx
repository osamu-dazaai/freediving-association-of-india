"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, UserRole } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CitySelect from "@/components/CitySelect";
import ApprovalsPanel from "@/components/ApprovalsPanel";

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
  instructor:         "Instructor",
  member:             "Member",
};

const ROLE_TAGLINE: Record<string, string> = {
  president:          "Full access to all association tools and governance.",
  admin:              "Manage content, members, and community records.",
  content_leader:     "Create and publish content for the association.",
  foundational_member:"Core member access including governance and community tools.",
  leader:             "Manage community records and connect with members.",
  instructor:         "Manage your courses, roster, and student registrations.",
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
          { href: "/admin/users", icon: "group", label: "Member Management", desc: "Members and roles; safety and judge invite links and approvals.", accent: true },
          { href: "/admin/instructors", icon: "school", label: "Manage Instructors", desc: "Instructor invite link and approvals; add or remove directory listings.", accent: true },
          { href: "/admin/records", icon: "trophy", label: "National Records", desc: "Edit the AIDA records shown on the Records page and the Abyss.", accent: true },
          { href: "/dashboard/courses", icon: "calendar_today", label: "My Courses", desc: "Manage your bookable courses (if you're listed as an instructor).", accent: true },
          { href: "/admin/events", icon: "event", label: "Manage Events", desc: "Create, edit, and delete events on the public calendar.", accent: true },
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
          { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs and celebrations from your buddy network.", accent: true },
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
          { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs from your buddy network.", accent: true },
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
          { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs from your buddy network.", accent: true },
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

  if (role === "instructor") {
    return [
      {
        title: "Teaching",
        cards: [
          { href: "/dashboard/courses", icon: "calendar_today", label: "My Courses", desc: "Create courses and manage student registrations.", accent: true },
          { href: "/directory", icon: "badge", label: "Instructor Directory", desc: "See how your public page appears in the directory." },
        ],
      },
      {
        title: "Community",
        cards: [
          { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs from your buddy network." },
          { href: "/community/leaderboard", icon: "leaderboard", label: "Leaderboard", desc: "View community records." },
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
          { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs from your buddy network.", accent: true },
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
        { href: "/community/feed", icon: "dynamic_feed", label: "Activity Feed", desc: "Live PBs from your buddy network.", accent: true },
        { href: "/community/leaderboard", icon: "leaderboard", label: "Submit a PB", desc: "Log your personal best and see the leaderboard." },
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

function tAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function BuddyFeedWidget({ userId }: { userId: string }) {
  const [items, setItems] = useState<{
    id: string; display_name: string | null; discipline: string; value: string; created_at: string;
  }[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    (async () => {
      const { data: conns } = await supabase
        .from("buddy_requests")
        .select("sender_id, recipient_id")
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .eq("status", "accepted");
      const buddyIds = (conns ?? []).map((c) =>
        c.sender_id === userId ? c.recipient_id : c.sender_id
      );
      if (buddyIds.length === 0) return;
      const { data } = await supabase
        .from("pb_history")
        .select("id, display_name, discipline, value, created_at")
        .in("user_id", buddyIds)
        .order("created_at", { ascending: false })
        .limit(5);
      setItems(data ?? []);
    })();
  }, [userId]);

  if (items.length === 0) return null;

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-label text-xs uppercase tracking-[0.15em]" style={{ color: "rgba(163,171,189,0.6)" }}>
          Buddy Feed
        </h2>
        <Link
          href="/community/feed"
          className="font-label text-xs uppercase tracking-wider"
          style={{ color: "var(--fai-accent)" }}
        >
          See all →
        </Link>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => {
          const inits = (item.display_name ?? "?").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
          return (
            <div
              key={item.id}
              className="glass px-4 py-3 flex items-center gap-3"
              style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.1)", borderRadius: 8 }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center font-headline text-xs font-bold flex-shrink-0"
                style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)" }}
              >
                {inits}
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-headline text-sm font-bold text-on-surface">{item.display_name ?? "A diver"}</span>
                <span className="font-body text-xs ml-2" style={{ color: "rgba(163,171,189,0.5)" }}>
                  {item.discipline} · {item.value}
                </span>
              </div>
              <span className="font-label text-[10px] shrink-0" style={{ color: "rgba(163,171,189,0.3)" }}>
                {tAgo(item.created_at)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BuddyToggle({ userId }: { userId: string }) {
  const [available, setAvailable]       = useState<boolean | null>(null);
  const [location, setLocation]         = useState<string>("");
  const [pendingCity, setPendingCity]   = useState<string>("");
  const [needsCity, setNeedsCity]       = useState(false);
  const [toggling, setToggling]         = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("profiles")
      .select("looking_for_buddy, location")
      .eq("id", userId)
      .single()
      .then(({ data }) => {
        setAvailable(data?.looking_for_buddy ?? false);
        setLocation(data?.location ?? "");
      });
  }, [userId]);

  const toggle = async () => {
    if (available === null || !isSupabaseConfigured) return;
    const next = !available;
    if (next && !location) {
      setNeedsCity(true);
      return;
    }
    setToggling(true);
    await supabase.from("profiles").update({ looking_for_buddy: next }).eq("id", userId);
    setAvailable(next);
    setToggling(false);
  };

  const confirmCity = async () => {
    if (!pendingCity || !isSupabaseConfigured) return;
    setToggling(true);
    await supabase.from("profiles").update({ location: pendingCity, looking_for_buddy: true }).eq("id", userId);
    setLocation(pendingCity);
    setAvailable(true);
    setNeedsCity(false);
    setPendingCity("");
    setToggling(false);
  };

  if (available === null) return null;

  return (
    <div className="mb-10">
      <div
        className="glass neon-border px-6 py-4 flex items-center justify-between"
        style={{ borderColor: available ? "rgba(var(--fai-accent-rgb),0.35)" : "rgba(64,72,87,0.3)" }}
      >
        <div>
          <p className="font-label text-xs uppercase tracking-[0.12em] mb-0.5" style={{ color: "rgba(163,171,189,0.6)" }}>
            Dive Buddy Status
          </p>
          <p className="font-body text-sm text-on-surface">
            {available
              ? `Listed as available${location ? ` · ${location}` : ""}`
              : "You're not currently listed as available."}
          </p>
        </div>
        <button
          onClick={toggle}
          disabled={toggling}
          aria-label="Toggle buddy availability"
          className="relative ml-6 shrink-0 w-12 h-6 rounded-full transition-all duration-300"
          style={{
            background: available ? "var(--fai-accent)" : "rgba(64,72,87,0.5)",
            boxShadow:  available ? "0 0 12px rgba(var(--fai-accent-rgb),0.5)" : "none",
            opacity:    toggling ? 0.6 : 1,
          }}
        >
          <span
            className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-all duration-300"
            style={{
              background: available ? "#003640" : "rgba(163,171,189,0.8)",
              transform:  available ? "translateX(24px)" : "translateX(0)",
            }}
          />
        </button>
      </div>

      {needsCity && (
        <div className="glass neon-border px-6 py-5 mt-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.25)" }}>
          <p className="font-body text-sm text-on-surface mb-3">
            Select your city to appear in the buddy finder:
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <CitySelect value={pendingCity} onChange={setPendingCity} placeholder="Search city…" />
            </div>
            <button
              onClick={confirmCity}
              disabled={!pendingCity || toggling}
              className="fai-btn text-sm px-5 py-2"
            >
              Confirm
            </button>
            <button
              onClick={() => { setNeedsCity(false); setPendingCity(""); }}
              className="fai-btn-ghost text-sm px-5 py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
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
          className="block font-label text-xs uppercase tracking-[0.15em] mb-2"
          style={{ color: "var(--fai-accent)" }}
        >
          {roleLabel} Portal
        </span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">
          Dashboard
        </h1>
        <p className="font-body text-on-surface-variant mt-1">{tagline}</p>
        <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
          {user.email}
        </p>
      </div>

      <BuddyToggle userId={user.id} />

      <BuddyFeedWidget userId={user.id} />

      {/* Sections */}
      <div className="flex flex-col gap-10">
        {(role === "admin" || role === "president") && <ApprovalsPanel />}
        {sections.map((section) => (
          <div key={section.title ?? "main"}>
            {section.title && (
              <h2
                className="font-label text-xs uppercase tracking-[0.15em] mb-4"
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
                  style={accent ? { borderColor: "rgba(var(--fai-accent-rgb),0.35)" } : undefined}
                >
                  <span
                    className="material-symbols-outlined text-3xl mb-3 block"
                    style={{ color: accent ? "var(--fai-accent)" : "rgba(163,171,189,0.7)" }}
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
