import { rule, tester } from '../tester.js';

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
