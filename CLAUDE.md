# CLAUDE.md

An ESLint plugin (plain ESM JavaScript, no runtime dependencies) with five rules that keep
React Native text legible. Published to npm as `eslint-plugin-legible`.

## Commands

- `npm test` — `node --test`: every `tests/**/*.test.js` (one file per rule, plus `tests/plugin.test.js`).
- `npm run lint` — lints the plugin itself; a bare number is an error.
- `npm pack --dry-run` — what would be published (`files` in package.json).

## Layout

- `index.js` — the plugin object and `configs.recommended`; `index.d.ts` its types.
- `lib/rules/<rule>.js` — one rule per file; `meta.docs.url` points at its README section.
- `lib/defaults.js` — every threshold, with its source (WCAG, Apple HIG, Material). The only file with bare numbers.
- `lib/style.js` — reading literal style values (inline, `StyleSheet.create`, arrays, conditionals).
- `lib/color.js` — WCAG contrast.

## Rules for changes

- A rule judges **literal values only**; never guess at runtime values (no false alarms).
- A new rule: `lib/rules/<name>.js`, `tests/rules/<name>.test.js`, a README section, a row in the README table,
  and `index.js`'s rule map. `tests/plugin.test.js` checks `recommended` turns every rule on.
- A bug fix ships the test that fails without it.
- Every user-visible change gets a CHANGELOG line under `[Unreleased]`.

## Releasing

Bump `package.json`, move `[Unreleased]` to the new version in CHANGELOG.md, commit, then push a `v<x.y.z>`
tag. `release.yml` runs the tests and stages the package on npm (trusted publishing, no token); the owner
approves it on npmjs.com. Never publish from a machine.
