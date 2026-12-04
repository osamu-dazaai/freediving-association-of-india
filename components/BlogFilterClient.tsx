"use client";

import { useState } from "react";
import Link from "next/link";
import { type StaticPost, type PostCategory, readingTime } from "@/lib/staticPosts";

type Tab = "All" | PostCategory;

const TABS: Tab[] = ["All", "Technique", "Destinations", "Gear", "Training", "Certification"];

interface DbPost {
  id: string;
  title: string;
  slug: string;
  meta_description: string;
  created_at: string;
}

interface Props {
  staticPosts: StaticPost[];
  dbPosts: DbPost[];
}

export default function BlogFilterClient({ staticPosts, dbPosts }: Props) {
  const [tab, setTab] = useState<Tab>("All");

  const filtered = tab === "All"
    ? staticPosts
    : staticPosts.filter((p) => p.category === tab);

  return (
    <>
      {/* Category filter tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="font-label text-xs uppercase tracking-widest px-4 py-2 transition-all"
            style={{
              background: tab === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.06)",
              color: tab === t ? "#060e1b" : "#a3abbd",
              border: `1px solid ${tab === t ? "var(--fai-accent)" : "rgba(var(--fai-accent-rgb),0.15)"}`,
              borderRadius: 4,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Filtered static posts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {filtered.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="glass neon-border p-8 block card-hover"
          >
            <div className="flex items-center justify-between mb-2">
              <time
                className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                dateTime={post.publishedAt}
              >
                {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span
                className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.07)",
                  color: "var(--fai-accent)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.18)",
                  borderRadius: 3,
                }}
              >
                {readingTime(post.content)} min read
              </span>
            </div>
            <h2 className="font-headline text-xl font-bold text-on-surface mt-1 mb-3">
              {post.title}
            </h2>
            <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
              {post.metaDescription}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span
                className="inline-flex items-center gap-1 font-label text-xs uppercase tracking-wider"
                style={{ color: "var(--fai-accent)" }}
              >
                Read article
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </span>
              <span
                className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5"
                style={{
                  background: "rgba(163,171,189,0.06)",
                  color: "#a3abbd",
                  border: "1px solid rgba(163,171,189,0.12)",
                  borderRadius: 3,
                }}
              >
                {post.category}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass p-10 text-center" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
          <p className="font-body text-on-surface-variant">No articles in this category yet.</p>
        </div>
      )}

      {/* Community posts from Supabase */}
      {tab === "All" && dbPosts.length > 0 && (
        <div>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-6">From the Community</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dbPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="glass neon-border p-8 block card-hover"
              >
                <time
                  className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
                  dateTime={post.created_at}
                >
                  {new Date(post.created_at).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
                <h2 className="font-headline text-xl font-bold text-on-surface mt-2 mb-3">
                  {post.title}
                </h2>
                {post.meta_description ? (
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
                    {post.meta_description}
                  </p>
                ) : (
                  <p className="font-body text-xs text-on-surface-variant italic">No description available.</p>
                )}
                <span
                  className="mt-4 inline-flex items-center gap-1 font-label text-xs uppercase tracking-wider"
                  style={{ color: "var(--fai-accent)" }}
                >
                  Read more
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
