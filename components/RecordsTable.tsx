import Link from "next/link";
import {
  getNationalRecords,
  formatHolders,
  formatSyncedAt,
  type NationalRecord,
} from "@/lib/records";

function RecordSection({
  title,
  icon,
  records,
  className,
}: {
  title: string;
  icon: string;
  records: NationalRecord[];
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-4 mb-6">
        <span
          className="material-symbols-outlined text-2xl"
          style={{ color: "var(--fai-accent)", fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
        <h3 className="font-headline text-2xl font-bold text-on-surface">
          {title}
        </h3>
        <div
          className="flex-1 h-px"
          style={{
            background:
              "linear-gradient(90deg, rgba(var(--fai-accent-rgb),0.4), transparent)",
          }}
        />
      </div>

      <div className="glass neon-border overflow-hidden">
        {/* Desktop header — hidden on mobile */}
        <div
          className="hidden sm:grid grid-cols-3 px-5 py-3"
          style={{ borderBottom: "1px solid rgba(var(--fai-accent-rgb),0.1)" }}
        >
          {["Discipline", "Record", "Holder"].map((h) => (
            <span
              key={h}
              className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant"
            >
              {h}
            </span>
          ))}
        </div>

        {records.map(({ discipline, result, holders }) => {
          const record = result;
          const holder = formatHolders(holders);
          return (
          <div key={discipline} className="rec-row px-5 py-4">
            {/* Mobile: stacked card layout */}
            <div className="sm:hidden flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-headline text-sm font-bold text-on-surface leading-tight">{discipline}</div>
                <div className="font-body text-xs text-on-surface-variant mt-0.5 truncate">{holder}</div>
              </div>
              <span
                className="font-headline text-xl font-bold shrink-0"
                style={{ color: "var(--fai-accent)" }}
              >
                {record}
              </span>
            </div>
            {/* Desktop: 3-col grid */}
            <div className="hidden sm:grid grid-cols-3 items-center">
              <span className="font-headline text-sm font-bold text-on-surface">{discipline}</span>
              <span className="font-headline text-xl font-bold" style={{ color: "var(--fai-accent)" }}>{record}</span>
              <span className="font-body text-xs text-on-surface-variant">{holder}</span>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

export default async function RecordsTable() {
  const { men, women, syncedAt } = await getNationalRecords();

  return (
    <section
      id="records"
      className="relative py-32 px-8 md:px-16 max-w-7xl mx-auto"
      style={{ zIndex: 10 }}
    >
      <div className="flex justify-center mb-12">
        <div className="rope-mark">
          <div className="rl" />
        </div>
      </div>

      <div className="text-center mb-16 reveal">
        <span
          className="font-label text-xs uppercase tracking-[0.15em] mb-4 block"
          style={{ color: "var(--fai-accent)" }}
        >
          AIDA India
        </span>
        <h2 className="font-headline text-5xl font-bold tracking-tight text-on-surface">
          National Records
        </h2>
        <p className="text-on-surface-variant mt-4 max-w-xl mx-auto font-body">
          India&apos;s finest depths and breath-holds, ratified under AIDA
          International rules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <RecordSection
          title="Men"
          icon="male"
          records={men}
          className="reveal-left"
        />
        <RecordSection
          title="Women"
          icon="female"
          records={women}
          className="reveal-right"
        />
      </div>

      <div className="text-center mt-10 reveal">
        <Link
          href="/records"
          className="inline-flex items-center gap-2 font-label text-xs uppercase tracking-widest transition-colors"
          style={{ color: "var(--fai-accent)" }}
        >
          View Full Records Page
          <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
        <p className="text-on-surface-variant/40 text-xs font-body mt-3">
          Records sourced from AIDA International. {formatSyncedAt(syncedAt)}
        </p>
      </div>
    </section>
  );
}
