"use client";

import { useEffect, useMemo, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CourseCalendar, { CalendarCourse } from "@/components/CourseCalendar";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://freedivingindia.org";

type CourseType = "depth" | "pool";
type CourseStatus = "open" | "full" | "cancelled" | "completed";

interface Instructor {
  id: string;
  name: string;
  slug: string;
  user_id: string | null;
}

interface Course {
  id: string;
  instructor_id: string;
  type: CourseType;
  title: string;
  description: string | null;
  location: string;
  start_date: string;
  end_date: string;
  max_students: number;
  status: CourseStatus;
}

interface CountRow {
  course_id: string;
  confirmed: number;
  waiting: number;
}

const EMPTY_FORM = {
  type: "depth" as CourseType,
  title: "",
  location: "",
  start_date: "",
  end_date: "",
  description: "",
};

function statusColor(s: CourseStatus): string {
  return s === "open" ? "var(--fai-accent)"
    : s === "full" ? "#ffb84d"
    : s === "cancelled" ? "#ff716c"
    : "#a3abbd";
}

export default function InstructorCoursesPage() {
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [counts, setCounts] = useState<Record<string, CountRow>>({});
  const [fetching, setFetching] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"list" | "calendar">("list");

  const isAdmin = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (loading || !user || !isSupabaseConfigured) return;
    (async () => {
      const { data: inst } = await supabase
        .from("instructors")
        .select("id, name, slug, user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      setInstructor(inst as Instructor | null);

      if (inst) {
        const { data: cs } = await supabase
          .from("courses")
          .select("*")
          .eq("instructor_id", (inst as Instructor).id)
          .order("start_date", { ascending: true });
        const courseList = (cs ?? []) as Course[];
        setCourses(courseList);

        if (courseList.length > 0) {
          const { data: cnt } = await supabase.rpc("course_counts_bulk", {
            p_course_ids: courseList.map((c) => c.id),
          });
          const map: Record<string, CountRow> = {};
          for (const r of (cnt ?? []) as CountRow[]) map[r.course_id] = r;
          setCounts(map);
        }
      }
      setFetching(false);
    })();
  }, [user, loading]);

  const publicUrl = instructor ? `${SITE_URL}/directory/${instructor.slug}` : "";

  const grouped = useMemo(() => {
    const upcoming: Course[] = [];
    const past: Course[] = [];
    const today = new Date().toISOString().slice(0, 10);
    for (const c of courses) {
      if (c.end_date >= today && c.status !== "cancelled") upcoming.push(c);
      else past.push(c);
    }
    return { upcoming, past };
  }, [courses]);

  const handleCopy = async () => {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!instructor) return;
    setError(null);

    if (!form.title.trim() || !form.location.trim() || !form.start_date || !form.end_date) {
      setError("Title, location, start date, and end date are required.");
      return;
    }
    if (form.end_date < form.start_date) {
      setError("End date cannot be before start date.");
      return;
    }
    setSaving(true);
    const { data, error: err } = await supabase
      .from("courses")
      .insert({
        instructor_id: instructor.id,
        type: form.type,
        title: form.title.trim(),
        location: form.location.trim(),
        start_date: form.start_date,
        end_date: form.end_date,
        description: form.description.trim() || null,
        max_students: form.type === "depth" ? 4 : 6,
      })
      .select()
      .single();

    if (err) {
      setError(err.message);
    } else {
      setCourses((prev) => [...prev, data as Course].sort((a, b) => a.start_date.localeCompare(b.start_date)));
      setForm({ ...EMPTY_FORM });
      setShowForm(false);
    }
    setSaving(false);
  };

  if (loading || !user) return null;

  if (!fetching && !instructor) {
    return (
      <main className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
        <div className="glass neon-border p-8">
          <h1 className="font-headline text-2xl font-bold text-on-surface mb-3">Not linked to an instructor</h1>
          <p className="font-body text-on-surface-variant mb-4">
            Your account isn&apos;t linked to a public instructor row yet.{" "}
            {isAdmin ? "As an admin you can add one at /admin/instructors and set your user_id." : "Ask an admin to link your account."}
          </p>
          <Link href="/dashboard" className="btn-outline text-sm">← Back to Dashboard</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <div className="mb-8">
        <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>Instructor</span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">My Courses</h1>
        <p className="font-body text-on-surface-variant mt-1">Create and manage the courses students can book with you.</p>
      </div>

      {/* Share link */}
      {instructor && (
        <section className="glass neon-border p-5 mb-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-label text-[10px] uppercase tracking-[0.15em] mb-1" style={{ color: "rgba(163,171,189,0.6)" }}>
                Your public booking page
              </p>
              <p className="font-body text-sm text-on-surface truncate">{publicUrl}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={handleCopy} className="btn-outline text-xs py-2 px-4">
                {copied ? "Copied ✓" : "Copy link"}
              </button>
              <Link href={`/directory/${instructor.slug}`} className="btn-primary text-xs py-2 px-4">
                View page
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Create button / form */}
      <section className="mb-8">
        {!showForm ? (
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm py-3 px-6">
            + New course
          </button>
        ) : (
          <form onSubmit={handleCreate} className="glass neon-border p-6">
            <h2 className="font-headline text-lg font-bold text-on-surface mb-5">New course</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Type *</label>
                <div className="flex gap-3">
                  {(["depth", "pool"] as CourseType[]).map((t) => (
                    <label key={t} className="flex-1 cursor-pointer">
                      <input type="radio" checked={form.type === t} onChange={() => setForm((f) => ({ ...f, type: t }))} className="sr-only peer" />
                      <div className="text-center py-3 px-4 font-label text-xs uppercase tracking-widest transition-all peer-checked:text-[#060e1b]"
                        style={{
                          border: `1px solid ${form.type === t ? "var(--fai-accent)" : "rgba(64,72,87,0.6)"}`,
                          background: form.type === t ? "var(--fai-accent)" : "transparent",
                          color: form.type === t ? "#060e1b" : "#a3abbd",
                        }}>
                        {t === "depth" ? "Depth · 4 students" : "Pool · 6 students"}
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Title *</label>
                <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="fai-input w-full" placeholder="e.g. AIDA 2 Depth Course" />
              </div>
              <div>
                <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Location *</label>
                <input type="text" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} className="fai-input w-full" placeholder="City / dive site" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Start *</label>
                  <input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} className="fai-input w-full" />
                </div>
                <div>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>End *</label>
                  <input type="date" value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} className="fai-input w-full" />
                </div>
              </div>
            </div>
            <div className="mt-5">
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="fai-input w-full resize-none" placeholder="What students will learn, prerequisites, meeting point…" />
            </div>

            {error && <p className="font-body text-sm mt-4" style={{ color: "#ff716c" }}>{error}</p>}

            <div className="flex items-center gap-3 mt-6">
              <button type="submit" disabled={saving} className="btn-primary text-sm py-3 px-6">
                {saving ? "Creating…" : "Create course"}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setError(null); }} className="btn-outline text-sm py-3 px-6">
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Upcoming */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-label text-xs uppercase tracking-[0.15em]" style={{ color: "rgba(163,171,189,0.6)" }}>
            Upcoming ({grouped.upcoming.length})
          </h2>
          {grouped.upcoming.length > 0 && (
            <div className="inline-flex" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
              {(["list", "calendar"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className="font-label text-xs uppercase tracking-wider px-3 py-1.5 transition-colors"
                  style={{
                    background: view === v ? "var(--fai-accent)" : "transparent",
                    color: view === v ? "#060e1b" : "var(--fai-accent)",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>
        {fetching ? (
          <p className="font-body text-on-surface-variant">Loading…</p>
        ) : grouped.upcoming.length === 0 ? (
          <p className="font-body text-on-surface-variant">No upcoming courses.</p>
        ) : view === "calendar" ? (
          <CourseCalendar
            courses={grouped.upcoming.map<CalendarCourse>((c) => ({
              id: c.id,
              title: c.title,
              start_date: c.start_date,
              end_date: c.end_date,
              status: c.status,
              confirmed: counts[c.id]?.confirmed ?? 0,
              waiting: counts[c.id]?.waiting ?? 0,
              max_students: c.max_students,
            }))}
            onCourseClick={(cc) => router.push(`/dashboard/courses/${cc.id}`)}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {grouped.upcoming.map((c) => (
              <CourseRow key={c.id} course={c} counts={counts[c.id]} />
            ))}
          </div>
        )}
      </section>

      {/* Past / cancelled */}
      {grouped.past.length > 0 && (
        <section>
          <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
            Past & cancelled ({grouped.past.length})
          </h2>
          <div className="flex flex-col gap-3">
            {grouped.past.map((c) => (
              <CourseRow key={c.id} course={c} counts={counts[c.id]} muted />
            ))}
          </div>
        </section>
      )}

      <Link href="/dashboard" className="mt-10 btn-outline text-sm inline-block">← Back to Dashboard</Link>
    </main>
  );
}

function CourseRow({ course, counts, muted }: { course: Course; counts?: CountRow; muted?: boolean }) {
  const confirmed = counts?.confirmed ?? 0;
  const waiting = counts?.waiting ?? 0;
  return (
    <Link
      href={`/dashboard/courses/${course.id}`}
      className="glass p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-opacity hover:opacity-90"
      style={{ opacity: muted ? 0.55 : 1, border: "1px solid rgba(64,72,87,0.4)" }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="font-headline font-bold text-on-surface">{course.title}</p>
          <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
            style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
            {course.type}
          </span>
          <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
            style={{ background: "transparent", color: statusColor(course.status), border: `1px solid ${statusColor(course.status)}55` }}>
            {course.status}
          </span>
        </div>
        <p className="font-body text-sm text-on-surface-variant mt-1">
          {course.location} · {course.start_date}{course.start_date !== course.end_date && ` → ${course.end_date}`}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-headline text-lg font-bold text-on-surface">
          {confirmed}/{course.max_students}
        </p>
        <p className="font-label text-[10px] uppercase tracking-widest" style={{ color: "rgba(163,171,189,0.6)" }}>
          confirmed · {waiting} waiting
        </p>
      </div>
    </Link>
  );
}
