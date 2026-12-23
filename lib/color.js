/**
 * WCAG 2.x contrast between two colours written as hex literals.
 *
 * Only opaque hex (`#rgb`, `#rrggbb`, or with a fully opaque alpha) is judged:
 * a translucent colour depends on what is behind it, which a linter cannot see.
 */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const HEX_RADIX = 16;
const SHORT_HEX_MAX = 4;
const LONG_HEX_WITH_ALPHA = 8;
const ALPHA_AT = 6;
const OPAQUE_ALPHA = 'ff';
const CHANNEL_DIGITS = 2;
const CHANNEL_COUNT = 3;
const CHANNEL_STARTS = Array.from({ length: CHANNEL_COUNT }, (_, i) => i * CHANNEL_DIGITS);

/** sRGB → linear light, as defined in WCAG 2.x "relative luminance". */
const CHANNEL_MAX = 255;
const LINEAR_LIMIT = 0.03928;
const LINEAR_SLOPE = 12.92;
const GAMMA_OFFSET = 0.055;
const GAMMA_SCALE = 1.055;
const GAMMA = 2.4;
const RED_WEIGHT = 0.2126;
const GREEN_WEIGHT = 0.7152;
const BLUE_WEIGHT = 0.0722;
/** The flare term WCAG adds to both luminances. */
const FLARE = 0.05;

/** @returns {[number, number, number] | null} */
export function parseOpaqueHex(value) {
  if (typeof value !== 'string') return null;
  const match = HEX.exec(value.trim());
  if (!match) return null;
  let hex = match[1];
  if (hex.length <= SHORT_HEX_MAX) hex = [...hex].map((c) => c + c).join('');
  if (hex.length === LONG_HEX_WITH_ALPHA && hex.slice(ALPHA_AT).toLowerCase() !== OPAQUE_ALPHA) return null;
  return CHANNEL_STARTS.map((at) => parseInt(hex.slice(at, at + CHANNEL_DIGITS), HEX_RADIX));
}

function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / CHANNEL_MAX;
    return s <= LINEAR_LIMIT ? s / LINEAR_SLOPE : ((s + GAMMA_OFFSET) / GAMMA_SCALE) ** GAMMA;
  };
  return RED_WEIGHT * channel(r) + GREEN_WEIGHT * channel(g) + BLUE_WEIGHT * channel(b);
}

/** @returns {number | null} the ratio, 1–21, or null when either colour cannot be judged */
export function contrastRatio(foreground, background) {
  const fg = parseOpaqueHex(foreground);
  const bg = parseOpaqueHex(background);
  if (!fg || !bg) return null;
  const [light, dark] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (light + FLARE) / (dark + FLARE);
}
