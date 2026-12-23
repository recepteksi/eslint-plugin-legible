import { rule, tester } from '../tester.js';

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
