import type { ESLint, Linter } from 'eslint';

/** The plugin: five rules and a `recommended` flat config that turns them all on. */
declare const plugin: ESLint.Plugin & {
  configs: { recommended: Linter.Config };
};

/**
 * WCAG 2.x contrast ratio (1–21) between two opaque hex colours, or `null` when
 * either cannot be judged (not a hex literal, or translucent).
 */
export function contrastRatio(foreground: string, background: string): number | null;

export default plugin;
