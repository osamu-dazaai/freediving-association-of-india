/**
 * The point grid for one area, trimmed for the wire.
 *
 *   GET /api/visibility/grid?site=varkala     a featured destination
 *   GET /api/visibility/grid?key=<area key>   a point someone tapped
 *
 * Both read output the pipeline has already written, so this never triggers a
 * model run — a tap is submitted through /api/visibility/forecast and only
 * fetched here once it reports ready.
 *
 * Caching differs by kind, because their lifetimes do:
 *
 *  - a destination is regenerated twice a day, so it is cached for minutes and
 *    may be served stale for a day while it revalidates
 *  - a tapped area is keyed by cell *and date*, so once it exists its content
 *    never changes and it can be cached hard
 *
 * The client also passes ?v=<WIRE_VERSION>, which this ignores. It is there so
 * that changing the point-tuple layout moves the grid to a URL nobody has a
 * stale copy of -- within max-age a browser does not revalidate at all, so a
 * new ETag alone would not reach it.
 *
 * Both also carry an ETag derived from the run that produced them, so a reload
 * costs a 304 rather than the whole grid. s-maxage is set for a shared cache;
 * there is no CDN in front of this today, so the load-bearing layers are the
 * browser cache, the in-process memo in lib/visibility, and the fact that the
 * six destinations are precomputed by cron and cost nothing per visitor.
 */

import { NextResponse } from "next/server";
import { areaGrid, isAreaKey, siteGrid, type CompactGrid } from "@/lib/visibility";
import { WIRE_VERSION } from "@/lib/visibilityWire";

export const dynamic = "force-dynamic";

const DESTINATION_CACHE = "public, max-age=600, s-maxage=1800, stale-while-revalidate=86400";
const TAPPED_CACHE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

function etagFor(grid: CompactGrid): string {
  // The run timestamp plus the point count changes whenever the content does,
  // and the wire version changes whenever its *shape* does -- otherwise a
  // reader holding the previous layout would be told its copy is still current.
  return `W/"${Buffer.from(
    `${WIRE_VERSION}:${grid.generated}:${grid.points.length}`,
  ).toString("base64url")}"`;
}

function respond(request: Request, grid: CompactGrid, cacheControl: string): Response {
  const etag = etagFor(grid);
  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: { ETag: etag, "Cache-Control": cacheControl },
    });
  }
  return NextResponse.json(grid, {
    headers: { ETag: etag, "Cache-Control": cacheControl, Vary: "Accept-Encoding" },
  });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const site = params.get("site");
  const key = params.get("key");

  if (site) {
    // siteGrid validates the slug against the registry, so an unknown or
    // malformed slug can never reach the filesystem.
    const grid = await siteGrid(site);
    if (!grid) {
      return NextResponse.json(
        { error: "No forecast for that destination yet." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }
    return respond(request, grid, DESTINATION_CACHE);
  }

  if (key) {
    if (!isAreaKey(key)) {
      return NextResponse.json(
        { error: "Bad key." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    const grid = await areaGrid(key);
    if (!grid) {
      // Still running, or pruned after its few days on disk.
      return NextResponse.json(
        { error: "That area is not ready." },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      );
    }
    return respond(request, grid, TAPPED_CACHE);
  }

  return NextResponse.json(
    { error: "Pass ?site=<slug> or ?key=<area key>." },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}
