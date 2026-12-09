"use client";

import { use, useMemo } from "react";
import CompShell, { Card, Panel } from "@/components/comp/CompShell";
import { useComp } from "@/components/comp/useComp";
import {
  CARD_COLOR, DISCIPLINE_NAMES, fmtDateTime, fmtTime, formatPerf,
  type CompSession, type ResultRow, type StartRow,
} from "@/lib/competition";

/** Public: published start lists (OTs and APs) and posted results. No sign-in. */
export default function CompOverview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const d = useComp(slug);

  return (
    <CompShell comp={d.comp} tab="overview" loading={d.loading} notFound={d.notFound} error={d.error}>
      {d.comp?.sessions.length === 0 && (
        <Panel><p className="font-body text-on-surface-variant">No sessions scheduled yet.</p></Panel>
      )}
      {d.comp?.sessions.map((s) => (
        <SessionBlock
          key={s.id}
          s={s}
          starts={d.starts.filter((r) => r.session_id === s.id)}
          results={d.results.filter((r) => r.session_id === s.id)}
        />
      ))}
    </CompShell>
  );
}

function SessionBlock({ s, starts, results }: { s: CompSession; starts: StartRow[]; results: ResultRow[] }) {
  const title = `${s.discipline} · ${s.label || DISCIPLINE_NAMES[s.discipline]}`;
  const status = s.results_final_at ? "Final results"
    : s.results_posted_at ? "Provisional results"
    : s.published ? "Start list published"
    : `APs close ${fmtDateTime(s.ap_deadline)}`;

  return (
    <Panel title={title} right={<span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{status}</span>}>
      <p className="font-body text-sm text-on-surface-variant mb-4">Starts {fmtDateTime(s.starts_at)}</p>
      {results.length > 0 && <ResultsTable s={s} rows={results} />}
      {starts.length > 0 ? <StartTable s={s} rows={starts} />
        : !s.published && (
          <p className="font-body text-sm text-on-surface-variant">
            {s.publish_at ? `The start list will be published ${fmtDateTime(s.publish_at)}.` : "The start list is published after the AP deadline."}
          </p>
        )}
    </Panel>
  );
}

const th = "font-label text-[10px] uppercase tracking-widest text-on-surface-variant text-left py-2 pr-3";
const td = "font-body text-sm text-on-surface py-2 pr-3";

function StartTable({ s, rows }: { s: CompSession; rows: StartRow[] }) {
  const laneLabel = ["CWT", "CWTB", "CNF", "FIM"].includes(s.discipline) ? "Line" : "Lane";
  return (
    <div className="overflow-x-auto">
      <h3 className="font-label text-xs uppercase tracking-widest mb-2" style={{ color: "var(--fai-accent)" }}>Start list</h3>
      <table className="w-full">
        <thead>
          <tr><th className={th}>OT</th><th className={th}>{laneLabel}</th><th className={th}>Athlete</th><th className={th}>AP</th><th className={th}>Warm-up from</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.entry_id} style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)", opacity: r.judged ? 0.55 : 1 }}>
              <td className={`${td} font-semibold`}>{fmtTime(r.ot)}</td>
              <td className={td}>{r.lane}</td>
              <td className={td}>{r.name}{r.gender ? <span className="text-on-surface-variant"> · {r.gender}</span> : null}</td>
              <td className={td}>{formatPerf(s.discipline, r.ap)}</td>
              <td className={`${td} text-on-surface-variant`}>{fmtTime(new Date(new Date(r.ot).getTime() - 45 * 60_000).toISOString())}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="font-body text-xs text-on-surface-variant mt-2">Report to the jury 60 minutes before your OT; the warm-up zone opens 45 minutes before.</p>
    </div>
  );
}

function ResultsTable({ s, rows }: { s: CompSession; rows: ResultRow[] }) {
  const groups = useMemo(() => {
    const g = new Map<string, ResultRow[]>();
    for (const r of rows) {
      const k = r.gender === "F" ? "Women" : r.gender === "M" ? "Men" : "Open";
      g.set(k, [...(g.get(k) ?? []), r]);
    }
    return [...g.entries()];
  }, [rows]);
  const final = rows.every((r) => r.final);

  return (
    <div className="overflow-x-auto mb-6">
      <h3 className="font-label text-xs uppercase tracking-widest mb-2" style={{ color: "var(--fai-accent)" }}>
        {final ? "Results (final)" : "Results (provisional: protests within 15 minutes of posting)"}
      </h3>
      {groups.map(([g, list]) => (
        <div key={g} className="mb-4">
          {groups.length > 1 && <p className="font-label text-[11px] uppercase tracking-widest text-on-surface-variant mt-2">{g}</p>}
          <table className="w-full">
            <thead>
              <tr><th className={th}>#</th><th className={th}>Athlete</th><th className={th}>AP</th><th className={th}>RP</th><th className={th}>Card</th><th className={th}>Points</th><th className={th}>Penalties</th></tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.entry_id} style={{ borderTop: "1px solid rgba(var(--fai-accent-rgb),0.08)" }}>
                  <td className={`${td} font-semibold`}>{r.card === "red" ? "—" : r.place}</td>
                  <td className={td}>{r.name}{r.protest_open && <span className="ml-2 text-xs" style={{ color: CARD_COLOR.yellow }}>protest pending</span>}</td>
                  <td className={td}>{formatPerf(s.discipline, r.ap)}</td>
                  <td className={td}>{formatPerf(s.discipline, r.rp)}</td>
                  <td className={td}><Card card={r.card} /></td>
                  <td className={`${td} font-semibold`}>{Number(r.points).toFixed(1)}</td>
                  <td className={`${td} text-xs text-on-surface-variant`}>{r.penalties.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
