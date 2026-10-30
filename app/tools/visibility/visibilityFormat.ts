import { DepthKind } from "@/lib/visibilityWire";

/**
 * The words and number formats this tool shows, kept out of the components so
 * the map and the selected-spot panel label the same thing the same way.
 */

/** How a forecast day is written in the day buttons and the selected panel. */
export function dayLabel(iso: string, index: number): string {
  if (index === 0) return "Today";
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/**
 * Degrees and decimal minutes -- 08°43.947'N -- which is how a marine
 * plotter and SailFreeGPS display a position. Shown next to decimal degrees so
 * a diver comparing the phone in their hand with the console in front of them
 * is not converting in their head.
 */
export function dmm(value: number, axis: "lat" | "lon"): string {
  const hemi = axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const min = (abs - deg) * 60;
  return `${String(deg).padStart(axis === "lat" ? 2 : 3, "0")}\u00b0${min
    .toFixed(3)
    .padStart(6, "0")}'${hemi}`;
}

/**
 * A seabed depth as a diver should read it. Only depths beyond the inshore band
 * come without a qualifier: inside it the open grids are interpolated, not
 * surveyed, and with no grid at all the figure is a shelf-gradient guess.
 */
export function depthText(depthM: number, kind: DepthKind): string {
  if (kind === DepthKind.Guess) return `~${depthM} m (guess)`;
  if (kind === DepthKind.Approx) return `~${depthM} m (approx.)`;
  return `~${depthM} m`;
}

/**
 * The pipeline's failure text is written for a log, not a diver. Anything not
 * recognised here collapses to one plain sentence rather than leaking an
 * internal message to the page.
 */
export function friendlyError(message: string | undefined, code: number): string {
  if (code === 429) return "Too many spots requested. Wait a minute.";
  if (code === 503) return "The forecast queue is busy. Try again shortly.";
  if (!message) return "Couldn't build that area.";
  if (/Secchi|satellite value/i.test(message)) {
    return "No satellite water data there. Try a point further offshore.";
  }
  if (/timed out/i.test(message)) return "That area took too long. Try again.";
  if (/outside Indian waters/i.test(message)) return message;
  return "Couldn't build that area.";
}
