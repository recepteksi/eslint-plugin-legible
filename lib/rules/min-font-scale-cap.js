import { attributeExpression, literalValue } from '../style.js';
import { MIN_FONT_SCALE_CAP } from '../defaults.js';

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow a maxFontSizeMultiplier that stops text from reaching 200% (WCAG 1.4.4).',
      url: 'https://github.com/recepteksi/eslint-plugin-legible#min-font-scale-cap',
    },
    schema: [{ type: 'object', properties: { min: { type: 'number', minimum: 1 } }, additionalProperties: false }],
    messages: {
      tooLow:
        'maxFontSizeMultiplier {{value}} caps text below {{min}}x, so users who need large text cannot get it. Let the layout grow instead, or cap at {{min}} or more.',
    },
  },
  create(context) {
    const min = context.options[0]?.min ?? MIN_FONT_SCALE_CAP;
    return {
      JSXAttribute(node) {
        if (node.name.name !== 'maxFontSizeMultiplier') return;
        const value = literalValue(attributeExpression(node));
        // 0 means "no cap" in React Native.
        if (typeof value === 'number' && value !== 0 && value < min) {
          context.report({ node, messageId: 'tooLow', data: { value: String(value), min: String(min) } });
        }
      },
    };
  },
};
