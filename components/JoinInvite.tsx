"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import {
  AGENCIES, JUDGE_LEVELS, needsDetails, rememberInvite, redeemInvite,
  type InstructorDetails, type InviteDetails, type InviteKind, type InviteStatus, type JudgeDetails,
} from "@/lib/invites";

type LinkState = "checking" | "valid" | "expired" | "invalid";

const COPY: Record<InviteKind, { label: string; heading: string; intro: string; pending: string; approved: string }> = {
  safety: {
    label: "FAI Safety",
    heading: "Join the FAI safeties",
    intro: "You have been invited to join the FAI safeties. Create an account, or sign in if you already have one, in this browser. An FAI admin then confirms you. Confirmed safeties are listed in the safety directory with their name and location, and can vote in safety elections.",
    pending: "Thanks. Your request is with the FAI admin. Once they confirm you, you will be listed in the safety directory and can vote in safety elections.",
    approved: "You are a confirmed FAI safety.",
  },
  instructor: {
    label: "FAI Instructor",
    heading: "Join as an FAI instructor",
    intro: "You have been invited to join FAI as an instructor. Tell us a little about your teaching, then create an account or sign in, in this browser. An FAI admin confirms you and sets up your listing in the instructor directory, where you can then publish your courses.",
    pending: "Thanks. Your application is with the FAI admin. Once they confirm you, your directory listing goes live and you can publish courses from your dashboard.",
    approved: "You are a confirmed FAI instructor. Publish courses from your dashboard.",
  },
  judge: {
    label: "FAI Judge",
    heading: "Join the FAI judges",
    intro: "You have been invited to join the FAI judges. Tell us your judging level and where you are based, then create an account or sign in, in this browser. An FAI admin confirms you and lists you in the judges directory.",
    pending: "Thanks. Your application is with the FAI admin. Once they confirm you, you will be listed in the judges directory.",
    approved: "You are a confirmed FAI judge, listed in the judges directory.",
  },
};

const WHATSAPP_RE = /^\+?[0-9 ()-]{7,20}$/;

