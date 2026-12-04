"use client";

import { useEffect, useRef, useState } from "react";
import type { CompactGrid } from "@/lib/visibility";
import { DepthKind, VIS_OFFSET } from "@/lib/visibilityWire";
import { depthText, dmm } from "./visibilityFormat";

/**
 * The panel under the map describing whichever point is currently selected:
 * where it is, how far off the beach it sits, and how to get a boat to it.
 *
 * Two coordinate formats are shown because two different things read them.
 * Decimal degrees is what you paste into a phone; degrees and decimal minutes
 * is what a marine plotter and SailFreeGPS display, so a diver comparing the
 * screen in their hand to the one on the console is not converting in their
 * head. The copy button copies the decimal pair, which is the form that
 * survives being pasted anywhere.
 *
 * Distance from shore is the pipeline's own `offshore_km` -- the distance to
 * the nearest land in the GLOBE 1 km mask -- and never a figure computed here.
 * It belongs to the nearest *forecast* point, not to the exact pixel tapped,
 * because that is the resolution the number is honest at: the candidate grid is
 * spaced 1 km and the land mask is 1 km, so a tap's own distance to the beach
 * could not be stated any more finely than the point beside it already is.
 */

/** Where the last click landed. */
export interface Selection {
  lat: number;
  lon: number;
  /** True when this came from tapping open water rather than a forecast point. */
  tapped: boolean;
}

/** The forecast point nearest the selection, once a grid is loaded. */
export interface NearestPoint {
  lat: number;
  lon: number;
  offshoreKm: number;
  depthM: number;
  depthKind: DepthKind;
  vis: number;
  /** How far the selection sits from this point. */
  distKm: number;
}

/**
 * The forecast point closest to a selection, with the distance between them.
 *
 * Distances are compared in a local flat approximation rather than with a
 * haversine: over the few kilometres this ever spans the error is metres, and
 * all that matters is which point wins. Whether the winner is close enough to
 * be describing the same water is decided below, against NEAR_LIMIT_KM.
 */
export function nearestPoint(
  grid: CompactGrid,
  lat: number,
  lon: number,
  dayIdx: number,
): NearestPoint | null {
  const kmPerDegLat = 110.574;
  const kmPerDegLon = 111.32 * Math.cos((lat * Math.PI) / 180);
  let best: NearestPoint | null = null;

  for (const p of grid.points) {
    const dy = (p[0] - lat) * kmPerDegLat;
    const dx = (p[1] - lon) * kmPerDegLon;
    const distKm = Math.sqrt(dx * dx + dy * dy);
    if (best && distKm >= best.distKm) continue;
    best = {
      lat: p[0],
      lon: p[1],
      offshoreKm: p[2],
      depthM: p[3],
      depthKind: p[4],
      vis: Number(p[VIS_OFFSET + dayIdx] ?? 0),
      distKm: Math.round(distKm * 100) / 100,
    };
  }
  return best;
}

/**
 * Past this, the nearest forecast point is not describing the same water as the
 * click -- a tap on land or outside the generated area. Its distance from shore
 * is then somebody else's, so it is withheld rather than shown as this point's.
 */
const NEAR_LIMIT_KM = 2;

const esc = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * A single-waypoint GPX 1.1 file.
 *
 * GPX is the one interchange format SailFreeGPS reads (it has imported
 * waypoints and routes since v4.2), and it is also what every chartplotter and
 * handheld takes, so this is deliberately plain: no extensions, no namespaces
 * beyond the schema, element order as the schema requires.
 */
function waypointGpx(
  lat: number,
  lon: number,
  name: string,
  description: string,
): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Freediving Association of India - Visibility Outlook"
     xmlns="http://www.topografix.com/GPX/1/1"
     xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
     xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata>
    <name>${esc(name)}</name>
    <desc>${esc(description)}</desc>
    <link href="https://freedivingindia.org/tools/visibility"><text>FAI Visibility Outlook</text></link>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <wpt lat="${lat.toFixed(5)}" lon="${lon.toFixed(5)}">
    <name>${esc(name)}</name>
    <desc>${esc(description)}</desc>
    <type>freediving</type>
  </wpt>
