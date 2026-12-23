import { contrastRatio } from '../color.js';
import { BOLD_WEIGHTS, CONTRAST_LARGE, CONTRAST_NORMAL, LARGE_BOLD_TEXT_SIZE, LARGE_TEXT_SIZE } from '../defaults.js';
import { attribute, attributeExpression, createSheetIndex, isStyleObject, literalProps, mergeProps } from '../style.js';

const BOLD = new Set(['bold', ...BOLD_WEIGHTS, ...BOLD_WEIGHTS.map(String)]);
/** Floating-point slack, so a ratio of exactly 4.5 is not reported as 4.4999…. */
const EPSILON = 1e-9;
const RATIO_DECIMALS = 2;

/** WCAG 2.x: large text is 24px, or 18.66px bold (18pt / 14pt bold). */
function isLarge(props) {
  const size = props.fontSize?.value;
  if (typeof size !== 'number') return false;
  return size >= LARGE_TEXT_SIZE || (size >= LARGE_BOLD_TEXT_SIZE && BOLD.has(props.fontWeight?.value));
}

/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow text and background colours that fail WCAG AA contrast (4.5:1, 3:1 for large text).',
      url: 'https://github.com/recepteksi/eslint-plugin-legible#text-contrast',
    },
    schema: [
      {
        type: 'object',
        properties: { normal: { type: 'number', minimum: 1 }, large: { type: 'number', minimum: 1 } },
        additionalProperties: false,
      },
    ],
    messages: {
      low: 'Text {{color}} on {{background}} has a contrast of {{ratio}}:1; it needs {{needed}}:1 to be readable (WCAG 1.4.3).',
    },
  },
  create(context) {
    const normal = context.options[0]?.normal ?? CONTRAST_NORMAL;
    const large = context.options[0]?.large ?? CONTRAST_LARGE;
    const index = createSheetIndex();
    const styleAttributes = [];
    const judged = new Set();

    const judge = (props, node) => {
      const color = props.color?.value;
      const background = props.backgroundColor?.value;
      const ratio = contrastRatio(color, background);
      if (ratio === null) return;
      const needed = isLarge(props) ? large : normal;
      if (ratio + EPSILON < needed) {
        context.report({ node, messageId: 'low', data: { color, background, ratio: ratio.toFixed(RATIO_DECIMALS), needed: String(needed) } });
      }
    };

    return {
      ...index.visitor,
      ObjectExpression(node) {
        if (!isStyleObject(node)) return;
        const props = literalProps(node);
        if (props.color && props.backgroundColor) {
          judged.add(node);
          judge(props, props.color.node);
        }
      },
      JSXOpeningElement(node) {
        const style = attributeExpression(attribute(node, 'style'));
        if (style?.type === 'ArrayExpression') styleAttributes.push(style);
      },
      'Program:exit'() {
        // An array can put the colour and the background in different objects;
        // an object that already holds both was judged on its own.
        for (const style of styleAttributes) {
          const objects = index.resolve(style);
          if (objects.some((object) => judged.has(object))) continue;
          const merged = mergeProps(objects);
          if (merged.color && merged.backgroundColor) judge(merged, style);
        }
      },
    };
  },
};
