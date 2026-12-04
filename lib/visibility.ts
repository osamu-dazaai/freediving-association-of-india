/**
 * Underwater visibility outlook — server-side data access.
 *
 * The forecast itself is produced outside this app by the vizforecast pipeline
 * (on a schedule for the featured destinations; on demand for a tapped
 * point via its local API). This module only reads what that pipeline has
 * already written and shrinks it for the browser.
 *
 * Both locations come from the environment (VIZ_HOME, VIZ_API) and have no
 * default: without them the visibility tool simply has no data, as in CI or a
 * contributor's checkout.
 *
 * Nothing here is safe to import from a client component: it touches the
 * filesystem and reads a registry outside the Next.js project.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

import { DepthKind } from "./visibilityWire";

/** Where the forecast pipeline writes its output (absolute path), if configured. */
const VIZ_HOME: string | null = process.env.VIZ_HOME ? path.resolve(process.env.VIZ_HOME) : null;

/** Base URL of the on-demand forecast API, if configured. Server-side only. */
export const VIZ_API: string | null = process.env.VIZ_API || null;

/**
 * Tap targets are snapped to this grid before anything else looks at them.
 *
 * The dominant input is Copernicus GlobColour at 4 km, so a finer cell would be
 * false precision — and every distinct cell costs a ~10-60 s model run plus a
 * Copernicus request. At 0.05 deg (~5.5 km) every tap within a cell reuses one
 * cached run, which is what makes this affordable with real traffic. The
 * pipeline's own cache key rounds to 2 dp, and 0.05 lands exactly on 2 dp.
 */
const SNAP_DEG = 0.05;

/** Matches the pipeline's own key format; also the path-traversal guard. */
const AREA_KEY_RE = /^-?\d{1,3}\.\d{2}_-?\d{1,3}\.\d{2}_\d{4}-\d{2}-\d{2}$/;

const SLUG_RE = /^[a-z][a-z0-9-]{0,31}$/;

// ---------------------------------------------------------------- registry

export interface Destination {
  slug: string;
  name: string;
  region: string;
  blurb: string;
  lat: number;
  lon: number;
  radiusKm: number | null;
  depthNote: string;
}

interface RawSite {
  slug: string;
  name: string;
  region: string;
  blurb?: string;
  home?: { lat: number; lon: number };
  radius_km?: number;
  data_dir: string;
  depth_note?: string;
  config?: string;
}

interface RawRegistry {
  sites: RawSite[];
}

let registryCache: { mtimeMs: number; sites: RawSite[] } | null = null;

async function rawSites(): Promise<RawSite[]> {
  if (!VIZ_HOME) return [];
  const file = path.join(VIZ_HOME, "sites.json");
  // No pipeline on this machine (CI, a contributor's checkout): no destinations,
  // rather than a build that dies prerendering /tools/visibility.
  const stat = await fs.stat(file).catch((e: NodeJS.ErrnoException) => {
    if (e.code === "ENOENT") return null;
    throw e;
  });
  if (!stat) return [];
  if (registryCache && registryCache.mtimeMs === stat.mtimeMs) {
    return registryCache.sites;
  }
  const parsed = JSON.parse(await fs.readFile(file, "utf8")) as RawRegistry;
  registryCache = { mtimeMs: stat.mtimeMs, sites: parsed.sites };
  return parsed.sites;
}

/**
 * The featured destinations, in registry order.
 *
 * A tuned site (Varkala) runs from its own config, but still declares its home
 * here for the map marker; runsite.py refuses to run if the two disagree.
 */
export async function destinations(): Promise<Destination[]> {
  const sites = await rawSites();
  return sites.map((s) => ({
    slug: s.slug,
    name: s.name,
    region: s.region,
    blurb: s.blurb ?? "",
    lat: s.home?.lat ?? 0,
    lon: s.home?.lon ?? 0,
    radiusKm: s.radius_km ?? null,
    depthNote: s.depth_note ?? "",
  }));
}

