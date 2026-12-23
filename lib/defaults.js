/**
 * Every threshold the rules use, with where it comes from. Each rule takes its
 * own option to override one; these are what you get without it.
 */

/** Smallest body text: Apple's and Material's caption floor. */
export const MIN_FONT_SIZE = 12;

/** Text must be able to reach 200% (WCAG 1.4.4 Resize Text). */
export const MIN_FONT_SCALE_CAP = 2;

/** Apple HIG 44pt; Material asks 48dp, WCAG 2.5.8 asks 24px at the least. */
export const MIN_TOUCH_TARGET = 44;

/** WCAG 1.4.3 Contrast (Minimum), level AA. */
export const CONTRAST_NORMAL = 4.5;
export const CONTRAST_LARGE = 3;

/** WCAG "large text": 18pt (24px), or 14pt (18.66px) bold. */
export const LARGE_TEXT_SIZE = 24;
export const LARGE_BOLD_TEXT_SIZE = 18.66;

/** CSS weights from semibold up count as bold. */
export const BOLD_WEIGHTS = [600, 700, 800, 900];
