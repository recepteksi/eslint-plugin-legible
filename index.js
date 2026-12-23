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
  meta: { name: 'eslint-plugin-react-native-readability', version: '0.1.0' },
  rules,
  configs: {},
};

plugin.configs.recommended = {
  name: 'react-native-readability/recommended',
  plugins: { 'react-native-readability': plugin },
  rules: Object.fromEntries(Object.keys(rules).map((name) => [`react-native-readability/${name}`, 'error'])),
};

export { contrastRatio };
export default plugin;
