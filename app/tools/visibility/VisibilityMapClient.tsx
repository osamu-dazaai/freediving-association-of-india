"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CircleMarker, LayerGroup, Map as LeafletMap, Renderer } from "leaflet";
import type { CompactGrid, DestinationSummary } from "@/lib/visibility";
import { VIS_OFFSET, WIRE_VERSION } from "@/lib/visibilityWire";
import VisibilityReadout from "./VisibilityReadout";
import SelectedSpot, { nearestPoint, type Selection } from "./SelectedSpot";
import { dayLabel, depthText, friendlyError } from "./visibilityFormat";
import { MARK_STROKE, RAMP, visColor } from "./visibilityScale";
import "leaflet/dist/leaflet.css";

const INDIA_BOUNDS: [[number, number], [number, number]] = [
  [5.5, 67.0],
  [24.5, 95.5],
];

/** Taps within this of a forecast point select it instead of ordering a run. */
const SNAP_KM = 1.5;

type Status = { text: string; bad: boolean } | null;

interface Props {
  destinations: DestinationSummary[];
}

export default function VisibilityMapClient({ destinations }: Props) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<LeafletMap | null>(null);
  const pointLayer = useRef<LayerGroup | null>(null);
  const markerLayer = useRef<LayerGroup | null>(null);
  const canvas = useRef<Renderer | null>(null);
  const pin = useRef<CircleMarker | null>(null);
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);
  const busy = useRef(false);

  const [grid, setGrid] = useState<CompactGrid | null>(null);
  // The map's click handler is bound once, so it reads the current grid here.
  const gridRef = useRef<CompactGrid | null>(null);
  gridRef.current = grid;
  const [selection, setSelection] = useState<Selection | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [dayIdx, setDayIdx] = useState(0);
  const [status, setStatus] = useState<Status>(null);
  const [ready, setReady] = useState(false);

  const stopPolling = useCallback(() => {
    if (poll.current) {
      clearInterval(poll.current);
      poll.current = null;
    }
  }, []);

  /** Load a destination's precomputed grid. Costs no model run. */
  const loadSite = useCallback(
    async (slug: string) => {
      stopPolling();
      busy.current = false;
      setStatus({ text: "Loading...", bad: false });
      try {
        const res = await fetch(
          `/api/visibility/grid?v=${WIRE_VERSION}&site=${encodeURIComponent(slug)}`,
        );
        if (!res.ok) {
          setStatus({ text: "No forecast for that destination yet.", bad: true });
          return;
        }
        const data = (await res.json()) as CompactGrid;
        setGrid(data);
        setActiveSlug(slug);
        setSelection(null);
        setDayIdx(0);
        setStatus(null);
      } catch {
        setStatus({ text: "Couldn't reach the server.", bad: true });
      }
    },
    [stopPolling],
  );

  /** Fetch a tapped area once the pipeline reports it ready. */
  const loadArea = useCallback(async (key: string) => {
    try {
      const res = await fetch(
        `/api/visibility/grid?v=${WIRE_VERSION}&key=${encodeURIComponent(key)}`,
      );
      if (!res.ok) {
        setStatus({ text: "That area isn't ready yet.", bad: true });
        return;
      }
      const data = (await res.json()) as CompactGrid;
      setGrid(data);
      setActiveSlug(null);
      setDayIdx(0);
      setStatus(null);
    } catch {
      setStatus({ text: "Couldn't reach the server.", bad: true });
    }
  }, []);

  /** Submit a tapped point, then poll until the run finishes. */
  const requestPoint = useCallback(
    async (lat: number, lon: number) => {
      if (busy.current) return;
      busy.current = true;
      stopPolling();
      const started = Date.now();
      setStatus({ text: "Working... 0s", bad: false });

      try {
        const res = await fetch("/api/visibility/forecast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat, lon }),
        });
        const payload = (await res.json()) as { key?: string; status?: string; error?: string };

        if (!res.ok) {
          setStatus({ text: friendlyError(payload.error, res.status), bad: true });
          busy.current = false;
          return;
        }
        if (payload.status === "ready" && payload.key) {
          busy.current = false;
          await loadArea(payload.key);
          return;
        }
        const key = payload.key;
        if (!key) {
          setStatus({ text: "Couldn't build that area.", bad: true });
          busy.current = false;
          return;
        }

        poll.current = setInterval(async () => {
          try {
            const s = await fetch(`/api/visibility/forecast?key=${encodeURIComponent(key)}`);
            const j = (await s.json()) as { status?: string; error?: string };
            if (j.status === "ready") {
              stopPolling();
              busy.current = false;
              await loadArea(key);
            } else if (j.status === "error" || j.status === "unknown") {
              stopPolling();
              busy.current = false;
              setStatus({ text: friendlyError(j.error, s.status), bad: true });
            } else {
              const secs = Math.round((Date.now() - started) / 1000);
              setStatus({ text: `Working... ${secs}s`, bad: false });
            }
          } catch {
            stopPolling();
            busy.current = false;
            setStatus({ text: "Lost contact with the server.", bad: true });
          }
        }, 2000);
      } catch {
        busy.current = false;
        setStatus({ text: "Couldn't reach the server.", bad: true });
      }
    },
    [loadArea, stopPolling],
  );

  // ---------------------------------------------------------------- map setup
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !holder.current || map.current) return;

      const m = L.map(holder.current, { preferCanvas: true });
      m.fitBounds(INDIA_BOUNDS);
      m.setMaxBounds([
        [-5, 50],
        [40, 110],
      ]);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18,
        className: "viz-tiles",
      }).addTo(m);

      canvas.current = L.canvas({ padding: 0.3 });
      pointLayer.current = L.layerGroup().addTo(m);
      markerLayer.current = L.layerGroup().addTo(m);

      // The pin lives above the point canvas, so it stays visible once a grid
      // is drawn around it.
      m.createPane("vizPin");
      const pinPane = m.getPane("vizPin");
      if (pinPane) pinPane.style.zIndex = "650";

      // A tap inside the loaded area selects the nearest forecast point. The
      // dots are 5 px, so a finger that just misses one used to land on the
      // map and order a whole new area run for water already forecast. Only a
      // tap clearly outside the grid (beyond its 1 km spacing) orders a run.
      m.on("click", (e) => {
        const { lat, lng } = e.latlng;
        const g = gridRef.current;
        const near = g ? nearestPoint(g, lat, lng, 0) : null;
        if (near && near.distKm <= SNAP_KM) {
          setSelection({ lat: near.lat, lon: near.lon, tapped: false });
          return;
        }
        setSelection({ lat, lon: lng, tapped: true });
        void requestPoint(lat, lng);
      });

      map.current = m;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      stopPolling();
      map.current?.remove();
      map.current = null;
    };
  }, [requestPoint, stopPolling]);

  // ------------------------------------------------------------- selection pin
  // Kept out of the two layer groups above, both of which are cleared whenever
  // their data changes -- the selection outlives a day switch and a redraw.
  useEffect(() => {
    if (!ready || !map.current) return;
    let cancelled = false;

    void (async () => {
      const L = (await import("leaflet")).default;
      const m = map.current;
      if (cancelled || !m) return;
      pin.current?.remove();
      pin.current = null;
      if (!selection) return;
      pin.current = L.circleMarker([selection.lat, selection.lon], {
        renderer: L.svg({ pane: "vizPin" }),
        radius: 8,
        color: "var(--color-primary)",
        weight: 2,
        fillOpacity: 0.15,
        // Clicks belong to whatever is underneath: the point the pin marks, or
        // the map, so a second tap in the same place still works.
        interactive: false,
      }).addTo(m);
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, selection]);

  // ------------------------------------------------- destination marker layer
  useEffect(() => {
    if (!ready || !markerLayer.current) return;
    let cancelled = false;

    void (async () => {
      const L = (await import("leaflet")).default;
      const layer = markerLayer.current;
      if (cancelled || !layer) return;
      layer.clearLayers();

      for (const d of destinations) {
        if (!d.lat && !d.lon) continue;
        const mk = L.circleMarker([d.lat, d.lon], {
          radius: 9,
          color: "rgba(var(--fai-primary-rgb),0.8)",
          weight: 2.5,
          fillColor: d.meanVis === null ? "#404857" : visColor(d.meanVis, 20),
          fillOpacity: 0.95,
        });
        mk.bindTooltip(
          `<strong>${d.name}</strong><br>${
            d.meanVis === null
              ? "no forecast yet"
              : `about ${d.meanVis} m typical today` +
                (d.bestVis === null ? "" : `, best spot ${d.bestVis} m`)
          }`,
          { direction: "top" },
        );
        mk.on("click", (e) => {
          L.DomEvent.stop(e);
          void loadSite(d.slug);
        });
        mk.addTo(layer);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, destinations, loadSite]);

  // ------------------------------------------------------ forecast point layer
  useEffect(() => {
    if (!ready || !pointLayer.current || !map.current) return;
    let cancelled = false;

    void (async () => {
      const L = (await import("leaflet")).default;
      const layer = pointLayer.current;
      const m = map.current;
      if (cancelled || !layer || !m) return;

      layer.clearLayers();
      if (!grid) {
        m.fitBounds(INDIA_BOUNDS);
        return;
      }

      const visMax = grid.visMax || 20;
      const label = grid.days[dayIdx] ? dayLabel(grid.days[dayIdx], dayIdx).toLowerCase() : "";
      for (const p of grid.points) {
        const [lat, lon, offshoreKm, depthM, depthKind] = p;
        const vis = Number(p[VIS_OFFSET + dayIdx] ?? 0);
        const mk = L.circleMarker([lat, lon], {
          renderer: canvas.current ?? undefined,
          radius: 5,
          color: MARK_STROKE,
          weight: 0.75,
          fillColor: visColor(vis, visMax),
          fillOpacity: 0.85,
        });
        mk.bindTooltip(
          `about ${vis} m visibility ${label}<br>${lat.toFixed(4)}, ${lon.toFixed(4)}` +
            ` &middot; ${offshoreKm} km from shore<br>seabed ${depthText(depthM, depthKind)}`,
          { direction: "top" },
        );
        // Clicking a point inspects it rather than ordering another run: this
        // is already a forecast point, and the water it describes is the water
        // a tap here would snap to anyway.
        mk.on("click", (e) => {
          L.DomEvent.stop(e);
          setSelection({ lat, lon, tapped: false });
        });
        mk.addTo(layer);
      }

      const bounds = L.latLngBounds(grid.points.map((p) => [p[0], p[1]] as [number, number]));
      if (bounds.isValid()) m.fitBounds(bounds, { padding: [30, 30] });
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, grid, dayIdx]);

  // Derived rather than stored, so switching the day moves the figure in the
  // panel with it instead of leaving yesterday's number beside the coordinates.
  const nearest = useMemo(
    () => (selection && grid ? nearestPoint(grid, selection.lat, selection.lon, dayIdx) : null),
    [selection, grid, dayIdx],
  );

  const selectedDay = grid?.days[dayIdx]
    ? { iso: grid.days[dayIdx], label: dayLabel(grid.days[dayIdx], dayIdx) }
    : null;

  const backToCountry = () => {
    stopPolling();
    busy.current = false;
    setGrid(null);
    setActiveSlug(null);
    setStatus(null);
    setSelection(null);
  };

  return (
    <div>
      <style>{`
        .viz-tiles {
          filter: grayscale(1) invert(1) brightness(0.78) contrast(1.15)
                  hue-rotate(178deg) saturate(2.2);
        }
      `}</style>

      <div className="flex flex-wrap gap-2 mb-4">
        {destinations.map((d) => (
          <button
            key={d.slug}
            type="button"
            onClick={() => void loadSite(d.slug)}
            className="font-label text-xs uppercase tracking-[0.15em] px-4 py-2 rounded-full transition-colors"
            style={{
              background: activeSlug === d.slug ? "rgba(var(--fai-accent-rgb),0.14)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${
                activeSlug === d.slug ? "rgba(var(--fai-accent-rgb),0.45)" : "rgba(64,72,87,0.4)"
              }`,
              color: activeSlug === d.slug ? "var(--color-primary)" : "rgba(224,232,251,0.75)",
            }}
            aria-pressed={activeSlug === d.slug}
          >
            {d.name}
            {d.meanVis !== null && (
              <span style={{ color: "rgba(163,171,189,0.75)" }}> &middot; {d.meanVis} m</span>
            )}
          </button>
        ))}
        {grid && (
          <button
            type="button"
            onClick={backToCountry}
            className="font-label text-xs uppercase tracking-[0.15em] px-4 py-2 rounded-full"
            style={{ border: "1px solid rgba(64,72,87,0.4)", color: "rgba(163,171,189,0.8)" }}
          >
            All of India
          </button>
        )}
      </div>

      <div
        className="relative rounded-xl overflow-hidden"
        style={{ border: "1px solid rgba(var(--fai-accent-rgb),0.15)" }}
      >
        <div ref={holder} style={{ height: "clamp(380px, 62vh, 680px)", background: "#060e1b" }} />
        {status && (
          <div
            className="absolute top-3 left-3 font-body text-sm px-3 py-2 rounded-lg"
            role="status"
            aria-live="polite"
            style={{
              zIndex: 500,
              background: "rgba(6,14,27,0.92)",
              border: "1px solid rgba(var(--fai-accent-rgb),0.2)",
              color: status.bad ? "#ff716c" : "var(--color-primary)",
            }}
          >
            {status.text}
          </div>
        )}
        {!grid && !status && (
          <div
            className="absolute bottom-3 left-3 font-body text-xs px-3 py-2 rounded-lg"
            style={{
              zIndex: 500,
              background: "rgba(6,14,27,0.9)",
              border: "1px solid rgba(64,72,87,0.4)",
              color: "rgba(163,171,189,0.9)",
            }}
          >
            Pick a destination, or tap anywhere on the coast.
          </div>
        )}
      </div>

      {selection && (
        <SelectedSpot selection={selection} nearest={nearest} day={selectedDay} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
        <div className="flex items-center gap-2">
          <span
            className="font-label text-xs uppercase tracking-widest"
            style={{ color: "rgba(163,171,189,0.7)" }}
          >
            0 m
          </span>
          <div className="flex" aria-hidden="true">
            {RAMP.map((c) => (
              <span key={c} style={{ background: c, width: 26, height: 12, display: "block" }} />
            ))}
          </div>
          <span
            className="font-label text-xs uppercase tracking-widest"
            style={{ color: "rgba(163,171,189,0.7)" }}
          >
            20 m+ visibility
          </span>
        </div>

        {grid && grid.days.length > 1 && (
          <div className="flex gap-1">
            {grid.days.map((d, i) => (
              <button
                key={d}
                type="button"
                onClick={() => setDayIdx(i)}
                className="font-label text-xs uppercase tracking-[0.15em] px-3 py-2 rounded"
                style={{
                  background: dayIdx === i ? "rgba(var(--fai-accent-rgb),0.14)" : "transparent",
                  border: `1px solid ${
                    dayIdx === i ? "rgba(var(--fai-accent-rgb),0.45)" : "rgba(64,72,87,0.4)"
                  }`,
                  color: dayIdx === i ? "var(--color-primary)" : "rgba(224,232,251,0.7)",
                }}
                aria-pressed={dayIdx === i}
              >
                {dayLabel(d, i)}
              </button>
            ))}
          </div>
        )}
      </div>

      {grid && <VisibilityReadout grid={grid} dayIdx={dayIdx} />}
    </div>
  );
}
