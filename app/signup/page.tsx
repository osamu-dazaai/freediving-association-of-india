"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://freedivingindia.org";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured) return;
    setGoogleLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${SITE_URL}/dashboard` },
    });
    setGoogleLoading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Authentication is not configured yet. Add Supabase env vars.");
      return;
    }
    if (!fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName.trim() } },
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-6 pt-20"
        style={{ position: "relative", zIndex: 10 }}
      >
        <div className="glass neon-border p-10 max-w-md w-full text-center">
          <span className="material-symbols-outlined text-5xl mb-4 block" style={{ color: "var(--fai-accent)" }}>
            check_circle
          </span>
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
            Check your email
          </h2>
          <p className="font-body text-on-surface-variant">
            We&apos;ve sent a confirmation link to{" "}
            <strong style={{ color: "var(--fai-accent)" }}>{email}</strong>. Click it to
            activate your account.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center px-6 pt-20"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-on-surface mb-2">
            Join FAI
          </h1>
          <p className="font-body text-on-surface-variant">
            Create your account to access the community
          </p>
        </div>

        <div className="glass neon-border p-8">
          {/* Google sign-in */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 mb-5 font-label text-sm uppercase tracking-widest transition-opacity hover:opacity-80 disabled:opacity-50"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#e0e8fb" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {googleLoading ? "Redirecting…" : "Continue with Google"}
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background: "rgba(64,72,87,0.4)" }} />
            <span className="font-label text-[10px] uppercase tracking-widest" style={{ color: "rgba(163,171,189,0.5)" }}>or</span>
            <div className="flex-1 h-px" style={{ background: "rgba(64,72,87,0.4)" }} />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="fai-input"
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="fai-input"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="fai-input"
                placeholder="Min. 6 characters"
                minLength={6}
                required
              />
            </div>

            {error && (
              <p className="text-sm font-body" style={{ color: "#ff716c" }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm font-body text-on-surface-variant">
            Already a member?{" "}
            <Link href="/login" className="font-bold" style={{ color: "var(--fai-accent)" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
