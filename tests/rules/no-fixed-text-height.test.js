import { rule, tester } from '../tester.js';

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
