import { attribute, attributeExpression, createSheetIndex, elementName, mergeProps } from '../style.js';
import { MIN_TOUCH_TARGET } from '../defaults.js';

const DEFAULT_TOUCHABLES = ['Pressable', 'TouchableOpacity', 'TouchableHighlight', 'TouchableWithoutFeedback', 'TouchableNativeFeedback'];

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow touch targets smaller than 44×44 without a hitSlop (Apple HIG 44pt; Material 48dp; WCAG 2.5.8).',
      url: 'https://github.com/recepteksi/eslint-plugin-legible#min-touch-target',
    },
    schema: [
      {
        type: 'object',
        properties: { min: { type: 'number', minimum: 1 }, components: { type: 'array', items: { type: 'string' } } },
        additionalProperties: false,
      },
    ],
    messages: {
      small: '<{{element}}> is {{width}}×{{height}}, smaller than {{min}}×{{min}}: hard to hit with a finger or a tremor. Make it larger or add hitSlop.',
    },
  },
  create(context) {
    const min = context.options[0]?.min ?? MIN_TOUCH_TARGET;
    const components = new Set([...DEFAULT_TOUCHABLES, ...(context.options[0]?.components ?? [])]);
    const index = createSheetIndex();
    const pending = [];
    const size = (props, fixed, floor) => {
      const value = props[fixed]?.value;
      const least = props[floor]?.value;
      if (typeof value !== 'number') return undefined;
      return typeof least === 'number' ? Math.max(value, least) : value;
    };
    return {
      ...index.visitor,
      JSXOpeningElement(node) {
        const name = elementName(node);
        if (name && components.has(name) && !attribute(node, 'hitSlop')) pending.push({ node, name });
      },
      'Program:exit'() {
        for (const { node, name } of pending) {
          const style = attributeExpression(attribute(node, 'style'));
          if (!style || style.type === 'ArrowFunctionExpression' || style.type === 'FunctionExpression') continue;
          const props = mergeProps(index.resolve(style));
          const width = size(props, 'width', 'minWidth');
          const height = size(props, 'height', 'minHeight');
          if (width !== undefined && height !== undefined && (width < min || height < min)) {
            context.report({ node, messageId: 'small', data: { element: name, width: String(width), height: String(height), min: String(min) } });
          }
        }
      },
    };
  },
};
