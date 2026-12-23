# Changelog

All notable changes to this package. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- TypeScript declarations (`index.d.ts`), so `eslint.config.ts` files get types.

### Changed
- Tests are one file per rule.

## [0.1.1] - 2026-12-23

### Fixed
- `configs.recommended` parses JSX by itself. A plain-JavaScript React Native
  project got `Parsing error: Unexpected token <` from the config alone.

### Changed
- Every threshold is a named constant with its source, in `lib/defaults.js`.

## [0.1.0] - 2026-12-23

### Added
- Rules `min-font-size`, `no-fixed-text-height`, `min-font-scale-cap`,
  `text-contrast`, `min-touch-target`, and the `recommended` config.
- `contrastRatio()` helper.

[Unreleased]: https://github.com/recepteksi/eslint-plugin-legible/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/recepteksi/eslint-plugin-legible/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/recepteksi/eslint-plugin-legible/releases/tag/v0.1.0
