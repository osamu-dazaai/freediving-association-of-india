import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

interface Post {
  id: string;
  title: string;
  slug: string;
  meta_description: string;
  content: string;
  created_at: string;
}

async function getPost(slug: string): Promise<Post | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  return data ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post Not Found | FAI" };
  return {
    title: `${post.title} | FAI Blog`,
    description: post.meta_description,
    openGraph: {
      title: post.title,
      description: post.meta_description,
      type: "article",
      publishedTime: post.created_at,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6 max-w-3xl mx-auto"
      style={{ position: "relative", zIndex: 10 }}
    >
      <time
        className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4"
        dateTime={post.created_at}
      >
        {new Date(post.created_at).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </time>

      <h1 className="font-headline text-4xl md:text-6xl font-black tracking-tighter text-on-surface mb-4 glow">
        {post.title}
      </h1>

      {post.meta_description && (
        <p
          className="font-body text-xl text-on-surface-variant mb-12 leading-relaxed"
          style={{ borderLeft: "2px solid rgba(0,240,255,0.4)", paddingLeft: "1rem" }}
        >
          {post.meta_description}
        </p>
      )}

      <article className="font-body text-on-surface leading-relaxed prose prose-invert prose-headings:font-headline prose-headings:tracking-tight prose-a:text-cyan-400 prose-strong:text-on-surface prose-table:text-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </article>
    </main>
  );
}
