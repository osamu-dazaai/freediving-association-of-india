/**
 * On-demand visibility forecast — submit a tapped point, then poll it.
 *
 *   POST /api/visibility/forecast  {"lat":11.9,"lon":79.8}
 *   GET  /api/visibility/forecast?key=<key>
 *
 * This is a guarded proxy in front of the pipeline's local API (VIZ_API).
 * A miss there costs a ~10-60 s model run and a Copernicus request, so the
 * guarding matters more than the proxying:
 *
 *  1. taps are snapped to a ~5.5 km grid, so neighbouring taps share one run
 *  2. a per-IP window here sheds load before it reaches Node's worker
 *  3. the real client IP is forwarded, so the pipeline's own per-IP limiter
 *     stays per-user — without it every request would look like 127.0.0.1 and
 *     one person could exhaust the allowance for everybody
 *  4. taps outside Indian waters are refused, so the disk cache can't be
 *     filled with cells nobody asked for
 *
 * Step 2 lives in the app so the limit holds however the site is hosted.
 */

import { NextResponse } from "next/server";
import { VIZ_API, inIndianWaters, isAreaKey, snap } from "@/lib/visibility";

export const dynamic = "force-dynamic";

/** Per-IP submissions allowed per window. Deliberately below the pipeline's own
 *  limit (8/60 s) so this sheds first and gives a clearer message. */
const RATE_N = 6;
const RATE_WINDOW_MS = 60_000;
/** Cap the bookkeeping so a spread of client IPs can't grow it without bound. */
const RATE_MAX_IPS = 5_000;

const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for") ?? "";
  const first = fwd.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

function rateOk(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_N) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > RATE_MAX_IPS) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
      if (hits.size <= RATE_MAX_IPS) break;
    }
  }
  return true;
}

const NO_STORE = { "Cache-Control": "no-store" } as const;

async function callPipeline(path: string, init: RequestInit, ip: string): Promise<Response> {
  if (!VIZ_API) {
    return NextResponse.json(
      { error: "Forecasts for a tapped spot aren't available right now." },
      { status: 503, headers: NO_STORE },
    );
  }
  return fetch(`${VIZ_API}${path}`, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      // See note 3 above — this is what keeps per-IP limiting meaningful.
      "X-Forwarded-For": ip,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!rateOk(ip)) {
    return NextResponse.json(
      { error: "Too many spots requested. Wait a minute and try again." },
      { status: 429, headers: NO_STORE },
    );
  }

  let lat: number;
  let lon: number;
  try {
    const body = (await request.json()) as { lat?: unknown; lon?: unknown };
    lat = Number(body.lat);
    lon = Number(body.lon);
  } catch {
    return NextResponse.json({ error: "Send JSON {lat, lon}." }, { status: 400, headers: NO_STORE });
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return NextResponse.json({ error: "Send JSON {lat, lon}." }, { status: 400, headers: NO_STORE });
  }
  if (!inIndianWaters(lat, lon)) {
    return NextResponse.json(
      { error: "That point is outside Indian waters." },
      { status: 400, headers: NO_STORE },
    );
  }

  const cell = snap(lat, lon);
  try {
    const upstream = await callPipeline(
      "/api/forecast",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cell),
      },
      ip,
    );
    const payload = (await upstream.json()) as Record<string, unknown>;
    return NextResponse.json(
      { ...payload, snapped: cell },
      { status: upstream.status, headers: NO_STORE },
    );
  } catch {
    return NextResponse.json(
      { error: "The forecast service is not responding." },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!isAreaKey(key)) {
    return NextResponse.json({ error: "Bad key." }, { status: 400, headers: NO_STORE });
  }
  try {
    const upstream = await callPipeline(
      `/api/forecast?key=${encodeURIComponent(key)}`,
      { method: "GET" },
      clientIp(request),
    );
    const payload = (await upstream.json()) as Record<string, unknown>;
    return NextResponse.json(payload, { status: upstream.status, headers: NO_STORE });
  } catch {
    return NextResponse.json(
      { error: "The forecast service is not responding." },
      { status: 503, headers: NO_STORE },
    );
  }
}