async function dataDirFor(slug: string): Promise<string | null> {
  if (!VIZ_HOME || !SLUG_RE.test(slug)) return null;
  const site = (await rawSites()).find((s) => s.slug === slug);
  if (!site) return null;
  // data_dir comes from the registry, not the request, but keep it inside
  // VIZ_HOME regardless so a bad edit can't point this at /etc.
  const dir = path.resolve(VIZ_HOME, site.data_dir);
  if (dir !== VIZ_HOME && !dir.startsWith(VIZ_HOME + path.sep)) return null;
  return dir;
}

// ------------------------------------------------------- raw pipeline shapes

interface RawDayPred {
  vis: number;
  hs_max?: number;
  period?: number;
}

interface RawPoint {
  id: string;
  name: string | null;
  lat: number;
  lon: number;
  offshore_km: number;
  depth_m: number | null;
  home_km: number;
  depth_src: string;
  preds: Record<string, RawDayPred>;
}

interface RawSafety {
  hs_max: number | null;
  period: number | null;
  gust_max: number | null;
  precip: number | null;
  flags: string[];
}

interface RawMeta {
  generated: string;
  demo: boolean;
  cmems: { date: string | null; source: string } | null;
  sentinel2: { date?: string | null } | null;
  calibration: { factor: number; n_obs: number };
  safety: Record<string, RawSafety>;
  ranking: Record<string, string[]>;
}

interface RawPredictions {
  meta: RawMeta;
  points: RawPoint[];
}

// ------------------------------------------------------------ compact shapes

/** One ranked spot, already resolved from the pipeline's point ids. */
export interface TopSpot {
  lat: number;
  lon: number;
  vis: number;
  /** Distance from the area's home point, not from land. */
  homeKm: number;
  /** Distance to the nearest land in the GLOBE 1 km mask. */
  offshoreKm: number;
}

export interface DaySafety {
  date: string;
  hsMax: number | null;
  period: number | null;
  gustMax: number | null;
  precip: number | null;
  flags: string[];
}

/**
 * A whole area, trimmed for the wire.
 *
 * `points` is a positional tuple rather than objects:
 * [lat, lon, offshoreKm, depthM, depthKind, ...vis]. The visibility entries begin at VIS_OFFSET
 * (see lib/visibilityWire, which the browser can import) and are index-aligned
 * with `days`. For a few hundred points that is roughly a
 * tenth of the pipeline's own JSON.
 */
export interface CompactGrid {
  title: string;
  home: { lat: number; lon: number } | null;
  radiusKm: number | null;
  days: string[];
  generated: string;
  demo: boolean;
  satellite: { cmemsDate: string | null; cmemsAgeDays: number | null; sentinel2: boolean };
  calibration: { factor: number; nObs: number };
  safety: DaySafety[];
  points: Array<[number, number, number, number, DepthKind, ...number[]]>;
  top: TopSpot[][];
  /**
   * Mean visibility across every point in the area, per day, index-aligned with
   * `days`. This is the figure to lead with. The ranked list is the single best
   * cell in the grid, which on a coast with a strong inshore-to-offshore
   * gradient is an outlier rather than a summary -- Pondicherry's best cell sits
   * 11 km out and reads twice the area's typical value.
   */
  meanVis: number[];
  visMax: number;
}

/** The pipeline labels depths "yours", "GEBCO", "ETOPO", "ETOPO approx" or "guess". */
function depthKind(src: string): DepthKind {
  if (src === "guess") return DepthKind.Guess;
  if (src.endsWith("approx")) return DepthKind.Approx;
  return DepthKind.Charted;
}

const round = (n: number, dp: number): number => {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
};

function daysBetween(from: string, to: string): number | null {
  const a = Date.parse(from + "T00:00:00Z");
  const b = Date.parse(to + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86_400_000);
}

