"use client";

import { useMemo, useState } from "react";

export interface CalendarCourse {
  id: string;
  title: string;
  start_date: string;
  end_date: string;
  status: "open" | "full" | "cancelled" | "completed";
  confirmed?: number;
  waiting?: number;
  max_students?: number;
}

interface Props {
  courses: CalendarCourse[];
  onCourseClick?: (course: CalendarCourse) => void;
  initialMonth?: Date;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthLabel(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function courseColor(c: CalendarCourse): { fill: string; border: string; text: string } {
  if (c.status === "cancelled") return { fill: "rgba(255,113,108,0.08)", border: "rgba(255,113,108,0.4)", text: "#ff716c" };
  if (c.status === "completed") return { fill: "rgba(163,171,189,0.08)", border: "rgba(163,171,189,0.35)", text: "#a3abbd" };
  const isFull = c.status === "full" || (c.max_students != null && (c.confirmed ?? 0) >= c.max_students);
  if (isFull) return { fill: "rgba(255,184,77,0.12)", border: "rgba(255,184,77,0.5)", text: "#ffb84d" };
  return { fill: "rgba(var(--fai-accent-rgb),0.12)", border: "rgba(var(--fai-accent-rgb),0.5)", text: "var(--fai-accent)" };
}

export default function CourseCalendar({ courses, onCourseClick, initialMonth }: Props) {
  const [month, setMonth] = useState<Date>(() => startOfMonth(initialMonth ?? new Date()));

  const cells = useMemo(() => {
    const first = startOfMonth(month);
    const firstDow = (first.getDay() + 6) % 7; // Mon=0
    const gridStart = new Date(first);
    gridStart.setDate(first.getDate() - firstDow);
    const days: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      days.push(d);
    }
    return days;
  }, [month]);

  const coursesByDate = useMemo(() => {
    const map = new Map<string, CalendarCourse[]>();
    for (const c of courses) {
      const start = new Date(c.start_date + "T00:00:00");
      const end = new Date(c.end_date + "T00:00:00");
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const key = isoDate(d);
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(c);
      }
    }
    return map;
  }, [courses]);

  const todayIso = isoDate(new Date());
  const monthIdx = month.getMonth();

  return (
    <div className="glass p-4" style={{ border: "1px solid rgba(64,72,87,0.4)" }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          className="font-label text-xs uppercase tracking-wider px-3 py-1.5 transition-opacity hover:opacity-70"
          style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)", color: "var(--fai-accent)", background: "transparent" }}
        >
          ← Prev
        </button>
        <h3 className="font-headline text-lg font-bold text-on-surface">{monthLabel(month)}</h3>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          className="font-label text-xs uppercase tracking-wider px-3 py-1.5 transition-opacity hover:opacity-70"
          style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.3)", color: "var(--fai-accent)", background: "transparent" }}
        >
          Next →
        </button>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="font-label text-[10px] uppercase tracking-widest text-center py-1"
            style={{ color: "rgba(163,171,189,0.5)" }}>
            {w}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-px">
        {cells.map((d) => {
          const iso = isoDate(d);
          const inMonth = d.getMonth() === monthIdx;
          const isToday = iso === todayIso;
          const dayCourses = coursesByDate.get(iso) ?? [];

          return (
            <div
              key={iso}
              className="min-h-[90px] p-1 flex flex-col gap-1"
              style={{
                background: inMonth ? "rgba(6,14,27,0.4)" : "rgba(6,14,27,0.15)",
                border: `1px solid ${isToday ? "rgba(var(--fai-accent-rgb),0.5)" : "rgba(64,72,87,0.25)"}`,
                opacity: inMonth ? 1 : 0.4,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-[10px]" style={{ color: isToday ? "var(--fai-accent)" : "rgba(163,171,189,0.7)" }}>
                  {d.getDate()}
                </span>
              </div>
              {dayCourses.slice(0, 3).map((c) => {
                const col = courseColor(c);
                const isStart = c.start_date === iso;
                const isEnd = c.end_date === iso;
                const isWeekStart = d.getDay() === 1; // Monday
                const showLabel = isStart || isWeekStart;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onCourseClick?.(c)}
                    className="text-left font-label text-[10px] leading-tight px-1.5 py-0.5 truncate transition-opacity hover:opacity-80"
                    style={{
                      background: col.fill,
                      borderLeftWidth: isStart ? 2 : 0,
                      borderRightWidth: isEnd ? 2 : 0,
                      borderTopWidth: 1,
                      borderBottomWidth: 1,
                      borderStyle: "solid",
                      borderColor: col.border,
                      color: col.text,
                      cursor: onCourseClick ? "pointer" : "default",
                      minHeight: "16px",
                    }}
                    title={c.title}
                  >
                    {showLabel ? c.title : " "}
                  </button>
                );
              })}
              {dayCourses.length > 3 && (
                <span className="font-label text-[9px]" style={{ color: "rgba(163,171,189,0.5)" }}>
                  +{dayCourses.length - 3} more
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 pt-3" style={{ borderTop: "1px solid rgba(64,72,87,0.3)" }}>
        <LegendDot color="var(--fai-accent)" label="Open" />
        <LegendDot color="#ffb84d" label="Full / waitlist" />
        <LegendDot color="#ff716c" label="Cancelled" />
        <LegendDot color="#a3abbd" label="Completed" />
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="inline-block w-2.5 h-2.5" style={{ background: color, borderRadius: 2 }} />
      <span className="font-label text-[10px] uppercase tracking-wider" style={{ color: "rgba(163,171,189,0.7)" }}>
        {label}
      </span>
    </div>
  );
}
