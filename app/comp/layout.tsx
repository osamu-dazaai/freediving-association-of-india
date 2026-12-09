import type { Metadata } from "next";

// Competition pages are reached only by their link: never indexed, never in
// the sitemap, never linked from the site. next.config.ts also sends
// X-Robots-Tag and Referrer-Policy: no-referrer for /comp, so a slug does not
// leak to other sites through the Referer header.
export const metadata: Metadata = {
  title: "Competition",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function CompLayout({ children }: { children: React.ReactNode }) {
  return children;
}