</gpx>
`;
}

export default function SelectedSpot({
  selection,
  nearest,
  day,
}: {
  selection: Selection;
  nearest: NearestPoint | null;
  /** The day the visibility figure belongs to: `label` reads, `iso` persists. */
  day: { iso: string; label: string } | null;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The "copied" flash is the only confirmation the button gives, so its timer
  // has to be cleared if the panel goes away first.
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const decimal = `${selection.lat.toFixed(5)}, ${selection.lon.toFixed(5)}`;
  const near = nearest && nearest.distKm <= NEAR_LIMIT_KM ? nearest : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(decimal);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    // The waypoint outlives the page, so its text carries the ISO date rather
    // than "Today" -- which would be a lie on the boat tomorrow morning.
    const name = near
      ? `Vis ${near.vis} m — ${day?.iso ?? "date unknown"}`
      : `Dive spot ${selection.lat.toFixed(3)}, ${selection.lon.toFixed(3)}`;
    const description = [
      near
        ? `Estimated ${near.vis} m underwater visibility on ${day?.iso ?? "an unknown date"}.`
        : "No visibility estimate for this point.",
      near ? `${near.offshoreKm} km from shore.` : null,
      near ? `Seabed ${depthText(near.depthM, near.depthKind)}.` : null,
      "Satellite estimate from the FAI Visibility Outlook, not a dive plan.",
    ]
      .filter(Boolean)
      .join(" ");

    const blob = new Blob([waypointGpx(selection.lat, selection.lon, name, description)], {
      type: "application/gpx+xml",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fai-visibility-${selection.lat.toFixed(4)}-${selection.lon.toFixed(4)}.gpx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="mt-4 p-4 rounded-xl flex flex-wrap items-start gap-x-8 gap-y-4"
      style={{ background: "rgba(var(--fai-accent-rgb),0.04)", border: "1px solid rgba(var(--fai-accent-rgb),0.12)" }}
    >
      <div>
        <h4
          className="font-label text-[10px] uppercase tracking-widest mb-1"
          style={{ color: "rgba(163,171,189,0.65)" }}
        >
          {selection.tapped ? "Tapped point" : "Forecast point"}
        </h4>
        <p className="font-headline text-lg text-on-surface tabular-nums">{decimal}</p>
        <p className="font-body text-xs tabular-nums" style={{ color: "rgba(163,171,189,0.75)" }}>
          {dmm(selection.lat, "lat")} {dmm(selection.lon, "lon")}
        </p>
      </div>

      <div>
        <h4
          className="font-label text-[10px] uppercase tracking-widest mb-1"
          style={{ color: "rgba(163,171,189,0.65)" }}
        >
          From shore
        </h4>
        <p className="font-headline text-lg text-on-surface">
          {near ? `${near.offshoreKm.toFixed(1)} km` : "—"}
        </p>
        <p className="font-body text-xs" style={{ color: "rgba(163,171,189,0.75)" }}>
          {near
            ? `${near.vis} m visibility${day ? ` · ${day.label}` : ""}`
            : nearest
              ? "no forecast point near here"
              : "waiting for the outlook"}
        </p>
      </div>

      <div>
        <h4
          className="font-label text-[10px] uppercase tracking-widest mb-1"
          style={{ color: "rgba(163,171,189,0.65)" }}
        >
          Depth
        </h4>
        <p className="font-headline text-lg text-on-surface">
          {near ? depthText(near.depthM, near.depthKind) : "—"}
        </p>
        <p className="font-body text-xs" style={{ color: "rgba(163,171,189,0.75)" }}>
          {near
            ? near.depthKind === DepthKind.Charted
              ? "seabed, ETOPO 2022"
              : near.depthKind === DepthKind.Approx
                ? "interpolated near shore"
                : "estimated from the shelf"
            : ""}
        </p>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onClick={() => void copy()}
          className="font-label text-xs uppercase tracking-[0.15em] px-4 py-2 rounded-full transition-colors"
          style={{
            background: copied ? "rgba(var(--fai-accent-rgb),0.14)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${copied ? "rgba(var(--fai-accent-rgb),0.45)" : "rgba(64,72,87,0.4)"}`,
            color: copied ? "var(--color-primary)" : "rgba(224,232,251,0.85)",
          }}
        >
          {copied ? "Copied" : "Copy coordinates"}
        </button>
        <button
          type="button"
          onClick={download}
          className="font-label text-xs uppercase tracking-[0.15em] px-4 py-2 rounded-full"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(64,72,87,0.4)",
            color: "rgba(224,232,251,0.85)",
          }}
        >
          Waypoint (.gpx)
        </button>
      </div>

      <p className="font-body text-xs basis-full" style={{ color: "rgba(163,171,189,0.7)" }}>
        Open the .gpx in SailFreeGPS (v4.2 or later) or any GPX plotter for a bearing and ETA
        out to the spot.
      </p>
    </div>
  );
}
