import type { Metadata } from "next";
import { Suspense } from "react";
import JoinSafety from "@/components/JoinSafety";

export const metadata: Metadata = {
  title: "Join as an FAI Safety",
  robots: { index: false, follow: false },
};

export default function JoinSafetyPage() {
  return (
    <main className="min-h-screen pt-28 pb-20 px-6 max-w-xl mx-auto" style={{ position: "relative", zIndex: 10 }}>
      <Suspense fallback={<div className="glass animate-pulse h-48" />}>
        <JoinSafety />
      </Suspense>
    </main>
  );
}
