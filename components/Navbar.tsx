"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, loading, role, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <nav
      className="fixed top-0 w-full z-50 flex justify-between items-center px-8 h-20"
      style={{
        background: "rgba(6,14,27,0.78)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(0,240,255,0.10)",
      }}
    >
      <Link
        href="/"
        className="text-2xl font-black tracking-tighter font-headline"
        style={{ color: "var(--color-primary)" }}
      >
        FAI
      </Link>

      <div className="hidden md:flex items-center gap-8">
        {(
          [
            ["/#about",   "About"],
            ["/#team",    "Team"],
            ["/#records", "Records"],
            ["/#events",  "Events"],
            ["/dive",        "Abyss"],
            ["/learn",       "Learn"],
            ["/safety",      "Safety"],
            ["/locations",   "Locations"],
            ["/disciplines", "Disciplines"],
            ["/schools",     "Schools"],
            ["/blog",        "Blog"],
            ["/directory",   "Directory"],
          ] as [string, string][]
        ).map(([href, label]) => (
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

      <div className="flex items-center gap-3">
        {!loading && (
          <>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="font-label text-xs uppercase tracking-widest transition-colors"
                  style={{ color: "#00F0FF" }}
                >
                  Dashboard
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
    </nav>
  );
}
