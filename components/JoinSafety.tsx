"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { rememberSafetyInvite, redeemSafetyInvite, type SafetyStatus } from "@/lib/safetyInvite";

type LinkState = "checking" | "valid" | "expired" | "invalid";

export default function JoinSafety() {
  const token = useSearchParams().get("invite") ?? "";
  const { user, loading } = useAuth();
  const [linkState, setLinkState] = useState<LinkState>(token && isSupabaseConfigured ? "checking" : "invalid");
  const [status, setStatus]       = useState<SafetyStatus | null>(null);
  const [error, setError]         = useState<string | null>(null);

  useEffect(() => {
    if (!token || !isSupabaseConfigured) return;
    supabase.rpc("safety_invite_status", { p_token: token }).then(({ data }) => {
      const state = (data as LinkState | null) ?? "invalid";
      setLinkState(state);
      // Remember it so it is redeemed after sign-up or sign-in elsewhere.
      if (state === "valid") rememberSafetyInvite(token);
    });
  }, [token]);

  useEffect(() => {
    if (loading || !user || linkState !== "valid") return;
    redeemSafetyInvite(token).then((r) => {
      if (r.error) setError(r.error);
      else if (r.status) setStatus(r.status);
    });
  }, [loading, user, linkState, token]);

  const heading = (
    <>
      <span className="block font-label text-xs uppercase tracking-[0.3em] mb-2" style={{ color: "#00F0FF" }}>
        FAI Safety
      </span>
      <h1 className="font-headline text-3xl font-bold text-on-surface mb-4">Join the FAI safeties</h1>
    </>
  );

  if (linkState === "checking" || loading) {
    return <div className="glass animate-pulse h-48" />;
  }

  if (linkState !== "valid") {
    return (
      <div className="glass neon-border p-8">
        {heading}
        <p className="font-body text-on-surface-variant">
          {linkState === "expired"
            ? "This invite link has expired. Ask the FAI admin for a new one."
            : "This invite link is not valid. Check you copied all of it, or ask the FAI admin for a new one."}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="glass neon-border p-8">
        {heading}
        <p className="font-body text-on-surface-variant mb-6 leading-relaxed">
          You have been invited to join the FAI safeties. Create an account, or sign in if you already have one,
          in this browser. An FAI admin then confirms you, after which you appear as a safety and can vote in
          safety elections.
        </p>
        <div className="flex gap-3 flex-wrap">
          <Link href="/signup" className="btn-primary text-sm py-3 px-6">Create an account</Link>
          <Link href="/login" className="btn-outline text-sm py-3 px-6">Sign in</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="glass neon-border p-8">
      {heading}
      {error ? (
        <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>
      ) : status === "approved" ? (
        <p className="font-body text-on-surface-variant">You are a confirmed FAI safety.</p>
      ) : status === "pending" ? (
        <p className="font-body text-on-surface-variant leading-relaxed">
          Thanks. Your request is with the FAI admin. Once they confirm you, you will appear as a safety and can
          vote in safety elections.
        </p>
      ) : (
        <div className="glass animate-pulse h-16" />
      )}
      <Link href="/dashboard" className="btn-outline text-sm py-3 px-6 inline-block mt-6">Go to your dashboard</Link>
    </div>
  );
}
