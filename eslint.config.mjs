import eslint from '@eslint/js';

/**
 * Root ESLint config for repository-level JS/MJS config files and scripts.
 * Workspace apps and packages keep their own configs under apps/* and packages/*.
 */
export default [
  {
    ignores: [
      'apps/**',
      'packages/**',
      'prototypes/**',
      'tools/**',
      'node_modules/**',
      '.next/**',
      '.turbo/**',
      'dist/**',
      'coverage/**',
      '.cache/**',
      '.tmp/**',
      'scratch/**',
    ],
  },
  eslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        Intl: 'readonly',
        console: 'readonly',
        process: 'readonly',
        URL: 'readonly',
      },
    },
    rules: {
      'no-debugger': 'error',
      'object-shorthand': ['error', 'always'],
      'prefer-const': 'error',
    },
  },
];
