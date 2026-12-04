import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { getStaticPost, STATIC_POSTS, readingTime, extractHeadings } from "@/lib/staticPosts";
import { JsonLd } from "@/components/JsonLd";
import BlogShareButtons from "@/components/BlogShareButtons";

interface DbPost {
  id: string;
  title: string;
  slug: string;
  meta_description: string;
  content: string;
  created_at: string;
}

interface ResolvedPost {
  title: string;
  slug: string;
  metaDescription: string;
  content: string;
  publishedAt: string;
  author: string | null;
}

const ORG_NAME = "Freediving Association of India";

async function resolvePost(slug: string): Promise<ResolvedPost | null> {
  const staticPost = getStaticPost(slug);
  if (staticPost) {
    return {
      title: staticPost.title,
      slug: staticPost.slug,
      metaDescription: staticPost.metaDescription,
      content: staticPost.content,
      publishedAt: staticPost.publishedAt,
      author: staticPost.author ?? null,
    };
  }

  if (!isSupabaseConfigured) return null;
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single<DbPost>();
  if (!data) return null;
  const { data: byline } = await supabase.rpc("post_byline", { p_slug: slug });
  return {
    title: data.title,
    slug: data.slug,
    metaDescription: data.meta_description,
    content: data.content,
    publishedAt: data.created_at,
    author: typeof byline === "string" ? byline : null,
  };
}

export async function generateStaticParams() {
  return STATIC_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await resolvePost(slug);
  if (!post) return { title: "Post Not Found | FAI" };
  const BASE = "https://freedivingindia.org";
  return {
    title: `${post.title} | FAI Blog`,
    description: post.metaDescription,
    alternates: { canonical: `${BASE}/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.metaDescription,
      type: "article",
      publishedTime: post.publishedAt,
      url: `${BASE}/blog/${post.slug}`,
    },
  };
}

function slugifyHeading(text: string): string {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Custom heading renderers that inject id anchors for ToC navigation
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mdComponents: Record<string, any> = {
  h2: ({ children }: { children: React.ReactNode }) => (
    <h2 id={slugifyHeading(String(children))}>{children}</h2>
  ),
  h3: ({ children }: { children: React.ReactNode }) => (
    <h3 id={slugifyHeading(String(children))}>{children}</h3>
  ),
};

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await resolvePost(slug);
  if (!post) notFound();

  const mins = readingTime(post.content);
  const headings = extractHeadings(post.content);
  const showToc = headings.length >= 3;

  const staticPost = STATIC_POSTS.find((p) => p.slug === slug);
  const related = STATIC_POSTS
    .filter((p) => p.slug !== slug && staticPost && p.category === staticPost.category)
    .slice(0, 3)
    .concat(
      STATIC_POSTS.filter((p) => p.slug !== slug && !(staticPost && p.category === staticPost.category))
    )
    .slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    author: post.author
      ? { "@type": "Person", name: post.author }
      : { "@type": "Organization", name: ORG_NAME },
    license: "https://creativecommons.org/licenses/by/4.0/",
    publisher: {
      "@type": "Organization",
      name: "Freediving Association of India",
      url: "https://freedivingindia.org",
    },
    mainEntityOfPage: `https://freedivingindia.org/blog/${post.slug}`,
  };

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6"
      style={{ position: "relative", zIndex: 10, maxWidth: showToc ? 1100 : 768, margin: "0 auto" }}
    >
      <JsonLd data={articleSchema} />

      <div className={showToc ? "grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-12 items-start" : ""}>
        {/* Main content */}
        <div>
          {/* Header */}
          <div className="mb-10">
            <div className="flex items-center gap-4 mb-4">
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
                {mins} min read
              </span>
            </div>

            <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-on-surface mb-4 glow">
              {post.title}
            </h1>

            {post.metaDescription && (
              <p
                className="font-body text-xl text-on-surface-variant leading-relaxed"
                style={{ borderLeft: "2px solid rgba(var(--fai-accent-rgb),0.4)", paddingLeft: "1rem" }}
              >
                {post.metaDescription}
              </p>
            )}
          </div>

          {/* Article content */}
          <article className="font-body text-on-surface leading-relaxed prose prose-invert prose-headings:font-headline prose-headings:tracking-tight prose-a:text-cyan-400 prose-strong:text-on-surface prose-table:text-sm max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>{post.content}</ReactMarkdown>
          </article>

          {/* Byline and licence */}
          <p className="mt-12 font-body text-sm text-on-surface-variant">
            Written by {post.author ?? ORG_NAME}. Text licensed under{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank" className="underline">
              CC BY 4.0
            </a>
            {" "}— you may share and adapt it with credit.
          </p>

          {/* Share buttons */}
          <div
            className="mt-14 pt-8"
            style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
          >
            <BlogShareButtons title={post.title} slug={post.slug} />
          </div>

          {/* Related articles */}
          {related.length > 0 && (
            <div className="mt-14">
              <h2 className="font-headline text-xl font-bold text-on-surface mb-6">Related Articles</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="glass neon-border p-5 block card-hover"
                  >
                    <span
                      className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5 mb-2 inline-block"
                      style={{
                        background: "rgba(var(--fai-accent-rgb),0.06)",
                        color: "var(--fai-accent)",
                        border: "1px solid rgba(var(--fai-accent-rgb),0.15)",
                        borderRadius: 3,
                      }}
                    >
                      {r.category}
                    </span>
                    <h3 className="font-headline text-sm font-bold text-on-surface mb-2 line-clamp-2">
                      {r.title}
                    </h3>
                    <span
                      className="inline-flex items-center gap-1 font-label text-[10px] uppercase tracking-wider"
                      style={{ color: "var(--fai-accent)" }}
                    >
                      Read
                      <span className="material-symbols-outlined text-xs">arrow_forward</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Table of Contents */}
        {showToc && (
          <aside className="hidden lg:block">
            <div
              className="sticky"
              style={{ top: "7rem" }}
            >
              <div className="glass p-5" style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}>
                <p className="font-label text-[10px] uppercase tracking-widest mb-4" style={{ color: "var(--fai-accent)" }}>
                  Contents
                </p>
                <nav>
                  <ul className="space-y-2">
                    {headings.map((h) => (
                      <li key={h.id} style={{ paddingLeft: h.level === 3 ? "0.75rem" : 0 }}>
                        <a
                          href={`#${h.id}`}
                          className="font-body text-xs text-on-surface-variant hover:text-on-surface transition-colors leading-snug block"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
