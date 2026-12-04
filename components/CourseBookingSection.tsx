"use client";

import { useEffect, useMemo, useState, FormEvent } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import CourseCalendar, { CalendarCourse } from "@/components/CourseCalendar";

type CourseType = "depth" | "pool";
type CourseStatus = "open" | "full" | "cancelled" | "completed";

interface Course {
  id: string;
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

interface Success {
  kind: "confirmed" | "waitlist";
  cancelToken: string;
  position?: number;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function fmtDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fmtRange(start: string, end: string): string {
  return start === end ? fmtDate(start) : `${fmtDate(start)} → ${fmtDate(end)}`;
}

export default function CourseBookingSection({
  instructorId,
  instructorName,
}: {
  instructorId: string;
  instructorName: string;
}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [counts, setCounts] = useState<Record<string, CountRow>>({});
  const [fetching, setFetching] = useState(isSupabaseConfigured);
  const [openFor, setOpenFor] = useState<Course | null>(null);
  const [mode, setMode] = useState<"register" | "waitlist">("register");
  const [form, setForm] = useState({ name: "", whatsapp: "", email: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Success | null>(null);
  const [view, setView] = useState<"list" | "calendar">("list");

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    (async () => {
      const { data: cs } = await supabase
        .from("courses")
        .select("*")
        .eq("instructor_id", instructorId)
        .gte("end_date", todayISO())
        .neq("status", "cancelled")
        .order("start_date", { ascending: true });

      const list = (cs ?? []) as Course[];
      setCourses(list);

      if (list.length > 0) {
        const { data: cnt } = await supabase.rpc("course_counts_bulk", {
          p_course_ids: list.map((c) => c.id),
        });
        const map: Record<string, CountRow> = {};
        for (const r of (cnt ?? []) as CountRow[]) map[r.course_id] = r;
        setCounts(map);
      }
      setFetching(false);
    })();
  }, [instructorId]);

  const openBooking = (c: Course, m: "register" | "waitlist") => {
    setOpenFor(c);
    setMode(m);
    setForm({ name: "", whatsapp: "", email: "" });
    setError(null);
    setSuccess(null);
  };

  const closeBooking = () => {
    setOpenFor(null);
    setError(null);
    setSuccess(null);
  };

  const refreshCounts = async (courseId: string) => {
    const { data: cnt } = await supabase.rpc("course_counts", { p_course_id: courseId });
    if (cnt && typeof cnt === "object") {
      setCounts((prev) => ({
        ...prev,
        [courseId]: { course_id: courseId, confirmed: (cnt as { confirmed: number }).confirmed, waiting: (cnt as { waiting: number }).waiting },
      }));
    }
    // course status may have flipped open ↔ full — refetch course row
    const { data: c } = await supabase.from("courses").select("*").eq("id", courseId).maybeSingle();
    if (c) {
      setCourses((prev) => prev.map((p) => (p.id === courseId ? (c as Course) : p)));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!openFor) return;
    setError(null);

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^\+?[\s\-()0-9]{8,20}$/.test(form.whatsapp)) {
      setError("Please enter a valid WhatsApp number with country code (e.g. +91 98765 43210).");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    const rpc = mode === "register" ? "register_for_course" : "join_course_waitlist";
    const { data, error: err } = await supabase.rpc(rpc, {
      p_course_id: openFor.id,
      p_student_name: form.name.trim(),
      p_whatsapp_number: form.whatsapp.trim(),
      p_email: form.email.trim(),
    });

    if (err) {
      setError(friendlyError(err.message, mode));
      setSubmitting(false);
      return;
    }

    const payload = data as { cancel_token: string; position?: number };
    setSuccess({
      kind: mode === "register" ? "confirmed" : "waitlist",
      cancelToken: payload.cancel_token,
      position: payload.position,
    });
    setSubmitting(false);
    await refreshCounts(openFor.id);
  };

  const upcoming = useMemo(() => courses, [courses]);

  return (
    <section className="mt-10">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-1">Upcoming courses</h2>
          <p className="font-body text-sm text-on-surface-variant">
            Book directly with {instructorName}. No login required.
          </p>
        </div>
        {upcoming.length > 0 && (
          <div className="inline-flex" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)" }}>
            {(["list", "calendar"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className="font-label text-xs uppercase tracking-wider px-4 py-2 transition-colors"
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
        <p className="font-body text-sm text-on-surface-variant">Loading…</p>
      ) : upcoming.length === 0 ? (
        <div className="glass p-6" style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
          <p className="font-body text-sm text-on-surface-variant">
            No upcoming courses right now. Check back soon.
          </p>
        </div>
      ) : view === "calendar" ? (
        <CourseCalendar
          courses={upcoming.map<CalendarCourse>((c) => ({
            id: c.id,
            title: c.title,
            start_date: c.start_date,
            end_date: c.end_date,
            status: c.status,
            confirmed: counts[c.id]?.confirmed ?? 0,
            waiting: counts[c.id]?.waiting ?? 0,
            max_students: c.max_students,
          }))}
          onCourseClick={(cc) => {
            const c = upcoming.find((x) => x.id === cc.id);
            if (!c) return;
            const confirmed = counts[c.id]?.confirmed ?? 0;
            const waiting = counts[c.id]?.waiting ?? 0;
            const spotsLeft = c.max_students - confirmed;
            const isFull = c.status === "full" || spotsLeft <= 0;
            const waitlistFull = waiting >= 3;
            if (!isFull) openBooking(c, "register");
            else if (!waitlistFull) openBooking(c, "waitlist");
          }}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {upcoming.map((c) => {
            const cnt = counts[c.id];
            const confirmed = cnt?.confirmed ?? 0;
            const waiting = cnt?.waiting ?? 0;
            const spotsLeft = c.max_students - confirmed;
            const isFull = c.status === "full" || spotsLeft <= 0;
            const waitlistFull = waiting >= 3;

            return (
              <div key={c.id} className="glass p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-headline font-bold text-on-surface">{c.title}</p>
                    <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
                      style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
                      {c.type}
                    </span>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant mt-1">
                    {c.location} · {fmtRange(c.start_date, c.end_date)}
                  </p>
                  {c.description && (
                    <p className="font-body text-xs mt-2" style={{ color: "rgba(163,171,189,0.7)" }}>
                      {c.description}
                    </p>
                  )}
                  <p className="font-label text-[10px] uppercase tracking-widest mt-2"
                    style={{ color: isFull ? "#ffb84d" : "rgba(163,171,189,0.6)" }}>
                    {isFull
                      ? `Full · ${waiting}/3 on waitlist`
                      : `${spotsLeft} of ${c.max_students} spot${spotsLeft === 1 ? "" : "s"} left`}
                  </p>
                </div>
                <div className="shrink-0">
                  {!isFull ? (
                    <button onClick={() => openBooking(c, "register")} className="btn-primary text-xs py-2.5 px-5">
                      Register
                    </button>
                  ) : waitlistFull ? (
                    <button disabled className="font-label text-xs uppercase tracking-wider py-2.5 px-5"
                      style={{ border: "1px solid rgba(64,72,87,0.4)", color: "rgba(163,171,189,0.4)", background: "transparent", cursor: "not-allowed" }}>
                      Waitlist full
                    </button>
                  ) : (
                    <button onClick={() => openBooking(c, "waitlist")} className="font-label text-xs uppercase tracking-wider py-2.5 px-5"
                      style={{ border: "1px solid #ffb84d", color: "#ffb84d", background: "transparent" }}>
                      Join waitlist
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking modal */}
      {openFor && (
        <div
          onClick={closeBooking}
          className="fixed inset-0 flex items-center justify-center px-4 py-8 overflow-y-auto"
          style={{ background: "rgba(6,14,27,0.85)", backdropFilter: "blur(6px)", zIndex: 100 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass neon-border p-7 w-full max-w-md"
          >
            <p className="font-label text-xs uppercase tracking-[0.15em] mb-1" style={{ color: mode === "register" ? "var(--fai-accent)" : "#ffb84d" }}>
              {mode === "register" ? "Register" : "Join waitlist"}
            </p>
            <h3 className="font-headline text-xl font-bold text-on-surface mb-1">{openFor.title}</h3>
            <p className="font-body text-sm text-on-surface-variant mb-6">
              {openFor.location} · {fmtRange(openFor.start_date, openFor.end_date)}
            </p>

            {success ? (
              <div>
                <p className="font-body text-sm mb-4" style={{ color: success.kind === "confirmed" ? "var(--fai-accent)" : "#ffb84d" }}>
                  {success.kind === "confirmed"
                    ? "You're registered ✓ — the instructor will reach out on WhatsApp with course details."
                    : `You're on the waitlist at position ${success.position} — the instructor will contact you if a spot opens.`}
                </p>
                <div className="glass p-3 mb-5" style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
                  <p className="font-label text-[10px] uppercase tracking-widest mb-1" style={{ color: "rgba(163,171,189,0.6)" }}>
                    Cancel link — save this
                  </p>
                  <a href={`/cancel?token=${success.cancelToken}`}
                    className="font-body text-xs break-all" style={{ color: "var(--fai-accent)" }}>
                    {typeof window !== "undefined" ? `${window.location.origin}/cancel?token=${success.cancelToken}` : `/cancel?token=${success.cancelToken}`}
                  </a>
                </div>
                <button onClick={closeBooking} className="btn-outline text-sm w-full">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                    Full name
                  </label>
                  <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="fai-input w-full" required />
                </div>
                <div>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                    WhatsApp number (with country code)
                  </label>
                  <input type="tel" value={form.whatsapp} onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} className="fai-input w-full" placeholder="+91 98765 43210" required />
                </div>
                <div>
                  <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>
                    Email
                  </label>
                  <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="fai-input w-full" required />
                </div>

                {error && <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>}

                <div className="flex gap-3 mt-2">
                  <button type="submit" disabled={submitting} className="btn-primary text-sm py-3 px-6 flex-1">
                    {submitting ? "Submitting…" : mode === "register" ? "Confirm registration" : "Join waitlist"}
                  </button>
                  <button type="button" onClick={closeBooking} className="btn-outline text-sm py-3 px-6">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function friendlyError(msg: string, mode: "register" | "waitlist"): string {
  if (msg.includes("invalid_whatsapp")) return "That WhatsApp number doesn't look right. Include country code (e.g. +91…).";
  if (msg.includes("invalid_email")) return "That email address doesn't look right.";
  if (msg.includes("invalid_name")) return "Please enter your full name.";
  if (msg.includes("course_not_found")) return "This course is no longer available.";
  if (msg.includes("course_closed")) return "This course is cancelled or completed.";
  if (msg.includes("already_registered")) return "You're already registered for this course.";
  if (msg.includes("already_waitlisted")) return "You're already on the waitlist for this course.";
  if (msg.includes("course_full") && mode === "register") return "This course just filled up. Try joining the waitlist.";
  if (msg.includes("course_has_spots")) return "This course still has open spots — please register directly.";
  if (msg.includes("waitlist_full")) return "The waitlist is full (3 people waiting).";
  return msg;
}
