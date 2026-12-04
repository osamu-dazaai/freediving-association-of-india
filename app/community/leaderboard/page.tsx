import CommunityLeaderboard from "@/components/CommunityLeaderboard";

export const metadata = {
  title: "Leaderboard | Freediving Association of India",
  description: "Community recreational leaderboard — STA, DYN, DNF top 10 personal bests.",
};

export default function LeaderboardPage() {
  return (
    <main
      className="min-h-screen pt-28 pb-20 px-6"
      style={{ position: "relative", zIndex: 10 }}
    >
      <div className="max-w-5xl mx-auto mb-12">
        <span
          className="block font-label text-xs uppercase tracking-[0.15em] mb-2"
          style={{ color: "var(--fai-accent)" }}
        >
          Community · Gamification
        </span>
        <h1 className="font-headline text-5xl font-bold tracking-tight text-on-surface">
          Recreational Leaderboard
        </h1>
        <p className="font-body text-on-surface-variant mt-2 max-w-xl">
          Top 10 verified personal bests per discipline from the FAI community.
          Record your own PBs in your{" "}
          <a href="/profile" style={{ color: "var(--fai-accent)" }}>member profile</a>
          {" "}— leaders review and feature standout performances here.
        </p>
      </div>
      <CommunityLeaderboard />
    </main>
  );
}
