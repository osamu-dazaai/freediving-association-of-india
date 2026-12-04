/**
 * Apply an alpha to any CSS colour — a hex literal or a `var(--token)`.
 *
 * Appending two hex digits (`${color}30`) only works on a six-digit hex and
 * silently produces an invalid colour for a CSS variable, so colour data that
 * may hold a token goes through here instead. `alphaHex` keeps the old
 * two-digit notation ("30" = 0x30 / 255 ≈ 19%).
 */
export function withAlpha(color: string, alphaHex: string): string {
  const alpha = parseInt(alphaHex, 16);
  if (Number.isNaN(alpha) || alpha < 0 || alpha > 255) {
    throw new Error(`withAlpha: invalid alpha "${alphaHex}"`);
  }
  const pct = Math.round((alpha / 255) * 1000) / 10;
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`;
}
