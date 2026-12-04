import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { STATIC_POSTS } from "@/lib/staticPosts";
import BlogFilterClient from "@/components/BlogFilterClient";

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

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Blog | Freediving Association of India",
  description: "Guides, articles, and stories from India's freediving community.",
};

const featuredGuides = [
  {
    href: "/safety",
    title: "Freediving Safety Protocols",
    description:
      "The eight core rules every freediver must know — buddy system, blackout rescue, equalization, and more.",
    tag: "Essential Guide",
  },
  {
    href: "/learn",
    title: "How to Start Freediving in India",
    description:
      "Eight steps from complete beginner to your first open-water dive. Courses, gear, locations, and FAQ.",
    tag: "Beginner Guide",
  },
  {
    href: "/locations",
    title: "Best Freediving Locations in India",
    description:
      "Havelock, Neil Island, Netrani, Lakshadweep, Pondicherry — seasonal calendar and full breakdown of each spot.",
    tag: "Destination Guide",
  },
  {
    href: "/disciplines",
    title: "Freediving Disciplines Explained",
    description:
      "All 8 AIDA disciplines — CWT, CNF, FIM, STA, DYN, DYNB, DNF — with Indian national records and technique notes.",
    tag: "Reference",
  },
];

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-5xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="mb-16">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-3"
          style={{ color: "var(--fai-accent)" }}
        >
          Community Knowledge
        </span>
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-on-surface">
          The Depth Log
        </h1>
      </div>

      {/* Featured guides — always shown */}
      <section className="mb-16">
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">
          Featured Guides
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {featuredGuides.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="glass neon-border p-7 block"
              style={{ transition: "border-color 0.2s" }}
            >
              <span
                className="font-label text-[10px] uppercase tracking-widest px-2 py-0.5 mb-3 inline-block"
                style={{
                  background: "rgba(var(--fai-accent-rgb),0.08)",
                  border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
                  borderRadius: 3,
                  color: "var(--fai-accent)",
                }}
              >
                {g.tag}
              </span>
              <h3 className="font-headline text-lg font-bold text-on-surface mb-2">
                {g.title}
              </h3>
              <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-2">
                {g.description}
              </p>
              <span
                className="mt-4 inline-flex items-center gap-1 font-label text-xs uppercase tracking-wider"
                style={{ color: "var(--fai-accent)" }}
              >
                Read guide
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Filterable articles — static + community posts */}
      <section>
        <h2 className="font-headline text-xl font-bold text-on-surface mb-6">
          Guides &amp; Articles
        </h2>
        <BlogFilterClient staticPosts={STATIC_POSTS} dbPosts={posts} />
      </section>
    </main>
  );
}
