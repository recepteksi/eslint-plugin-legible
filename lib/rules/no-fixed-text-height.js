import { attribute, attributeExpression, createSheetIndex, elementName, literalProps } from '../style.js';

const DEFAULT_TEXT = ['Text', 'TextInput', 'Animated.Text'];

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow a fixed height on text, which clips it when the user enlarges their font size.',
      url: 'https://github.com/recepteksi/eslint-plugin-legible#no-fixed-text-height',
    },
    schema: [{ type: 'object', properties: { components: { type: 'array', items: { type: 'string' } } }, additionalProperties: false }],
    messages: {
      fixed: '<{{element}}> has a fixed height of {{height}}: at a larger system font size its text is cut off. Use minHeight.',
    },
  },
  create(context) {
    const components = new Set([...DEFAULT_TEXT, ...(context.options[0]?.components ?? [])]);
    const index = createSheetIndex();
    const pending = [];
    return {
      ...index.visitor,
      JSXOpeningElement(node) {
        const name = elementName(node);
        if (name && components.has(name)) pending.push({ node, name });
      },
      'Program:exit'() {
        for (const { node, name } of pending) {
          const style = attributeExpression(attribute(node, 'style'));
          if (!style) continue;
          for (const object of index.resolve(style)) {
            const height = literalProps(object).height;
            if (height && typeof height.value === 'number') {
              context.report({ node, messageId: 'fixed', data: { element: name, height: String(height.value) } });
            }
          }
        }
      },
    };
  },
};
