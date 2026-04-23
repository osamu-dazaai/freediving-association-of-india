"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import NotificationBell from "@/components/NotificationBell";

export default function Navbar() {
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  const navLinks: [string, string][] = user
    ? [
        ["/dashboard", "Dashboard"],
        ["/community/feed", "Feed"],
        ["/events", "Events"],
        ["/learn", "Learn"],
        ["/locations", "Locations"],
        ["/courses", "Courses"],
        ["/blog", "Blog"],
        ["/directory", "Directory"],
      ]
    : [
        ["/learn", "Learn"],
        ["/locations", "Locations"],
        ["/courses", "Courses"],
        ["/events", "Events"],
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
          borderBottom: "1px solid rgba(0,240,255,0.10)",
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
              background: "#00F0FF",
              transform: menuOpen ? "rotate(45deg) translate(3px, 3px)" : "none",
            }}
          />
          <span
            className="block h-px w-6 transition-all"
            style={{ background: "#00F0FF", opacity: menuOpen ? 0 : 1 }}
          />
          <span
            className="block h-px w-6 transition-all origin-center"
            style={{
              background: "#00F0FF",
              transform: menuOpen ? "rotate(-45deg) translate(3px, -3px)" : "none",
            }}
          />
        </button>

        {/* Logo — left on desktop, center on mobile */}
        <Link
          href="/"
          className="text-2xl font-black tracking-tighter font-headline md:mr-0 absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"
          style={{ color: "var(--color-primary)" }}
        >
          FAI
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map(([href, label]) => (
            <Link
              key={label}
              href={href}
              className="font-label text-xs uppercase tracking-[0.2em] transition-colors"
              style={{ color: "rgba(224,232,251,0.70)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#00F0FF")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(224,232,251,0.70)")}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/marine-life"
            className="font-label text-xs uppercase tracking-[0.2em] transition-colors"
            style={{ color: "rgba(224,232,251,0.70)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#00F0FF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(224,232,251,0.70)")}
          >
            Marine Life
          </Link>
          <Link
            href="/tools"
            className="font-label text-xs uppercase tracking-[0.2em] transition-colors"
            style={{ color: "rgba(224,232,251,0.70)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#00F0FF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(224,232,251,0.70)")}
          >
            Tools
          </Link>
          <Link
            href="/glossary"
            className="font-label text-xs uppercase tracking-[0.2em] transition-colors"
            style={{ color: "rgba(224,232,251,0.70)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#00F0FF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(224,232,251,0.70)")}
          >
            Glossary
          </Link>
          {role === "admin" && (
            <Link
              href="/admin/cms"
              className="font-label text-xs uppercase tracking-[0.2em] transition-colors"
              style={{ color: "#00F0FF" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#00F0FF")}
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
                  <Link href="/#join" className="btn-primary text-sm py-3 px-6">
                    Dive In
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
          borderRight: "1px solid rgba(0,240,255,0.12)",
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
              className="font-label text-sm uppercase tracking-[0.2em] py-4 border-b transition-colors"
              style={{
                color: "rgba(224,232,251,0.70)",
                borderColor: "rgba(64,72,87,0.2)",
              }}
            >
              {label}
            </Link>
          ))}
          {/* Secondary mobile links */}
          <div className="mt-2 pt-2" style={{ borderTop: "1px solid rgba(0,240,255,0.08)" }}>
            {[
              ["/community/feed", "Activity Feed"],
              ["/community/buddies", "Find a Buddy"],
              ["/disciplines", "Disciplines"],
              ["/safety", "Safety"],
              ["/courses", "Courses"],
              ["/marine-life", "Marine Life"],
              ["/competitions", "Competitions"],
              ["/tools", "Tools"],
              ["/tools/breathing-tables", "Breathing Tables"],
              ["/tools/depth-calculator", "Depth Calculator"],
              ["/community/leaderboard", "Leaderboard"],
              ["/glossary", "Glossary"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="font-label text-xs uppercase tracking-[0.2em] py-3 border-b block transition-colors"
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