export default function JoinInvite({ kind }: { kind: InviteKind }) {
  const token = useSearchParams().get("invite") ?? "";
  const { user, loading } = useAuth();
  const copy = COPY[kind];

  const [linkState, setLinkState] = useState<LinkState>(token && isSupabaseConfigured ? "checking" : "invalid");
  const [status, setStatus]       = useState<InviteStatus | null>(null);
  const [error, setError]         = useState<string | null>(null);
  const [submitting, setSubmit]   = useState(false);
  const [details, setDetails]     = useState<InstructorDetails>({ agency: "Molchanovs", location: "", whatsapp: "" });
  const [judge, setJudge]         = useState<JudgeDetails>({ level: JUDGE_LEVELS[0], location: "" });
  const [detailsDone, setDone]    = useState(false);

  useEffect(() => {
    if (!token || !isSupabaseConfigured) return;
    supabase.rpc("invite_status", { p_token: token, p_kind: kind }).then(({ data }) => {
      const state = (data as LinkState | null) ?? "invalid";
      setLinkState(state);
      // Kinds without details are remembered straight away.
      if (state === "valid" && !needsDetails(kind)) rememberInvite({ token, kind });
    });
  }, [token, kind]);

  // Kinds without details are redeemed as soon as someone is signed in.
  useEffect(() => {
    if (needsDetails(kind) || loading || !user || linkState !== "valid") return;
    redeemInvite(token, kind).then((r) => {
      if (r.error) setError(r.error);
      else if (r.status) setStatus(r.status);
    });
  }, [kind, loading, user, linkState, token]);

  const submitDetails = async () => {
    let clean: InviteDetails;
    if (kind === "judge") {
      clean = { ...judge, location: judge.location.trim() };
      if (!clean.location) { setError("Add where you are based."); return; }
    } else {
      const inst = { ...details, location: details.location.trim(), whatsapp: details.whatsapp.trim() };
      if (!inst.location) { setError("Add where you teach."); return; }
      if (!WHATSAPP_RE.test(inst.whatsapp)) { setError("Add a WhatsApp number, e.g. +91 98765 43210."); return; }
      clean = inst;
    }
    setError(null);
    if (!user) {
      // Redeemed after sign-up / sign-in by AuthContext.
      rememberInvite({ token, kind, details: clean });
      setDone(true);
      return;
    }
    setSubmit(true);
    const r = await redeemInvite(token, kind, clean);
    setSubmit(false);
    if (r.error) setError(r.error);
    else if (r.status) setStatus(r.status);
  };

  const heading = (
    <>
      <span className="block font-label text-xs uppercase tracking-[0.15em] mb-2" style={{ color: "var(--fai-accent)" }}>
        {copy.label}
      </span>
      <h1 className="font-headline text-3xl font-bold text-on-surface mb-4">{copy.heading}</h1>
    </>
  );

  if (linkState === "checking" || loading) return <div className="glass animate-pulse h-48" />;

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

  if (status) {
    return (
      <div className="glass neon-border p-8">
        {heading}
        <p className="font-body text-on-surface-variant leading-relaxed">{status === "approved" ? copy.approved : copy.pending}</p>
        <Link href="/dashboard" className="btn-outline text-sm py-3 px-6 inline-block mt-6">Go to your dashboard</Link>
      </div>
    );
  }

  const signInButtons = (
    <div className="flex gap-3 flex-wrap">
      <Link href="/signup" className="btn-primary text-sm py-3 px-6">Create an account</Link>
      <Link href="/login" className="btn-outline text-sm py-3 px-6">Sign in</Link>
    </div>
  );

  return (
    <div className="glass neon-border p-8">
      {heading}
      <p className="font-body text-on-surface-variant mb-6 leading-relaxed">{copy.intro}</p>

      {kind === "instructor" && !detailsDone && (
        <div className="flex flex-col gap-4 mb-6">
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Agency you teach for</label>
            <select value={details.agency} onChange={(e) => setDetails({ ...details, agency: e.target.value as InstructorDetails["agency"] })} className="fai-input text-sm">
              {AGENCIES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Where you teach</label>
            <input type="text" value={details.location} maxLength={100} onChange={(e) => setDetails({ ...details, location: e.target.value })} className="fai-input text-sm" placeholder="e.g. Varkala, Kerala" />
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">WhatsApp</label>
            <input type="tel" value={details.whatsapp} maxLength={20} onChange={(e) => setDetails({ ...details, whatsapp: e.target.value })} className="fai-input text-sm" placeholder="+91 98765 43210" />
            <p className="font-body text-xs text-on-surface-variant mt-1">Shown publicly on your directory listing so students can reach you.</p>
          </div>
          {error && <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>}
          <button onClick={submitDetails} disabled={submitting} className="btn-primary text-sm py-3 px-6 self-start">
            {submitting ? "Sending…" : user ? "Send application" : "Continue"}
          </button>
        </div>
      )}

      {kind === "judge" && !detailsDone && (
        <div className="flex flex-col gap-4 mb-6">
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Judging level</label>
            <select value={judge.level} onChange={(e) => setJudge({ ...judge, level: e.target.value as JudgeDetails["level"] })} className="fai-input text-sm">
              {JUDGE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">Where you are based</label>
            <input type="text" value={judge.location} maxLength={100} onChange={(e) => setJudge({ ...judge, location: e.target.value })} className="fai-input text-sm" placeholder="e.g. Bengaluru" />
            <p className="font-body text-xs text-on-surface-variant mt-1">Shown in the judges directory with your name and level.</p>
          </div>
          {error && <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>}
          <button onClick={submitDetails} disabled={submitting} className="btn-primary text-sm py-3 px-6 self-start">
            {submitting ? "Sending…" : user ? "Send application" : "Continue"}
          </button>
        </div>
      )}

      {needsDetails(kind) && detailsDone && !user && (
        <>
          <p className="font-body text-sm text-on-surface mb-4">Saved. Now create your account or sign in, and your application is sent automatically.</p>
          {signInButtons}
        </>
      )}

      {!needsDetails(kind) && !user && signInButtons}
      {!needsDetails(kind) && user && (error
        ? <p className="font-body text-sm" style={{ color: "#ff716c" }}>{error}</p>
        : <div className="glass animate-pulse h-16" />)}
    </div>
  );
}
