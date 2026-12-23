/**
 * Reading React Native style objects out of the AST.
 *
 * A style reaches an element inline (`style={{ fontSize: 10 }}`), from a
 * `StyleSheet.create` entry (`style={styles.label}`), or as an array of those
 * (`style={[styles.label, isActive && styles.active]}`). Only literals are
 * judged: a value computed at run time is the app's business, and guessing it
 * would produce false reports, which teach people to switch a rule off.
 */

/** The static value of a node: a number, a string, or undefined. */
export function literalValue(node) {
  if (!node) return undefined;
  if (node.type === 'Literal' && (typeof node.value === 'number' || typeof node.value === 'string')) return node.value;
  if (node.type === 'UnaryExpression' && node.operator === '-' && node.argument.type === 'Literal' && typeof node.argument.value === 'number') {
    return -node.argument.value;
  }
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0].value.cooked;
  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') return literalValue(node.expression);
  return undefined;
}

export function keyName(property) {
  if (property.type !== 'Property' || property.computed) return undefined;
  if (property.key.type === 'Identifier') return property.key.name;
  if (property.key.type === 'Literal') return String(property.key.value);
  return undefined;
}

/** `{ prop: literal }` for the literal properties of an object expression; spreads are skipped. */
export function literalProps(objectNode) {
  const props = {};
  for (const property of objectNode.properties) {
    const name = keyName(property);
    if (name === undefined) continue;
    const value = literalValue(property.value);
    if (value !== undefined) props[name] = { value, node: property };
  }
  return props;
}

export function isStyleSheetCreate(node) {
  return (
    node.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    !node.callee.computed &&
    node.callee.object.type === 'Identifier' &&
    node.callee.object.name === 'StyleSheet' &&
    node.callee.property.type === 'Identifier' &&
    node.callee.property.name === 'create' &&
    node.arguments[0]?.type === 'ObjectExpression'
  );
}

/** Every style object a `StyleSheet.create({...})` call declares. */
export function sheetEntries(call) {
  return call.arguments[0].properties.filter((p) => p.type === 'Property' && p.value.type === 'ObjectExpression').map((p) => p.value);
}

/**
 * Collects `const styles = StyleSheet.create({...})` sheets so that
 * `styles.label` can be resolved — at `Program:exit`, because sheets are
 * usually declared below the component that uses them.
 */
export function createSheetIndex() {
  const sheets = new Map();
  return {
    visitor: {
      VariableDeclarator(node) {
        if (node.id.type === 'Identifier' && node.init && isStyleSheetCreate(node.init)) {
          const entries = new Map();
          for (const property of node.init.arguments[0].properties) {
            const name = keyName(property);
            if (name !== undefined && property.value.type === 'ObjectExpression') entries.set(name, property.value);
          }
          sheets.set(node.id.name, entries);
        }
      },
    },
    /**
     * The style objects an expression may apply, in order (later wins).
     * Both branches of a condition are included: either may be the one shown.
     */
    resolve(expression) {
      const out = [];
      const walk = (node) => {
        if (!node) return;
        if (node.type === 'ObjectExpression') out.push(node);
        else if (node.type === 'ArrayExpression') node.elements.forEach(walk);
        else if (node.type === 'LogicalExpression') walk(node.right);
        else if (node.type === 'ConditionalExpression') {
          walk(node.consequent);
          walk(node.alternate);
        } else if (node.type === 'MemberExpression' && !node.computed && node.object.type === 'Identifier' && node.property.type === 'Identifier') {
          const entry = sheets.get(node.object.name)?.get(node.property.name);
          if (entry) out.push(entry);
        } else if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') walk(node.expression);
      };
      walk(expression);
      return out;
    },
  };
}

/** Merged literal props of the given style objects; later objects override earlier ones. */
export function mergeProps(objects) {
  return Object.assign({}, ...objects.map(literalProps));
}

/** `Text`, `Animated.Text`, … as one dotted string. */
export function elementName(openingElement) {
  const name = openingElement.name;
  if (name.type === 'JSXIdentifier') return name.name;
  if (name.type === 'JSXMemberExpression') {
    const parts = [];
    let node = name;
    while (node.type === 'JSXMemberExpression') {
      parts.unshift(node.property.name);
      node = node.object;
    }
    if (node.type === 'JSXIdentifier') parts.unshift(node.name);
    return parts.join('.');
  }
  return undefined;
}

export function attribute(openingElement, name) {
  return openingElement.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === name);
}

export function attributeExpression(attr) {
  if (!attr || !attr.value) return undefined;
  return attr.value.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value;
}

/** Whether an object expression is a style: inside `StyleSheet.create`, or the value of a JSX `style` attribute. */
export function isStyleObject(node) {
  const parent = node.parent;
  if (!parent) return false;
  if (parent.type === 'Property' && parent.parent?.type === 'ObjectExpression' && parent.parent.parent && isStyleSheetCreate(parent.parent.parent)) {
    return true;
  }
  let at = node;
  while (at.parent && (at.parent.type === 'ArrayExpression' || at.parent.type === 'LogicalExpression' || at.parent.type === 'ConditionalExpression')) {
    at = at.parent;
  }
  return (
    at.parent?.type === 'JSXExpressionContainer' &&
    at.parent.parent?.type === 'JSXAttribute' &&
    typeof at.parent.parent.name.name === 'string' &&
    /style$/i.test(at.parent.parent.name.name)
  );
}
