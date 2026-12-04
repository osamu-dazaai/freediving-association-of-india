"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Queue {
  key: string;
  href: string;
  icon: string;
  label: string;
}

// Each link lands on the panel where that group is approved; the panels carry
// these ids and scroll themselves into view.
const QUEUES: Queue[] = [
  { key: "safety",     href: "/admin/users#safeties",                  icon: "health_and_safety", label: "Safeties" },
  { key: "judge",      href: "/admin/users#judge-applications",        icon: "gavel",             label: "Judges" },
  { key: "instructor", href: "/admin/instructors#instructor-applications", icon: "school",        label: "Instructors" },
];

type Counts = Record<string, number | null>;

/** Admin / president dashboard: who is waiting for approval, one link per group. */
export default function ApprovalsPanel() {
  const [counts, setCounts] = useState<Counts>({});

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }).eq("safety_status", "pending"),
      supabase.from("judge_applications").select("user_id", { count: "exact", head: true }),
      supabase.from("instructor_applications").select("user_id", { count: "exact", head: true }),
    ]).then(([s, j, i]) => {
      setCounts({ safety: s.error ? null : s.count, judge: j.error ? null : j.count, instructor: i.error ? null : i.count });
    });
  }, []);

  const status = (n: number | null | undefined) =>
    n === undefined ? "Checking…" : n === null ? "Open to review" : n === 0 ? "Nobody waiting" : `${n} waiting for approval`;

  return (
    <div>
      <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
        Approvals
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {QUEUES.map(({ key, href, icon, label }) => {
          const n = counts[key];
          const waiting = typeof n === "number" && n > 0;
          return (
            <Link
              key={key}
              href={href}
              className="glass neon-border p-6 block card-hover"
              style={waiting ? { borderColor: "rgba(var(--fai-accent-rgb),0.45)" } : undefined}
            >
              <span className="material-symbols-outlined text-3xl mb-3 block" style={{ color: "var(--fai-accent)" }}>
                {icon}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{label}</h3>
              <p className="font-body text-sm" style={{ color: waiting ? "var(--color-primary)" : "#a3abbd" }}>
                {status(n)}
              </p>
              <p className="font-body text-xs text-on-surface-variant mt-2">Invite link and approvals</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
