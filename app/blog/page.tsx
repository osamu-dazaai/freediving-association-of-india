import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Post {
  id: string;
  title: string;
  slug: string;
  meta_description: string;
  created_at: string;
}

async function getPosts(): Promise<Post[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, slug, meta_description, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data ?? [];
}

export const metadata = {
  title: "Blog | Freediving Association of India",
  description: "News, guides, and stories from India's freediving community.",
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-16">
        <span
          className="block font-label text-xs uppercase tracking-[0.3em] mb-3"
          style={{ color: "#00F0FF" }}
        >
          Community Knowledge
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-black tracking-tighter text-on-surface">
          The Depth Log
        </h1>
      </div>

      {posts.length === 0 ? (
        <div className="glass neon-border p-12 text-center">
          <p className="font-body text-on-surface-variant text-lg">
            {isSupabaseConfigured
              ? "No posts published yet. Check back soon."
              : "Blog requires Supabase configuration. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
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
              {post.meta_description && (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
                  {post.meta_description}
                </p>
              )}
              <span
                className="mt-4 inline-flex items-center gap-1 font-label text-xs uppercase tracking-wider"
                style={{ color: "#00F0FF" }}
              >
                Read more
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
