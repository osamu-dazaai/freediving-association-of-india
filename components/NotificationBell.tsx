"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Notification {
  id: string;
  type: string;
  payload: {
    actor_name?: string;
    discipline?: string;
    value?: string;
    title?: string;
  };
  read: boolean;
  created_at: string;
}

function notifText(n: Notification): string {
  const { actor_name, discipline, value, title } = n.payload;
  if (n.type === "new_pb") return `${actor_name ?? "Someone"} hit a new ${discipline} PB — ${value}`;
  if (n.type === "celebration") return `${actor_name ?? "Someone"} celebrated your ${discipline} PB 🎂`;
  if (n.type === "buddy_request") return `${actor_name ?? "Someone"} sent you a buddy request`;
  if (n.type === "buddy_accepted") return `${actor_name ?? "Someone"} accepted your buddy request`;
  if (n.type === "election_open") return `You can vote in "${title ?? "an election"}"`;
  return "New notification";
}

function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NotificationBell({ userId }: { userId: string }) {
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from("notifications")
      .select("id, type, payload, read, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(15)
      .then(({ data }) => setNotifs((data ?? []) as Notification[]));
  }, [userId]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!isSupabaseConfigured || unread === 0) return;
    const ids = notifs.filter((n) => !n.read).map((n) => n.id);
    await supabase.from("notifications").update({ read: true }).in("id", ids);
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleOpen = () => {
    setOpen((o) => !o);
    if (!open) markAllRead();
  };

  return (
    <div ref={ref} className="relative">
      <button onClick={handleOpen} className="relative flex items-center justify-center w-8 h-8" aria-label="Notifications">
        <span className="material-symbols-outlined text-xl" style={{ color: unread > 0 ? "var(--fai-accent)" : "rgba(163,171,189,0.6)" }}>
          notifications
        </span>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 flex items-center justify-center font-label text-[9px] font-bold rounded-full px-1"
            style={{ background: "#ff716c", color: "#fff" }}>
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-10 w-80 rounded-lg shadow-2xl overflow-hidden"
          style={{ background: "rgba(6,14,27,0.98)", border: "1px solid rgba(var(--fai-accent-rgb),0.15)", zIndex: 100 }}>
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
            <span className="font-label text-xs uppercase tracking-widest text-on-surface">Notifications</span>
            {unread === 0 && notifs.length > 0 && (
              <span className="font-body text-[10px]" style={{ color: "rgba(163,171,189,0.4)" }}>all caught up</span>
            )}
          </div>

          {notifs.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <span className="material-symbols-outlined text-2xl block mb-2" style={{ color: "rgba(163,171,189,0.3)" }}>
                notifications_off
              </span>
              <p className="font-body text-xs text-on-surface-variant">No notifications yet</p>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {notifs.map((n) => {
                const target = n.type === "new_pb" ? "/community/feed" : n.type === "election_open" ? "/assembly" : null;
                const clickable = target !== null;
                return (
                  <div
                    key={n.id}
                    className="px-4 py-3 flex items-start gap-3 transition-colors"
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      background: n.read ? "transparent" : "rgba(var(--fai-accent-rgb),0.03)",
                      cursor: clickable ? "pointer" : "default",
                    }}
                    onClick={() => {
                      if (!target) return;
                      setOpen(false);
                      router.push(target);
                    }}
                  >
                    {!n.read && (
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "var(--fai-accent)" }} />
                    )}
                    <div style={{ paddingLeft: n.read ? "0.875rem" : undefined }}>
                      <p className="font-body text-xs text-on-surface leading-relaxed">{notifText(n)}</p>
                      <p className="font-label text-[9px] mt-0.5" style={{ color: "rgba(163,171,189,0.4)" }}>
                        {timeAgo(n.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
