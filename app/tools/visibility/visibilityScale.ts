/**
 * The visibility colour scale, shared by the map and its legend.
 *
 * Sequential ramp, low to high. One hue (the OKLCH hue of FAI's
 * --color-primary), constant chroma, evenly spaced in lightness, anchored so the
 * brightest step IS var(--color-primary). On this dark surface the scale runs dark-end-low,
 * which is the sequential convention for dark mode and also reads correctly:
 * clear water is bright. Checked for monotone lightness, step separation and
 * single hue (4 degrees of spread).
 *
 * The darkest step sits at 1.47:1 against the #060e1b surface. That is the
 * intended recede for a magnitude heatmap rather than an oversight, so it ships
 * with two relief channels: every marker carries MARK_STROKE, so a
 * low-visibility point stays locatable, and the ranked list beside the map
 * states the same numbers as text.
 */
export const RAMP = ["#00363c", "#005d65", "#00848e", "#3faab3", "#69d0da", "var(--color-primary)"] as const;

/** Light outline on every data mark, so the darkest steps remain locatable. */
export const MARK_STROKE = "rgba(var(--fai-primary-rgb),0.38)";

/** Top of the colour scale in metres, when an area doesn't state its own. */
export const DEFAULT_VIS_MAX = 20;

export function visColor(vis: number, visMax: number = DEFAULT_VIS_MAX): string {
  const t = Math.max(0, Math.min(1, vis / (visMax || DEFAULT_VIS_MAX)));
  return RAMP[Math.min(RAMP.length - 1, Math.floor(t * RAMP.length))];
}
