import {
  DISCIPLINE_NAMES,
  DISCIPLINE_PODIUMS,
  OVERALL_MEN,
  OVERALL_PRIZES,
  OVERALL_WOMEN,
  RISING_STARS,
  type OverallPrize,
  type OverallRow,
  type Performance,
} from "@/lib/nwaiResults";

const MEDALS = ["Gold", "Silver", "Bronze"] as const;
const PLACES = ["1st", "2nd", "3rd"] as const;

function PrizeList({ title, prizes }: { title: string; prizes: OverallPrize[] }) {
  return (
    <div className="glass neon-border rounded-xl p-6 min-w-0">
      <h4 className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-4">{title}</h4>
      <ol className="space-y-4 list-none p-0 m-0">
        {prizes.map((p) => (
          <li key={p.place} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3">
            <span className="font-headline text-lg font-bold" style={{ color: "var(--fai-accent)" }}>
              {PLACES[p.place - 1]}
            </span>
            <div className="min-w-0">
              <div className="font-body text-on-surface">{p.name}</div>
              <div className="font-body text-xs text-on-surface-variant">{p.prize}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function MedalList({ label, names }: { label: string; names: string[] }) {
  return (
    <div className="min-w-0">
      <div className="font-label text-[11px] uppercase tracking-widest text-on-surface-variant mb-2">{label}</div>
      <ol className="list-none p-0 m-0 space-y-1 font-body text-sm">
        {names.map((n, i) => (
          <li key={n} className="flex gap-2">
            <span className="text-on-surface-variant w-14 shrink-0">{MEDALS[i]}</span>
            <span className="text-on-surface">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Cell({ perf }: { perf: Performance }) {
  const scored = perf.card === "W" || perf.card === "Y";
  const mark = perf.discipline === "STA" ? perf.rp : `${perf.rp} m`;
  return (
    <td className="py-2 pr-4 align-top">
      <span className="text-on-surface">
        {perf.discipline} {perf.card === "DNS" ? "" : mark}
      </span>{" "}
      <span className="text-on-surface-variant">
        {perf.card === "DNS" ? "DNS" : perf.card === "R" ? "red card" : perf.card === "Y" ? "yellow card" : ""}
      </span>
      {perf.reason && <div className="text-xs text-on-surface-variant">{perf.reason}</div>}
      <div className="text-xs text-on-surface-variant">{scored ? perf.points.toFixed(2) : "0.00"} pts</div>
    </td>
  );
}

function OverallTable({ title, rows }: { title: string; rows: OverallRow[] }) {
  return (
    <div className="mt-8">
      <h4 className="font-headline text-xl font-bold text-on-surface mb-3">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] font-body text-sm border-collapse">
          <thead>
            <tr className="text-left font-label text-[11px] uppercase tracking-widest text-on-surface-variant">
              <th className="py-2 pr-4 font-normal">#</th>
              <th className="py-2 pr-4 font-normal">Athlete</th>
              <th className="py-2 pr-4 font-normal">Day 1</th>
              <th className="py-2 pr-4 font-normal">Day 2</th>
              <th className="py-2 font-normal text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name} className="border-t border-white/10">
                <td className="py-2 pr-4 align-top text-on-surface-variant">{i + 1}</td>
                <td className="py-2 pr-4 align-top text-on-surface">{r.name}</td>
                <Cell perf={r.day1} />
                <Cell perf={r.day2} />
                <td className="py-2 align-top text-right text-on-surface font-semibold">{r.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function NwaiResults() {
  return (
    <section id="results" className="mt-4 mb-16">
      <h2 className="font-headline text-3xl font-bold text-on-surface mb-6">Results</h2>

      <h3 className="font-headline text-2xl font-bold text-on-surface mb-4">Overall</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <PrizeList title="Women" prizes={OVERALL_PRIZES.women} />
        <PrizeList title="Men" prizes={OVERALL_PRIZES.men} />
      </div>
      <p className="mt-4 font-body text-sm text-on-surface-variant">
        Orca Rising Star awards (best newcomers): {RISING_STARS.names.join(" and ")}, with {RISING_STARS.prize}.
      </p>

      <h3 className="font-headline text-2xl font-bold text-on-surface mt-12 mb-4">By discipline</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DISCIPLINE_PODIUMS.map((d) => (
          <div key={d.discipline} className="glass neon-border rounded-xl p-6 min-w-0">
            <h4 className="font-headline text-lg font-bold text-on-surface mb-4">{DISCIPLINE_NAMES[d.discipline]}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MedalList label="Women" names={d.women} />
              <MedalList label="Men" names={d.men} />
            </div>
          </div>
        ))}
      </div>

      <h3 className="font-headline text-2xl font-bold text-on-surface mt-12">Full standings</h3>
      <p className="mt-2 font-body text-sm text-on-surface-variant max-w-3xl">
        Each athlete competed once on each day. Points are the sum of both days; a red card or a DNS scores
        zero. The overall prizes above went to athletes who competed in two different disciplines.
      </p>
      <OverallTable title="Women" rows={OVERALL_WOMEN} />
      <OverallTable title="Men" rows={OVERALL_MEN} />
    </section>
  );
}
