"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

export default function AdminWritePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Supabase is not configured.");
      return;
    }
    setSaving(true);
    setError(null);

    const { error } = await supabase.from("posts").insert({
      title,
      slug,
      meta_description: metaDesc,
      content,
      is_published: true,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
      setTimeout(() => router.push(`/blog/${slug}`), 1500);
    }
    setSaving(false);
  };

  if (loading || !user) return null;

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-10">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-2"
          style={{ color: "var(--fai-accent)" }}
        >
          Admin · CMS
        </span>
        <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface">
          Write a Post
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="fai-input"
            placeholder="Post title"
            required
          />
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
            Slug *
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="fai-input"
            placeholder="url-friendly-slug"
            required
          />
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
            Meta Description (SEO)
          </label>
          <input
            type="text"
            value={metaDesc}
            onChange={(e) => setMetaDesc(e.target.value)}
            className="fai-input"
            placeholder="Brief description for search engines"
            maxLength={160}
          />
          <p className="text-[10px] text-on-surface-variant mt-1">
            {metaDesc.length}/160
          </p>
        </div>

        <div>
          <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
            Content (Markdown) *
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="fai-input min-h-[400px] resize-y"
            placeholder="Write your post content here..."
            required
          />
        </div>

        {error && (
          <p className="text-sm font-body" style={{ color: "#ff716c" }}>
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm font-body" style={{ color: "var(--fai-accent)" }}>
            Post published! Redirecting…
          </p>
        )}

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? "Publishing…" : "Publish Post"}
        </button>
      </form>
    </main>
  );
}
