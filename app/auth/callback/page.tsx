"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { takeReturn } from "@/lib/returnTo";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured) {
      router.replace("/login");
      return;
    }

    // Read once: both paths below may fire, and takeReturn() clears it.
    const dest = takeReturn();

    // Supabase client auto-detects the hash fragment on mount and fires SIGNED_IN
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        router.replace(dest);
      }
    });

    // Fallback: if already signed in (e.g. page refresh), go straight to dashboard
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace(dest);
    });

    // Safety timeout — if nothing fires after 6s, something went wrong
    const timeout = setTimeout(() => router.replace("/login?error=auth_timeout"), 6000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, [router]);

  return (
    <main
      className="min-h-screen flex items-center justify-center"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="text-center">
        <div
          className="w-8 h-8 rounded-full animate-pulse mx-auto mb-4"
          style={{ background: "var(--fai-accent)" }}
        />
        <p className="font-label text-xs uppercase tracking-[0.15em]" style={{ color: "var(--fai-accent)" }}>
          Signing you in…
        </p>
      </div>
    </main>
  );
}
