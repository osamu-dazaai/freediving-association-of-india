import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import JoinInvite from "@/components/JoinInvite";
import { INVITE_KINDS, type InviteKind } from "@/lib/invites";

const TITLES: Record<InviteKind, string> = {
  safety: "Join as an FAI Safety",
  instructor: "Join as an FAI Instructor",
  judge: "Join as an FAI Judge",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return INVITE_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }): Promise<Metadata> {
  const { kind } = await params;
  return {
    title: TITLES[kind as InviteKind] ?? "Join FAI",
    robots: { index: false, follow: false },
  };
}

export default async function JoinPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!(INVITE_KINDS as readonly string[]).includes(kind)) notFound();
  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <Suspense fallback={<div className="glass animate-pulse h-48" />}>
        <JoinInvite kind={kind as InviteKind} />
      </Suspense>
    </main>
  );
}
