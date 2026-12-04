"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import NotificationBell from "@/components/NotificationBell";

export default function Navbar() {
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // A section stays marked on its own sub-pages too (/blog/<slug> → Blog).
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const current = (href: string) => (isActive(href) ? "page" : undefined);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const navLinks: [string, string][] = user
    ? [
        ["/dashboard", "Dashboard"],
        ["/community/feed", "Feed"],
        ["/dive", "Abyss"],
        ["/events", "Events"],
        ["/records", "Records"],
        ["/tools/visibility", "Visibility"],
        ["/safety", "Safety"],
        ["/blog", "Blog"],
        ["/directory", "Directory"],
      ]
    : [
        ["/dive", "Abyss"],
        ["/events", "Events"],
        ["/records", "Records"],
        ["/tools/visibility", "Visibility"],
        ["/safety", "Safety"],
        ["/blog", "Blog"],
        ["/directory", "Directory"],
      ];

  return (
    <>
      <nav
        className="fixed top-0 w-full flex justify-between items-center px-8 h-20"
        style={{
          zIndex: 62,
          background: "rgba(6,14,27,0.78)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.10)",
        }}
      >
        {/* Mobile: hamburger on the left */}
        <button
          className="md:hidden flex flex-col justify-center gap-1.5 w-8 h-8"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span
            className="block h-px w-6 transition-all origin-center"
            style={{
              background: "var(--fai-accent)",
              transform: menuOpen ? "rotate(45deg) translate(3px, 3px)" : "none",
            }}
          />
          <span
            className="block h-px w-6 transition-all"
            style={{ background: "var(--fai-accent)", opacity: menuOpen ? 0 : 1 }}
          />
          <span
            className="block h-px w-6 transition-all origin-center"
            style={{
              background: "var(--fai-accent)",
              transform: menuOpen ? "rotate(-45deg) translate(3px, -3px)" : "none",
            }}
          />
        </button>

        {/* Logo — left on desktop, center on mobile.
            The mark is navy-on-white, so it needs a light plate to read on the
            dark bar; the asset itself stays transparent. */}
        <Link
          href="/"
          aria-label="Freediving Association of India — home"
          className="flex items-center gap-2.5 md:mr-0 absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"
        >
          <span
            className="rounded-full bg-white flex items-center justify-center shrink-0"
            style={{ width: 34, height: 34, padding: 2 }}
          >
            <Image src="/logo.png" alt="" width={30} height={30} priority />
          </span>
          <span
            className="text-2xl font-bold tracking-tight font-headline"
            style={{ color: "var(--color-primary)" }}
          >
            FAI
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(([href, label]) => (
            <Link
              key={label}
              href={href}
              aria-current={current(href)}
              className="nav-link nav-link-desktop font-label text-xs uppercase tracking-[0.12em]"
            >
              {label}
            </Link>
          ))}
          {role === "admin" && (
            <Link
              href="/admin/cms"
              aria-current={current("/admin/cms")}
              className="nav-link nav-link-desktop font-label text-xs uppercase tracking-[0.12em]"
            >
              CMS
            </Link>
          )}
        </div>

        {/* Desktop auth */}
        <div className="hidden md:flex items-center gap-3">
          {!loading && (
            <>
              {user ? (
                <>
                  <NotificationBell userId={user.id} />
                  <Link href="/profile" className="font-label text-xs uppercase tracking-widest transition-colors"
                    style={{ color: "rgba(163,171,189,0.7)" }}>
                    Profile
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="font-label text-xs uppercase tracking-widest transition-colors"
                    style={{ color: "rgba(163,171,189,0.7)" }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="font-label text-xs uppercase tracking-widest transition-colors"
                    style={{ color: "rgba(224,232,251,0.70)" }}
                  >
                    Login
                  </Link>
                  <Link href="/signup" className="btn-primary text-sm py-3 px-6">
                    Sign Up
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {/* Mobile right spacer to balance hamburger */}
        <div className="md:hidden w-8" />
      </nav>

      {/* Mobile sidebar overlay */}
      {menuOpen && (
        <div
          className="md:hidden fixed inset-0"
          style={{ background: "rgba(0,0,0,0.5)", zIndex: 60 }}
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <div
        className="md:hidden fixed top-0 left-0 h-full flex flex-col pt-20 pb-8"
        style={{
          zIndex: 61,
          width: "72vw",
          maxWidth: 300,
          background: "rgba(4,10,20,0.98)",
          backdropFilter: "blur(24px)",
          borderRight: "1px solid rgba(var(--fai-accent-rgb),0.12)",
          transform: menuOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <div className="flex flex-col flex-1 px-6 gap-1">
          {navLinks.map(([href, label]) => (
            <Link
              key={label}
              href={href}
              onClick={() => setMenuOpen(false)}
              aria-current={current(href)}
              className="nav-link nav-link-mobile font-label text-sm uppercase tracking-[0.12em] py-4 border-b"
              style={{ borderColor: "rgba(64,72,87,0.2)" }}
            >
              {label}
            </Link>
          ))}
          {/* Secondary mobile links */}
          <div className="mt-2 pt-2" style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
            {[
              ["/community/feed", "Activity Feed"],
              ["/community/buddies", "Find a Buddy"],
              ["/community/leaderboard", "Leaderboard"],
              ["/safety", "Safety"],
              ["/tools", "Tools"],
              ["/gear", "Gear Guide"],
              ["/training", "Training"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="font-label text-xs uppercase tracking-[0.12em] py-3 border-b block transition-colors"
                style={{
                  color: "rgba(163,171,189,0.6)",
                  borderColor: "rgba(64,72,87,0.15)",
                }}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {!loading && (
          <div className="px-6 flex flex-col gap-3">
            {user ? (
              <>
                <button
                  onClick={() => { handleSignOut(); setMenuOpen(false); }}
                  className="font-label text-xs uppercase tracking-widest text-left"
                  style={{ color: "rgba(163,171,189,0.7)" }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-outline text-sm py-3 text-center"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary text-sm py-3 text-center"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
