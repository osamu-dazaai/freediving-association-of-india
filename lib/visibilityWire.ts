/**
 * The shape of a visibility grid on the wire, shared by both ends of it.
 *
 * These live apart from `lib/visibility.ts` on purpose. That module reads the
 * pipeline's output off disk, so it is server-only and a client component may
 * only ever take types from it -- a value import drags `node:fs` into the
 * browser bundle and the build fails. The browser does need these two numbers,
 * so they sit here, where importing them costs nothing.
 */

/**
 * Where a point tuple's per-day visibility figures start. Everything before it
 * is fixed metadata: latitude, longitude, distance from shore, seabed depth in
 * metres, and how that depth was arrived at (a DepthKind).
 */
export const VIS_OFFSET = 5;

/**
 * How far a point's depth can be trusted. ETOPO 2022 is interpolated between
 * sparse soundings close to the Indian coast, so inshore depths are "approx";
 * where no grid covers the point at all, the pipeline falls back to a shelf
 * gradient, which is a "guess".
 */
export const DepthKind = { Guess: 0, Approx: 1, Charted: 2 } as const;
export type DepthKind = (typeof DepthKind)[keyof typeof DepthKind];

/**
 * Bumped whenever a point tuple's layout changes. Grid responses are cached in
 * the browser for up to an hour, so a reader holding the previous layout would
 * otherwise read visibility out of the wrong slot. The client sends this as a
 * query parameter, which puts a new shape at a URL nothing has a stale copy of;
 * a new ETag alone would not do, because within max-age a browser does not
 * revalidate at all.
 */
export const WIRE_VERSION = 3;
