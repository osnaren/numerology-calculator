import naazhiPlugin from './scripts/commitlint-plugin-naazhi.mjs';

/**
 * Commitlint configuration for Naazhi (adapted from Vertlas).
 *
 * Enforces:
 *   type(scope): emoji short-description
 *
 * The emoji comes *after* the colon, not before the type.
 */

/** @type {import('@commitlint/types').UserConfig} */
const config = {
  plugins: [naazhiPlugin],
  extends: [],
  rules: {
    // Custom plugin rule: validates type, scope, emoji position, and length
    'naazhi-header-format': [2, 'always'],

    // Body leading blank line required when body exists
    'body-leading-blank': [1, 'always'],

    // Footer leading blank line required when footer exists
    'footer-leading-blank': [1, 'always'],
  },
};

export default config;