function compact(
  raw: RawPredictions,
  title: string,
  visMax: number,
  home: { lat: number; lon: number } | null,
  radiusKm: number | null,
): CompactGrid {
  const meta = raw.meta;
  const days = Object.keys(meta.safety).sort();

  const byId = new Map(raw.points.map((p) => [p.id, p]));

  const top: TopSpot[][] = days.map((day) =>
    (meta.ranking[day] ?? []).flatMap((id) => {
      const p = byId.get(id);
      const pred = p?.preds[day];
      if (!p || !pred) return [];
      return [
        {
          lat: round(p.lat, 4),
          lon: round(p.lon, 4),
          vis: round(pred.vis, 1),
          homeKm: round(p.home_km, 1),
          offshoreKm: round(p.offshore_km, 1),
        },
      ];
    }),
  );

  const points = raw.points.map((p) => {
    const vis = days.map((d) => round(p.preds[d]?.vis ?? 0, 1));
    return [
      round(p.lat, 4),
      round(p.lon, 4),
      round(p.offshore_km, 1),
      Math.round(p.depth_m ?? 0),
      depthKind(p.depth_src),
      ...vis,
    ] as [number, number, number, number, DepthKind, ...number[]];
  });

  // Points with no prediction for a day are skipped rather than counted as
  // zero, which would drag the mean down wherever coverage is patchy.
  const meanVis = days.map((d) => {
    const vals = raw.points
      .map((pt) => pt.preds[d]?.vis)
      .filter((v): v is number => typeof v === "number");
    if (vals.length === 0) return 0;
    return round(vals.reduce((a, b) => a + b, 0) / vals.length, 1);
  });

  const cmemsDate = meta.cmems?.date ?? null;

  return {
    title,
    home,
    radiusKm,
    days,
    generated: meta.generated,
    demo: Boolean(meta.demo),
    satellite: {
      cmemsDate,
      cmemsAgeDays: cmemsDate && days[0] ? daysBetween(cmemsDate, days[0]) : null,
      sentinel2: meta.sentinel2 !== null,
    },
    calibration: { factor: meta.calibration.factor, nObs: meta.calibration.n_obs },
    safety: days.map((d) => ({
      date: d,
      hsMax: meta.safety[d]?.hs_max ?? null,
      period: meta.safety[d]?.period ?? null,
      gustMax: meta.safety[d]?.gust_max ?? null,
      precip: meta.safety[d]?.precip ?? null,
      flags: meta.safety[d]?.flags ?? [],
    })),
    points,
    top,
    meanVis,
    visMax,
  };
}

// ------------------------------------------------------------------- caching

/**
 * Compacting a few hundred points costs a disk read, a JSON parse and a map on
 * every request, so results are memoised. The key carries the file's mtime, so
 * a cron regeneration invalidates the entry on its own and there is no TTL to
 * guess at. Bounded so a wide spread of tapped areas can't grow without limit.
 */
const MEMO_MAX = 64;
const memo = new Map<string, CompactGrid>();

function memoGet(key: string): CompactGrid | undefined {
  const hit = memo.get(key);
  if (hit) {
    // Refresh insertion order so eviction is least-recently-used.
    memo.delete(key);
    memo.set(key, hit);
  }
  return hit;
}

function memoSet(key: string, value: CompactGrid): void {
  memo.set(key, value);
  while (memo.size > MEMO_MAX) {
    const oldest = memo.keys().next().value;
    if (oldest === undefined) break;
    memo.delete(oldest);
  }
}

async function readGrid(
  dir: string,
  title: string,
  visMax: number,
  home: { lat: number; lon: number } | null,
  radiusKm: number | null,
): Promise<CompactGrid | null> {
  const file = path.join(dir, "latest", "predictions.json");
  let stat;
  try {
    stat = await fs.stat(file);
  } catch {
    return null; // never generated, or pruned
  }
  const key = `${file}:${stat.mtimeMs}:${stat.size}`;
  const hit = memoGet(key);
  if (hit) return hit;

  const raw = JSON.parse(await fs.readFile(file, "utf8")) as RawPredictions;
  const grid = compact(raw, title, visMax, home, radiusKm);
  memoSet(key, grid);
  return grid;
}

