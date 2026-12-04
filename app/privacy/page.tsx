import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Freediving Association of India",
  description: "How the Freediving Association of India collects, uses, and protects your personal data.",
  alternates: { canonical: "https://www.freedivingassociation.org/privacy" },
};

const LAST_UPDATED = "25 April 2026";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pt-28 pb-24 px-6 max-w-3xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <span className="block font-label text-xs uppercase tracking-[0.15em] mb-3" style={{ color: "var(--fai-accent)" }}>
        Legal
      </span>
      <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight text-on-surface mb-2">
        Privacy Policy
      </h1>
      <p className="font-body text-xs text-on-surface-variant mb-12">Last updated: {LAST_UPDATED}</p>

      <div className="space-y-10 font-body text-sm text-on-surface-variant leading-relaxed">

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">1. Who We Are</h2>
          <p>
            The Freediving Association of India (FAI) is a non-profit organisation promoting the sport of
            freediving in India. This policy explains how we handle personal data collected through our
            website at <span style={{ color: "var(--fai-accent)" }}>freedivingassociation.org</span> and related
            subdomains (the &quot;Site&quot;).
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">2. Data We Collect</h2>
          <p className="mb-3">We collect the following categories of data when you use the Site:</p>
          <ul className="space-y-2 list-none">
            {[
              ["Account data", "Name, email address, and password hash when you create an account."],
              ["Profile data", "City/location, bio, certifications, Instagram handle, and profile photo that you choose to provide."],
              ["Dive logs", "Personal best records and dive log entries you submit voluntarily."],
              ["Community data", "Posts, comments, buddy requests, poll votes, and other content you create on the Site."],
              ["Usage data", "Pages visited, browser type, and IP address, collected automatically via server logs."],
            ].map(([title, desc]) => (
              <li key={title as string} className="pl-4 border-l-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span className="text-on-surface font-semibold">{title}: </span>{desc}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">3. How We Use Your Data</h2>
          <ul className="space-y-2 list-none">
            {[
              "To create and manage your account.",
              "To display your public profile to other logged-in members (only if you enable public visibility).",
              "To power the buddy finder, leaderboard, and community features.",
              "To send transactional emails (e.g. password reset). We do not send marketing emails without your consent.",
              "To improve the Site based on aggregated, anonymised usage analytics.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">4. Data Storage & Security</h2>
          <p>
            Your data is stored securely via <strong className="text-on-surface">Supabase</strong>, hosted on
            infrastructure in the European Union. Supabase applies industry-standard encryption in transit (TLS)
            and at rest. Passwords are never stored in plain text. FAI staff access to raw data is restricted to
            administrators for operational purposes only.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">5. Data Sharing</h2>
          <p>
            We do <strong className="text-on-surface">not</strong> sell, rent, or share your personal data with
            third parties for marketing purposes. Data is shared only:
          </p>
          <ul className="mt-3 space-y-2 list-none">
            {[
              "With Supabase as our data processor (governed by their Data Processing Agreement).",
              "When required by Indian law or a valid legal process.",
              "In aggregate, anonymised form for reporting on the growth of freediving in India.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">6. Your Rights</h2>
          <p className="mb-3">You have the right to:</p>
          <ul className="space-y-2 list-none">
            {[
              "Access a copy of the personal data we hold about you.",
              "Correct inaccurate data via your Profile page.",
              "Request deletion of your account and associated data.",
              "Withdraw consent for optional data uses at any time.",
            ].map((item) => (
              <li key={item} className="pl-4 border-l-2 flex gap-2" style={{ borderColor: "rgba(var(--fai-accent-rgb),0.2)" }}>
                <span style={{ color: "var(--fai-accent)" }}>›</span> {item}
              </li>
            ))}
          </ul>
          <p className="mt-4">
            To exercise any of these rights, email us at{" "}
            <a href="mailto:info@freedivingassociation.org" style={{ color: "var(--fai-accent)" }}>
              info@freedivingassociation.org
            </a>.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">7. Cookies</h2>
          <p>
            The Site uses strictly necessary session cookies to keep you logged in. We do not use tracking,
            advertising, or analytics cookies.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">8. Children</h2>
          <p>
            The Site is not directed at children under 16. If you believe a child has provided us with personal
            data, please contact us and we will delete it promptly.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">9. Changes to This Policy</h2>
          <p>
            We may update this policy periodically. Material changes will be communicated via a notice on the
            Site. Continued use after the effective date constitutes acceptance of the revised policy.
          </p>
        </section>

        <section>
          <h2 className="font-headline text-xl font-bold text-on-surface mb-3">10. Contact</h2>
          <p>
            For privacy-related queries, contact the FAI at{" "}
            <a href="mailto:info@freedivingassociation.org" style={{ color: "var(--fai-accent)" }}>
              info@freedivingassociation.org
            </a>.
          </p>
        </section>

      </div>

      <div className="mt-16 pt-8" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}>
        <Link href="/code-of-conduct" className="font-label text-xs uppercase tracking-wider" style={{ color: "var(--fai-accent)" }}>
          ← Code of Conduct
        </Link>
      </div>
    </main>
  );
}
