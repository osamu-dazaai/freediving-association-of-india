"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);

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
          <span className="material-symbols-outlined text-5xl mb-4 block" style={{ color: "#00F0FF" }}>
            check_circle
          </span>
          <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
            Check your email
          </h2>
          <p className="font-body text-on-surface-variant">
            We&apos;ve sent a confirmation link to{" "}
            <strong style={{ color: "#00F0FF" }}>{email}</strong>. Click it to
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
          <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface mb-2">
            Join FAI
          </h1>
          <p className="font-body text-on-surface-variant">
            Create your account to access the community
          </p>
        </div>

        <div className="glass neon-border p-8">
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
            <Link href="/login" className="font-bold" style={{ color: "#00F0FF" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