// --------------------------------------------------------------- public reads

const VIS_MAX_M = 20;

/** Full grid for a featured destination, or null if it hasn't been generated. */
export async function siteGrid(slug: string): Promise<CompactGrid | null> {
  const dir = await dataDirFor(slug);
  if (!dir) return null;
  const site = (await rawSites()).find((s) => s.slug === slug);
  const home = site?.home ? { lat: site.home.lat, lon: site.home.lon } : null;
  return readGrid(dir, site?.name ?? slug, VIS_MAX_M, home, site?.radius_km ?? null);
}

/** Full grid for an on-demand tapped area, or null if it isn't ready. */
export async function areaGrid(key: string): Promise<CompactGrid | null> {
  if (!VIZ_HOME || !AREA_KEY_RE.test(key)) return null;
  const dir = path.resolve(VIZ_HOME, "public", "area", key);
  const root = path.join(VIZ_HOME, "public", "area");
  if (!dir.startsWith(root + path.sep)) return null;
  // The key encodes the snapped cell centre, which is the only home an
  // on-demand area has. The radius is apiserve.py's own RADIUS_KM.
  const [lat, lon] = key.split("_");
  return readGrid(dir, "Tapped area", VIS_MAX_M, { lat: Number(lat), lon: Number(lon) }, 8);
}

/**
 * What the map needs to draw the country view: one card per destination, with
 * no point grid. Small enough to inline into the page, so the common case —
 * someone opening the page and looking at the map — costs no API round trip.
 */
export interface DestinationSummary extends Destination {
  available: boolean;
  /** Mean across the area -- what the map and the chips show. */
  meanVis: number | null;
  /** Single best cell in the grid; context only, never the headline. */
  bestVis: number | null;
  days: string[];
  generated: string | null;
  cmemsDate: string | null;
  cmemsAgeDays: number | null;
  flags: string[];
  hsMax: number | null;
  gustMax: number | null;
}

export async function destinationSummaries(): Promise<DestinationSummary[]> {
  const list = await destinations();
  return Promise.all(
    list.map(async (d): Promise<DestinationSummary> => {
      const grid = await siteGrid(d.slug);
      if (!grid) {
        return {
          ...d,
          available: false,
          meanVis: null,
          bestVis: null,
          days: [],
          generated: null,
          cmemsDate: null,
          cmemsAgeDays: null,
          flags: [],
          hsMax: null,
          gustMax: null,
        };
      }
      const todayTop = grid.top[0] ?? [];
      return {
        ...d,
        available: true,
        meanVis: grid.meanVis[0] ?? null,
        bestVis: todayTop.length ? todayTop[0].vis : null,
        days: grid.days,
        generated: grid.generated,
        cmemsDate: grid.satellite.cmemsDate,
        cmemsAgeDays: grid.satellite.cmemsAgeDays,
        flags: grid.safety[0]?.flags ?? [],
        hsMax: grid.safety[0]?.hsMax ?? null,
        gustMax: grid.safety[0]?.gustMax ?? null,
      };
    }),
  );
}

// ------------------------------------------------------------------ on demand

/** Snap a tap to the shared cache grid. See SNAP_DEG. */
export function snap(lat: number, lon: number): { lat: number; lon: number } {
  return {
    lat: round(Math.round(lat / SNAP_DEG) * SNAP_DEG, 2),
    lon: round(Math.round(lon / SNAP_DEG) * SNAP_DEG, 2),
  };
}

export function isAreaKey(key: string): boolean {
  return AREA_KEY_RE.test(key);
}

/** Roughly the Indian EEZ box. Keeps taps (and cache entries) on our coasts. */
export function inIndianWaters(lat: number, lon: number): boolean {
  return lat >= 5 && lat <= 25 && lon >= 66 && lon <= 95;
}
