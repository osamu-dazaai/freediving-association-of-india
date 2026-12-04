"use client";

import type { CompactGrid } from "@/lib/visibility";

/**
 * The numbers beside the map: where the satellite reading came from, the day's
 * visibility, its sea state, and the ranked spots.
 *
 * Visibility is given as two figures rather than one because they answer
 * different questions. "Best spot" is the single best cell in the grid, which
 * is where to go; "typical" is the area mean, which is what to expect if you
 * cannot get there. On a coast with a strong inshore-to-offshore gradient the
 * two diverge widely, and leading with either alone misleads.
 *
 * The ranked list is not decoration. It is the text equivalent of the colour
 * scale, which is what lets the map's darkest steps recede into the surface
 * without the low-visibility end becoming unreadable.
 *
 * Each spot states its distance from shore rather than from the destination's
 * launch point. Both were available; the one a diver acts on is how far out to
 * swim or motor, and on a coast with a clarity gradient it is also the figure
 * that explains the ranking -- the clear water being 13 km out is the finding.
 */
export default function VisibilityReadout({
  grid,
  dayIdx,
}: {
  grid: CompactGrid;
  dayIdx: number;
}) {
  const day = grid.safety[dayIdx];
  const top = grid.top[dayIdx] ?? [];

  return (
    <div className="grid md:grid-cols-2 gap-4 mt-6">
      <div
        className="p-5 rounded-xl"
        style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
      >
        <h3 className="font-headline text-xl font-bold text-on-surface mb-1">{grid.title}</h3>
        <p className="font-body text-xs mb-4" style={{ color: "rgba(163,171,189,0.8)" }}>
          Satellite clarity: {grid.satellite.cmemsDate ?? "unavailable"}
          {grid.satellite.cmemsAgeDays !== null && ` (${grid.satellite.cmemsAgeDays} d old)`}
          {grid.satellite.sentinel2 ? ", with Sentinel-2 detail" : ", 4 km detail only"}
        </p>

        <h4
          className="font-label text-[10px] uppercase tracking-widest mb-2"
          style={{ color: "rgba(163,171,189,0.65)" }}
        >
          Visibility
        </h4>
        <dl className="grid grid-cols-2 gap-3 mb-5">
          {[
            ["Best spot", top.length > 0 ? `${top[0].vis} m` : "--"],
            ["Typical", grid.meanVis[dayIdx] === undefined ? "--" : `${grid.meanVis[dayIdx]} m`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt
                className="font-label text-[10px] uppercase tracking-widest"
                style={{ color: "rgba(163,171,189,0.65)" }}
              >
                {label}
              </dt>
              <dd className="font-headline text-2xl text-on-surface">{value}</dd>
            </div>
          ))}
        </dl>

        {day && (
          <>
            <h4
              className="font-label text-[10px] uppercase tracking-widest mb-2"
              style={{ color: "rgba(163,171,189,0.65)" }}
            >
              Sea state
            </h4>
            <dl className="grid grid-cols-3 gap-3">
              {[
                ["Waves", day.hsMax === null ? "--" : `${day.hsMax} m`],
                ["Period", day.period === null ? "--" : `${day.period} s`],
                ["Gusts", day.gustMax === null ? "--" : `${day.gustMax} km/h`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt
                    className="font-label text-[10px] uppercase tracking-widest"
                    style={{ color: "rgba(163,171,189,0.65)" }}
                  >
                    {label}
                  </dt>
                  <dd className="font-headline text-lg text-on-surface">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        {day && day.flags.length > 0 && (
          <p className="font-body text-sm mt-4" style={{ color: "#ff716c" }}>
            {day.flags.join(" / ")}
          </p>
        )}

        {grid.calibration.nObs > 0 && (
          <p className="font-body text-xs mt-4" style={{ color: "rgba(163,171,189,0.7)" }}>
            Calibrated against {grid.calibration.nObs} logged dive
            {grid.calibration.nObs === 1 ? "" : "s"} (factor {grid.calibration.factor}).
          </p>
        )}
      </div>

      <div
        className="p-5 rounded-xl"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(64,72,87,0.35)" }}
      >
        <h3 className="font-label text-xs uppercase tracking-[0.12em] mb-3" style={{ color: "var(--fai-accent)" }}>
          Best spots
        </h3>
        {top.length === 0 ? (
          <p className="font-body text-sm" style={{ color: "rgba(163,171,189,0.8)" }}>
            No ranked spots for this day.
          </p>
        ) : (
          <ol className="flex flex-col gap-2">
            {top.map((s, i) => (
              <li key={`${s.lat},${s.lon}`} className="flex items-baseline gap-3">
                <span
                  className="font-label text-xs"
                  style={{ color: "rgba(163,171,189,0.6)", minWidth: 14 }}
                >
                  {i + 1}
                </span>
                <span className="font-headline text-base text-on-surface" style={{ minWidth: 60 }}>
                  {s.vis} m
                </span>
                <span className="font-body text-xs" style={{ color: "rgba(163,171,189,0.8)" }}>
                  {s.lat.toFixed(3)}N {s.lon.toFixed(3)}E &middot; {s.offshoreKm} km from shore
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
