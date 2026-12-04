"use client";

import { useEffect, useState, use, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type CourseType = "depth" | "pool";
type CourseStatus = "open" | "full" | "cancelled" | "completed";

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

interface Registration {
  id: string;
  student_name: string;
  whatsapp_number: string;
  email: string;
  status: "confirmed" | "cancelled";
  created_at: string;
}

interface WaitlistEntry {
  id: string;
  student_name: string;
  whatsapp_number: string;
  email: string;
  position: number;
  created_at: string;
}

function waLink(number: string): string {
  const digits = number.replace(/[^0-9]/g, "");
  return `https://wa.me/${digits}`;
}

function statusColor(s: CourseStatus): string {
  return s === "open" ? "var(--fai-accent)"
    : s === "full" ? "#ffb84d"
    : s === "cancelled" ? "#ff716c"
    : "#a3abbd";
}

export default function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, loading, role } = useAuth();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [fetching, setFetching] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Course>>({});
  const [cancelling, setCancelling] = useState(false);

  const isAdmin = role === "admin" || role === "president";

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const refresh = async () => {
    if (!isSupabaseConfigured) return;
    const { data: c } = await supabase.from("courses").select("*").eq("id", id).maybeSingle();
    if (!c) {
      setFetching(false);
      return;
    }
    setCourse(c as Course);
    setForm(c as Course);

    const [{ data: rs }, { data: ws }] = await Promise.all([
      supabase.from("course_registrations").select("*").eq("course_id", id).eq("status", "confirmed").order("created_at"),
      supabase.from("course_waitlist").select("*").eq("course_id", id).order("position"),
    ]);
    setRegs((rs ?? []) as Registration[]);
    setWaitlist((ws ?? []) as WaitlistEntry[]);
    setFetching(false);
  };

  useEffect(() => {
    if (loading || !user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- every setState in it runs after an await
    refresh();

  }, [user, loading, id]);

  const confirmed = regs.length;

  const handleCancelRegistration = async (regId: string) => {
    if (!confirm("Cancel this student's registration? The spot will reopen.")) return;
    setBusyId(regId);
    setError(null);
    const { error: err } = await supabase.rpc("instructor_cancel_registration", { p_registration_id: regId });
    if (err) setError(err.message);
    else await refresh();
    setBusyId(null);
  };

  const handlePromote = async (waitlistId: string) => {
    if (!confirm("Move this student from the waitlist to a confirmed spot?")) return;
    setBusyId(waitlistId);
    setError(null);
    const { error: err } = await supabase.rpc("instructor_promote_waitlist", { p_waitlist_id: waitlistId });
    if (err) setError(err.message);
    else await refresh();
    setBusyId(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!course) return;
    setError(null);

    if (course.type !== form.type && (regs.length > 0 || waitlist.length > 0)) {
      setError("Cannot change course type while there are registrations or a waitlist. Cancel and recreate.");
      return;
    }
    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be before start date.");
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from("courses").update({
      title: form.title,
      location: form.location,
      description: form.description ?? null,
      start_date: form.start_date,
      end_date: form.end_date,
      type: form.type,
    }).eq("id", course.id);

    if (err) setError(err.message);
    else {
      setEditing(false);
      await refresh();
    }
    setSaving(false);
  };

  const handleCancelCourse = async () => {
    if (!course) return;
    if (!confirm(`Cancel "${course.title}"? This does not delete existing registrations but the course won't accept new bookings.`)) return;
    setCancelling(true);
    setError(null);
    const { error: err } = await supabase.from("courses").update({ status: "cancelled" }).eq("id", course.id);
    if (err) setError(err.message);
    else await refresh();
    setCancelling(false);
  };

  if (loading || !user) return null;

  if (!fetching && !course) {
    return (
      <main className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
        <div className="glass neon-border p-8">
          <h1 className="font-headline text-2xl font-bold text-on-surface mb-3">Course not found</h1>
          <p className="font-body text-on-surface-variant mb-4">
            This course may have been deleted or you may not have access.
          </p>
          <Link href="/dashboard/courses" className="btn-outline text-sm">← Back to Courses</Link>
        </div>
      </main>
    );
  }

  if (!course) return null;

  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-4xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <Link href="/dashboard/courses" className="font-label text-xs uppercase tracking-widest mb-4 inline-block" style={{ color: "rgba(163,171,189,0.6)" }}>
        ← My Courses
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 flex-wrap mb-2">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-on-surface">{course.title}</h1>
          <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
            style={{ background: "rgba(var(--fai-accent-rgb),0.1)", color: "var(--fai-accent)", border: "1px solid rgba(var(--fai-accent-rgb),0.2)" }}>
            {course.type}
          </span>
          <span className="font-label text-[10px] uppercase tracking-wider px-2 py-0.5"
            style={{ background: "transparent", color: statusColor(course.status), border: `1px solid ${statusColor(course.status)}55` }}>
            {course.status}
          </span>
        </div>
        <p className="font-body text-on-surface-variant">
          {course.location} · {course.start_date}{course.start_date !== course.end_date && ` → ${course.end_date}`} ·{" "}
          <span className="text-on-surface">{confirmed}/{course.max_students}</span> confirmed
          {waitlist.length > 0 && <> · {waitlist.length} waiting</>}
        </p>
        {course.description && <p className="font-body text-sm text-on-surface-variant mt-2">{course.description}</p>}
      </div>

      {error && <p className="font-body text-sm mb-4" style={{ color: "#ff716c" }}>{error}</p>}

      {/* Edit / Cancel course actions */}
      {course.status !== "cancelled" && (
        <div className="flex gap-3 mb-8 flex-wrap">
          <button onClick={() => setEditing((v) => !v)} className="btn-outline text-xs py-2 px-4">
            {editing ? "Close edit" : "Edit details"}
          </button>
          <button onClick={handleCancelCourse} disabled={cancelling} className="font-label text-xs uppercase tracking-wider px-4 py-2"
            style={{ border: "1px solid rgba(255,113,108,0.4)", color: "#ff716c", background: "transparent" }}>
            {cancelling ? "Cancelling…" : "Cancel course"}
          </button>
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <form onSubmit={handleSaveEdit} className="glass neon-border p-6 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Title</label>
              <input type="text" value={form.title ?? ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="fai-input w-full" />
            </div>
            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Location</label>
              <input type="text" value={form.location ?? ""} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} className="fai-input w-full" />
            </div>
            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Start</label>
              <input type="date" value={form.start_date ?? ""} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} className="fai-input w-full" />
            </div>
            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>End</label>
              <input type="date" value={form.end_date ?? ""} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} className="fai-input w-full" />
            </div>
            <div>
              <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Type</label>
              <select value={form.type ?? "depth"} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as CourseType }))} className="fai-input w-full"
                disabled={regs.length > 0 || waitlist.length > 0}>
                <option value="depth">Depth (4)</option>
                <option value="pool">Pool (6)</option>
              </select>
              {(regs.length > 0 || waitlist.length > 0) && (
                <p className="font-body text-xs mt-1" style={{ color: "rgba(163,171,189,0.5)" }}>
                  Locked while registrations exist.
                </p>
              )}
            </div>
          </div>
          <div className="mt-5">
            <label className="block font-label text-xs uppercase tracking-[0.12em] mb-1.5" style={{ color: "rgba(163,171,189,0.6)" }}>Description</label>
            <textarea rows={3} value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="fai-input w-full resize-none" />
          </div>
          <div className="flex gap-3 mt-6">
            <button type="submit" disabled={saving} className="btn-primary text-sm py-3 px-6">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      )}

      {/* Roster */}
      <section className="mb-10">
        <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
          Roster ({confirmed}/{course.max_students})
        </h2>
        {fetching ? (
          <p className="font-body text-on-surface-variant">Loading…</p>
        ) : regs.length === 0 ? (
          <p className="font-body text-on-surface-variant">No confirmed registrations yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {regs.map((r) => (
              <div key={r.id} className="glass p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
                <div className="flex-1 min-w-0">
                  <p className="font-headline font-bold text-on-surface">{r.student_name}</p>
                  <p className="font-body text-sm text-on-surface-variant">
                    <a href={waLink(r.whatsapp_number)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--fai-accent)" }}>
                      {r.whatsapp_number}
                    </a>
                    {" · "}
                    <a href={`mailto:${r.email}`} style={{ color: "#a3abbd" }}>{r.email}</a>
                  </p>
                </div>
                {course.status !== "cancelled" && (
                  <button onClick={() => handleCancelRegistration(r.id)} disabled={busyId === r.id}
                    className="font-label text-xs uppercase tracking-wider px-4 py-2 shrink-0"
                    style={{ border: "1px solid rgba(255,113,108,0.4)", color: "#ff716c", background: "transparent" }}>
                    {busyId === r.id ? "…" : "Cancel spot"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Waitlist */}
      <section>
        <h2 className="font-label text-xs uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(163,171,189,0.6)" }}>
          Waitlist ({waitlist.length}/3)
        </h2>
        {waitlist.length === 0 ? (
          <p className="font-body text-on-surface-variant">No one on the waitlist.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {waitlist.map((w) => (
              <div key={w.id} className="glass p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
                <span className="font-headline text-xl font-bold" style={{ color: "#ffb84d", minWidth: "2rem" }}>
                  #{w.position}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-headline font-bold text-on-surface">{w.student_name}</p>
                  <p className="font-body text-sm text-on-surface-variant">
                    <a href={waLink(w.whatsapp_number)} target="_blank" rel="noopener noreferrer" style={{ color: "var(--fai-accent)" }}>
                      {w.whatsapp_number}
                    </a>
                    {" · "}
                    <a href={`mailto:${w.email}`} style={{ color: "#a3abbd" }}>{w.email}</a>
                  </p>
                </div>
                {course.status !== "cancelled" && confirmed < course.max_students && (
                  <button onClick={() => handlePromote(w.id)} disabled={busyId === w.id}
                    className="btn-primary text-xs py-2 px-4 shrink-0">
                    {busyId === w.id ? "…" : "Promote to spot"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {!isAdmin && null}
    </main>
  );
}
