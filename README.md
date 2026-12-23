# eslint-plugin-legible

ESLint rules that keep React Native text **legible at every size**.

Accessibility plugins for React Native check that buttons have labels and roles.
This one checks what happens to people who turn their system font up, see less
contrast, or have less precise hands: text too small to read, text clipped when
it grows, colours too close to tell apart, and buttons too small to hit.

Every rule judges **literal values only** — `fontSize: 10`, `color: '#999'` — in
inline styles and `StyleSheet.create` sheets. A value computed at run time is
never guessed at, so the rules do not cry wolf.

## Install

```sh
npm install --save-dev eslint-plugin-legible
```

```js
// eslint.config.js
import legible from 'eslint-plugin-legible';

export default [
  legible.configs.recommended,
];
```

ESLint 9 or later, flat config. JSX in `.js` files works with nothing else. ESLint
only picks up `.js`/`.mjs`/`.cjs` by itself, so for `.jsx` say so:

```js
export default [{ files: ['**/*.{js,jsx}'], ...legible.configs.recommended }];
```

For `.ts`/`.tsx`, add it after `typescript-eslint`'s config, which brings the parser:

```js
import tseslint from 'typescript-eslint';

export default [...tseslint.configs.recommended, legible.configs.recommended];
```

## Rules

| Rule | Catches | Why |
|---|---|---|
| [`min-font-size`](#min-font-size) | `fontSize` below 12 | Small text is the first thing low-vision users lose |
| [`no-fixed-text-height`](#no-fixed-text-height) | a fixed `height` on `Text` / `TextInput` | It clips the text when the system font is larger |
| [`min-font-scale-cap`](#min-font-scale-cap) | `maxFontSizeMultiplier` below 2 | Text must be able to reach 200% (WCAG 1.4.4) |
| [`text-contrast`](#text-contrast) | text and background below 4.5:1 (3:1 large) | WCAG 1.4.3 contrast minimum |
| [`min-touch-target`](#min-touch-target) | a touchable under 44×44 with no `hitSlop` | Apple HIG 44pt, Material 48dp, WCAG 2.5.8 |

### `min-font-size`

```jsx
const styles = StyleSheet.create({
  caption: { fontSize: 10 }, // ✗ below 12
  body: { fontSize: 14 },    // ✓
});
```

Option: `{ min: 12 }`.

### `no-fixed-text-height`

```jsx
<TextInput style={{ height: 52 }} />    // ✗ clipped at a large font size
<TextInput style={{ minHeight: 52 }} /> // ✓ grows with its text
```

Resolves `style={styles.x}` and style arrays. Option: `{ components: ['MyText'] }` adds your own text components to `Text`, `TextInput` and `Animated.Text`.

### `min-font-scale-cap`

```jsx
<Text maxFontSizeMultiplier={1.2}>…</Text> // ✗ stops at 120%
<Text maxFontSizeMultiplier={2}>…</Text>   // ✓
```

`0` (no cap) is allowed. Option: `{ min: 2 }`. To catch `allowFontScaling={false}`, pair this plugin with a React Native accessibility plugin that has a font-scaling rule.

### `text-contrast`

```jsx
const styles = StyleSheet.create({
  hint: { color: '#999999', backgroundColor: '#FFFFFF' }, // ✗ 2.85:1
  body: { color: '#595959', backgroundColor: '#FFFFFF' }, // ✓ 7:1
});
<Text style={[styles.onWhite, styles.greyInk]} /> // ✗ judged across the array too
```

Only opaque hex colours are judged — a translucent colour depends on what is behind it. Text of 24 or more, or 18.66 and bold, counts as large. Options: `{ normal: 4.5, large: 3 }`.

### `min-touch-target`

```jsx
<Pressable style={{ width: 24, height: 24 }} />              // ✗
<Pressable style={{ width: 24, height: 24 }} hitSlop={10} /> // ✓ the touch area is larger than it looks
<Pressable style={{ width: 48, height: 48 }} />              // ✓
```

`minWidth` / `minHeight` count. Options: `{ min: 44, components: ['IconButton'] }`.

## Contrast helper

The WCAG formula the rule uses is exported, for checking a theme in a unit test:

```js
import { contrastRatio } from 'eslint-plugin-legible';

expect(contrastRatio(theme.textMuted, theme.background)).toBeGreaterThanOrEqual(4.5);
```

## Licence

MIT
