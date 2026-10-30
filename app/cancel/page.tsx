"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; courseTitle?: string; entryType: "registration" | "waitlist" }
  | { status: "error"; message: string };

function friendlyError(code: string | undefined, fallback: string): string {
  switch (code) {
    case "invalid_token":
      return "This cancel link is invalid or has already been used.";
    case "already_cancelled":
      return "This spot was already cancelled.";
    default:
      return fallback || "Something went wrong. Please try again.";
  }
}

export default function CancelPageWrapper() {
  return (
    <Suspense fallback={null}>
      <CancelPage />
    </Suspense>
  );
}

function CancelPage() {
  const params = useSearchParams();
  const token = params.get("token");
  const [state, setState] = useState<State>({ status: "idle" });

  useEffect(() => {
    if (!token) {
      setState({ status: "error", message: "No cancel token provided. Please use the link from your registration confirmation." });
      return;
    }
    if (!isSupabaseConfigured) {
      setState({ status: "error", message: "Booking system is not configured." });
      return;
    }
    setState({ status: "loading" });
    supabase
      .rpc("cancel_by_token", { p_token: token })
      .then(({ data, error }) => {
        if (error) {
          setState({
            status: "error",
            message: friendlyError((error as { message?: string }).message, error.message),
          });
          return;
        }
        const row = Array.isArray(data) ? data[0] : data;
        setState({
          status: "success",
          courseTitle: row?.course_title,
          entryType: row?.entry_type === "waitlist" ? "waitlist" : "registration",
        });
      });
  }, [token]);

  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="max-w-xl mx-auto">
        <Link
          href="/directory"
          className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-wider mb-10 transition-opacity hover:opacity-70"
          style={{ color: "#00F0FF" }}
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Directory
        </Link>

        <div className="glass neon-border p-8">
          <span
            className="block font-label text-xs uppercase tracking-[0.3em] mb-2"
            style={{ color: "#00F0FF" }}
          >
            Cancel Booking
          </span>

          {state.status === "loading" && (
            <>
              <h1 className="font-headline text-2xl font-black tracking-tighter text-on-surface mb-3">
                Cancelling…
              </h1>
              <p className="font-body text-sm" style={{ color: "rgba(163,171,189,0.8)" }}>
                One moment while we release your spot.
              </p>
            </>
          )}

          {state.status === "success" && (
            <>
              <h1 className="font-headline text-2xl font-black tracking-tighter text-on-surface mb-3">
                {state.entryType === "waitlist" ? "Removed from waitlist" : "Spot released"}
              </h1>
              <p className="font-body text-sm mb-4" style={{ color: "rgba(163,171,189,0.85)" }}>
                {state.courseTitle
                  ? `Your ${state.entryType === "waitlist" ? "waitlist entry" : "registration"} for ${state.courseTitle} has been cancelled.`
                  : `Your ${state.entryType === "waitlist" ? "waitlist entry" : "registration"} has been cancelled.`}
                {" "}Thanks for letting us know.
              </p>
              <Link href="/directory" className="btn-primary text-sm inline-block">
                Back to directory
              </Link>
            </>
          )}

          {state.status === "error" && (
            <>
              <h1 className="font-headline text-2xl font-black tracking-tighter text-on-surface mb-3">
                Couldn&apos;t cancel
              </h1>
              <p className="font-body text-sm mb-4" style={{ color: "#ff716c" }}>
                {state.message}
              </p>
              <Link href="/directory" className="btn-outline text-sm inline-block">
                Back to directory
              </Link>
            </>
          )}

          {state.status === "idle" && (
            <p className="font-body text-sm" style={{ color: "rgba(163,171,189,0.6)" }}>
              Preparing…
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
