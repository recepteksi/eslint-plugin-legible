import { rule, tester } from '../tester.js';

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
