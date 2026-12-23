import minFontScaleCap from './lib/rules/min-font-scale-cap.js';
import minFontSize from './lib/rules/min-font-size.js';
import minTouchTarget from './lib/rules/min-touch-target.js';
import noFixedTextHeight from './lib/rules/no-fixed-text-height.js';
import textContrast from './lib/rules/text-contrast.js';
import { contrastRatio } from './lib/color.js';

const rules = {
  'min-font-size': minFontSize,
  'min-font-scale-cap': minFontScaleCap,
  'no-fixed-text-height': noFixedTextHeight,
  'text-contrast': textContrast,
  'min-touch-target': minTouchTarget,
};

const plugin = {
  meta: { name: 'eslint-plugin-legible', version: '0.1.1' },
  rules,
  configs: {},
};

plugin.configs.recommended = {
  name: 'legible/recommended',
  plugins: { legible: plugin },
  // React Native files are JSX, often in plain .js: parse it without asking.
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: Object.fromEntries(Object.keys(rules).map((name) => [`legible/${name}`, 'error'])),
};

export { contrastRatio };
export default plugin;
