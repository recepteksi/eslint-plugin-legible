import { isStyleObject, literalProps } from '../style.js';
import { MIN_FONT_SIZE } from '../defaults.js';

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow text smaller than a readable minimum (12 by default).',
      url: 'https://github.com/recepteksi/eslint-plugin-legible#min-font-size',
    },
    schema: [{ type: 'object', properties: { min: { type: 'number', minimum: 1 } }, additionalProperties: false }],
    messages: {
      tooSmall: 'fontSize {{size}} is below the readable minimum of {{min}}. Small text is the first thing low-vision users lose.',
    },
  },
  create(context) {
    const min = context.options[0]?.min ?? MIN_FONT_SIZE;
    return {
      ObjectExpression(node) {
        if (!isStyleObject(node)) return;
        const size = literalProps(node).fontSize;
        if (size && typeof size.value === 'number' && size.value < min) {
          context.report({ node: size.node, messageId: 'tooSmall', data: { size: String(size.value), min: String(min) } });
        }
      },
    };
  },
};
