import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import plugin, { contrastRatio } from '../index.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module', parserOptions: { ecmaFeatures: { jsx: true } } },
});
const rule = (name) => plugin.rules[name];

tester.run('min-font-size', rule('min-font-size'), {
  valid: [
    'const s = StyleSheet.create({ body: { fontSize: 12 } });',
    'const a = <Text style={{ fontSize: 16 }} />;',
    'const notAStyle = { fontSize: 8 };',
    'const a = <Text style={{ fontSize: size }} />;',
    { code: 'const s = StyleSheet.create({ x: { fontSize: 14 } });', options: [{ min: 14 }] },
  ],
  invalid: [
    { code: 'const s = StyleSheet.create({ caption: { fontSize: 10 } });', errors: [{ messageId: 'tooSmall' }] },
    { code: 'const a = <Text style={{ fontSize: 11 }} />;', errors: [{ messageId: 'tooSmall' }] },
    { code: 'const a = <Text style={[base, isOn && { fontSize: 9 }]} />;', errors: [{ messageId: 'tooSmall' }] },
    { code: 'const a = <Button labelStyle={{ fontSize: 10 }} />;', errors: [{ messageId: 'tooSmall' }] },
    { code: 'const s = StyleSheet.create({ x: { fontSize: 13 } });', options: [{ min: 14 }], errors: [{ messageId: 'tooSmall' }] },
  ],
});

tester.run('min-font-scale-cap', rule('min-font-scale-cap'), {
  valid: ['const a = <Text maxFontSizeMultiplier={2} />;', 'const a = <Text maxFontSizeMultiplier={0} />;', 'const a = <Text maxFontSizeMultiplier={cap} />;', 'const a = <Text />;'],
  invalid: [
    { code: 'const a = <Text maxFontSizeMultiplier={1.2} />;', errors: [{ messageId: 'tooLow' }] },
    { code: 'const a = <TextInput maxFontSizeMultiplier={1} />;', errors: [{ messageId: 'tooLow' }] },
  ],
});

tester.run('no-fixed-text-height', rule('no-fixed-text-height'), {
  valid: [
    'const a = <Text style={{ minHeight: 40 }} />;',
    'const a = <View style={{ height: 40 }} />;',
    'const a = <Text style={styles.label} />; const styles = StyleSheet.create({ label: { minHeight: 20 } });',
    'const a = <Text style={{ height: h }} />;',
  ],
  invalid: [
    { code: 'const a = <Text style={{ height: 20 }} />;', errors: [{ messageId: 'fixed' }] },
    {
      code: 'const a = <Text style={[styles.base, styles.label]} />; const styles = StyleSheet.create({ base: {}, label: { height: 18 } });',
      errors: [{ messageId: 'fixed' }],
    },
    { code: 'const a = <Animated.Text style={{ height: 20 }} />;', errors: [{ messageId: 'fixed' }] },
    { code: 'const a = <Label style={{ height: 20 }} />;', options: [{ components: ['Label'] }], errors: [{ messageId: 'fixed' }] },
  ],
});

tester.run('text-contrast', rule('text-contrast'), {
  valid: [
    'const s = StyleSheet.create({ x: { color: "#1F2937", backgroundColor: "#FFFFFF" } });',
    'const s = StyleSheet.create({ x: { color: "#767676", backgroundColor: "#FFF" } });',
    'const s = StyleSheet.create({ title: { color: "#949494", backgroundColor: "#FFFFFF", fontSize: 24 } });',
    'const s = StyleSheet.create({ x: { color: "#FFFFFF80", backgroundColor: "#FFFFFF" } });',
    'const s = StyleSheet.create({ x: { color: theme.muted, backgroundColor: "#FFFFFF" } });',
    'const s = StyleSheet.create({ x: { color: "#999999" } });',
  ],
  invalid: [
    { code: 'const s = StyleSheet.create({ hint: { color: "#999999", backgroundColor: "#FFFFFF" } });', errors: [{ messageId: 'low' }] },
    { code: 'const a = <Text style={{ color: "#AAAAAA", backgroundColor: "#FFFFFF" }} />;', errors: [{ messageId: 'low' }] },
    {
      code: 'const a = <Text style={[styles.on, styles.ink]} />; const styles = StyleSheet.create({ on: { backgroundColor: "#FFFFFF" }, ink: { color: "#BBBBBB" } });',
      errors: [{ messageId: 'low' }],
    },
    { code: 'const s = StyleSheet.create({ title: { color: "#AAAAAA", backgroundColor: "#FFFFFF", fontSize: 24 } });', errors: [{ messageId: 'low' }] },
  ],
});

tester.run('min-touch-target', rule('min-touch-target'), {
  valid: [
    'const a = <Pressable style={{ width: 44, height: 44 }} />;',
    'const a = <Pressable style={{ width: 24, height: 24 }} hitSlop={10} />;',
    'const a = <Pressable style={{ width: 24, height: 24, minWidth: 48, minHeight: 48 }} />;',
    'const a = <Pressable style={{ width: 24 }} />;',
    'const a = <Pressable style={({ pressed }) => ({ width: 10, height: 10 })} />;',
  ],
  invalid: [
    { code: 'const a = <Pressable style={{ width: 24, height: 24 }} />;', errors: [{ messageId: 'small' }] },
    {
      code: 'const a = <TouchableOpacity style={styles.icon} />; const styles = StyleSheet.create({ icon: { width: 32, height: 32 } });',
      errors: [{ messageId: 'small' }],
    },
    { code: 'const a = <Pressable style={{ width: 44, height: 44 }} />;', options: [{ min: 48 }], errors: [{ messageId: 'small' }] },
  ],
});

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
