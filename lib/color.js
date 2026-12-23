/**
 * WCAG 2.x contrast between two colours written as hex literals.
 *
 * Only opaque hex (`#rgb`, `#rrggbb`, or with a fully opaque alpha) is judged:
 * a translucent colour depends on what is behind it, which a linter cannot see.
 */
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** @returns {[number, number, number] | null} */
export function parseOpaqueHex(value) {
  if (typeof value !== 'string') return null;
  const match = HEX.exec(value.trim());
  if (!match) return null;
  let hex = match[1];
  if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
  if (hex.length === 8 && hex.slice(6).toLowerCase() !== 'ff') return null;
  return [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

function luminance([r, g, b]) {
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** @returns {number | null} the ratio, 1–21, or null when either colour cannot be judged */
export function contrastRatio(foreground, background) {
  const fg = parseOpaqueHex(foreground);
  const bg = parseOpaqueHex(background);
  if (!fg || !bg) return null;
  const [light, dark] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
