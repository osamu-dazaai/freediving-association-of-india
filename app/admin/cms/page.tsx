"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Post {
  id: string;
  title: string;
  slug: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export default function CMSDashboard() {
  const { user, loading, role } = useAuth();
  const router = useRouter();
  const [posts, setPosts]       = useState<Post[]>([]);
  const [fetching, setFetching] = useState(true);
  const [deleteMsg, setDeleteMsg] = useState<string | null>(null);

  const canAccess = role === "admin" || role === "president" || role === "content_leader";

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (!loading && role && !canAccess) { router.push("/dashboard"); return; }
  }, [user, loading, role, router, canAccess]);

  useEffect(() => {
    if (!user || !canAccess || !isSupabaseConfigured) { setFetching(false); return; }
    supabase
      .from("posts")
      .select("id, title, slug, is_published, created_at, updated_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => { setPosts(data ?? []); setFetching(false); });
  }, [user, role]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) { setDeleteMsg(error.message); return; }
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading || !user || !canAccess) return null;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="block font-label text-xs uppercase tracking-[0.3em] mb-2" style={{ color: "#00F0FF" }}>
            Admin · Content
          </span>
          <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface">
            CMS Dashboard
          </h1>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/ai-import" className="font-label text-sm py-3 px-5 uppercase tracking-wider transition-all" style={{ background: "rgba(0,240,255,0.08)", color: "#00F0FF", border: "1px solid rgba(0,240,255,0.3)" }}>
            AI Import
          </Link>
          <Link href="/admin/cms/write/new" className="btn-primary text-sm py-3 px-6">
            + New Post
          </Link>
        </div>
      </div>

      {deleteMsg && (
        <p className="mb-6 text-sm font-body" style={{ color: "#ff716c" }}>{deleteMsg}</p>
      )}

      {fetching ? (
        <p className="font-body text-on-surface-variant">Loading posts…</p>
      ) : posts.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant">No posts yet. Create your first one.</p>
        </div>
      ) : (
        <div className="glass neon-border overflow-hidden">
          {/* Header */}
          <div
            className="grid px-6 py-3 text-left"
            style={{
              gridTemplateColumns: "1fr 7rem 9rem 9rem 7rem",
              borderBottom: "1px solid rgba(0,240,255,0.1)",
            }}
          >
            {["Title", "Status", "Created", "Updated", "Actions"].map((h) => (
              <span key={h} className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                {h}
              </span>
            ))}
          </div>

          {posts.map((post) => (
            <div
              key={post.id}
              className="rec-row grid px-6 py-4 items-center"
              style={{ gridTemplateColumns: "1fr 7rem 9rem 9rem 7rem" }}
            >
              <div>
                <p className="font-body text-sm text-on-surface font-medium truncate max-w-xs">
                  {post.title}
                </p>
                <p className="font-body text-xs text-on-surface-variant mt-0.5">/{post.slug}</p>
              </div>

              <span
                className="font-label text-[10px] uppercase tracking-wider px-2 py-1 inline-block w-fit"
                style={{
                  background: post.is_published ? "rgba(0,240,255,0.1)" : "rgba(57,71,95,0.5)",
                  color:      post.is_published ? "#00F0FF" : "#a3abbd",
                  border:     `1px solid ${post.is_published ? "rgba(0,240,255,0.3)" : "rgba(163,171,189,0.2)"}`,
                }}
              >
                {post.is_published ? "Published" : "Draft"}
              </span>

              <span className="font-body text-xs text-on-surface-variant">
                {new Date(post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>

              <span className="font-body text-xs text-on-surface-variant">
                {new Date(post.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>

              <div className="flex gap-2">
                <Link
                  href={`/admin/cms/write/${post.id}`}
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                  style={{ color: "#00F0FF", border: "1px solid rgba(0,240,255,0.3)" }}
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(post.id, post.title)}
                  className="font-label text-[10px] uppercase tracking-wider px-2 py-1 transition-all"
                  style={{ color: "#ff716c", border: "1px solid rgba(255,113,108,0.3)" }}
                >
                  Del
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
