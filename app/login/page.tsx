"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Authentication is not configured yet. Add Supabase env vars.");
      return;
    }
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
    } else {
      router.push("/dashboard");
    }
    setLoading(false);
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center px-6 pt-20"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="font-headline text-4xl font-black tracking-tighter text-on-surface mb-2">
            Welcome Back
          </h1>
          <p className="font-body text-on-surface-variant">
            Sign in to your FAI account
          </p>
        </div>

        <div className="glass neon-border p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <p className="text-sm font-body" style={{ color: "#ff716c" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn-primary w-full text-center justify-center"
              disabled={loading}
            >
              {loading ? "Signing In…" : "Sign In"}
            </button>
          </form>

          <p className="text-center mt-6 text-sm font-body text-on-surface-variant">
            New here?{" "}
            <Link href="/signup" className="font-bold" style={{ color: "#00F0FF" }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
