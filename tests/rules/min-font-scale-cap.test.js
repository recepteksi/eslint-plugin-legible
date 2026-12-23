import { rule, tester } from '../tester.js';

tester.run('min-font-scale-cap', rule('min-font-scale-cap'), {
  valid: ['const a = <Text maxFontSizeMultiplier={2} />;', 'const a = <Text maxFontSizeMultiplier={0} />;', 'const a = <Text maxFontSizeMultiplier={cap} />;', 'const a = <Text />;'],
  invalid: [
    { code: 'const a = <Text maxFontSizeMultiplier={1.2} />;', errors: [{ messageId: 'tooLow' }] },
    { code: 'const a = <TextInput maxFontSizeMultiplier={1} />;', errors: [{ messageId: 'tooLow' }] },
  ],
});
