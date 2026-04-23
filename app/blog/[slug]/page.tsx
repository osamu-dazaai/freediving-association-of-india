import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { getStaticPost, STATIC_POSTS } from "@/lib/staticPosts";
import { JsonLd } from "@/components/JsonLd";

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
}

async function resolvePost(slug: string): Promise<ResolvedPost | null> {
  const staticPost = getStaticPost(slug);
  if (staticPost) {
    return {
      title: staticPost.title,
      slug: staticPost.slug,
      metaDescription: staticPost.metaDescription,
      content: staticPost.content,
      publishedAt: staticPost.publishedAt,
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
  return {
    title: data.title,
    slug: data.slug,
    metaDescription: data.meta_description,
    content: data.content,
    publishedAt: data.created_at,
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

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await resolvePost(slug);
  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.publishedAt,
    publisher: {
      "@type": "Organization",
      name: "Freediving Association of India",
      url: "https://freedivingindia.org",
    },
    mainEntityOfPage: `https://freedivingindia.org/blog/${post.slug}`,
  };

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <JsonLd data={articleSchema} />

      <time
        className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4"
        dateTime={post.publishedAt}
      >
        {new Date(post.publishedAt).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </time>

      <h1 className="font-headline text-4xl md:text-6xl font-black tracking-tighter text-on-surface mb-4 glow">
        {post.title}
      </h1>

      {post.metaDescription && (
        <p
          className="font-body text-xl text-on-surface-variant mb-12 leading-relaxed"
          style={{ borderLeft: "2px solid rgba(0,240,255,0.4)", paddingLeft: "1rem" }}
        >
          {post.metaDescription}
        </p>
      )}

      <article className="font-body text-on-surface leading-relaxed prose prose-invert prose-headings:font-headline prose-headings:tracking-tight prose-a:text-cyan-400 prose-strong:text-on-surface prose-table:text-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </article>
    </main>
  );
}
