/**
 * Lints the plugin itself. Every threshold lives in lib/defaults.js or as a
 * named constant beside the formula it belongs to, so a bare number is an error.
 */
export default [
  {
    files: ['index.js', 'lib/**/*.js'],
    languageOptions: { sourceType: 'module' },
    rules: {
      'no-magic-numbers': ['error', { ignore: [0, 1, -1], ignoreArrayIndexes: true, enforceConst: true }],
      'no-unused-vars': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },
  {
    // The one place the numbers are written down.
    files: ['lib/defaults.js'],
    rules: { 'no-magic-numbers': 'off' },
  },
];
