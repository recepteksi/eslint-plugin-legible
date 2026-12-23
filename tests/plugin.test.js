import { describe, it } from 'node:test';
import plugin, { contrastRatio } from '../index.js';

describe('contrastRatio', () => {
  it('matches the WCAG reference values', async () => {
    const { strictEqual } = await import('node:assert');
    strictEqual(contrastRatio('#000000', '#FFFFFF').toFixed(2), '21.00');
    strictEqual(contrastRatio('#767676', '#FFFFFF').toFixed(2), '4.54');
    strictEqual(contrastRatio('#FFF', '#FFF').toFixed(2), '1.00');
    strictEqual(contrastRatio('#00000080', '#FFFFFF'), null);
    strictEqual(contrastRatio('red', '#FFFFFF'), null);
  });
});

describe('recommended config', () => {
  it('turns every rule on', async () => {
    const { deepStrictEqual } = await import('node:assert');
    deepStrictEqual(Object.keys(plugin.configs.recommended.rules).sort(), Object.keys(plugin.rules).map((r) => `legible/${r}`).sort());
  });

  // A plain-JS React Native project used to get "Parsing error: Unexpected token <"
  // from the recommended config alone, before any rule ran.
  it('lints JSX in a plain .js file with no other config', async () => {
    const { Linter } = await import('eslint');
    const { strictEqual } = await import('node:assert');
    const messages = new Linter().verify(
      'export const A = () => <Text style={{ fontSize: 9 }}>hi</Text>;',
      [plugin.configs.recommended],
      'App.js',
    );
    strictEqual(messages.some((m) => m.fatal), false);
    strictEqual(messages.some((m) => m.ruleId === 'legible/min-font-size'), true);
  });
});
