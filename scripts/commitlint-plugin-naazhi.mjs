/**
 * Custom commitlint plugin to validate the Naazhi commit header pattern.
 *
 * Adapted from vertlas:
 *   type(scope): emoji short-description
 *
 * The emoji comes *after* the colon, not before the type.
 */

/** Allowed commit types. */
const TYPES = ['feat', 'fix', 'docs', 'style', 'refactor', 'test', 'chore', 'perf', 'ci', 'build'];

/** Allowed commit scopes tailored to the Naazhi monorepo. */
const SCOPES = [
  // Apps & workspace packages
  'web',
  'core',
  'numerology',
  'content',
  'i18n',
  'ui',
  'motion',
  'three',
  'audio',
  'config',
  'tools',
  'textures',
  // Cross-cutting concerns
  'docs',
  'ci',
  'deps',
  'seo',
  'a11y',
  'theme',
  'nav',
  'footer',
  'home',
  // Routes & domain features
  'grahas',
  'nakshatras',
  'rasis',
  'calendar',
  'today',
  'glossary',
  'numbers',
  'learn',
  'atlas',
];

const EMOJI_RE = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/u;
const MAX_DESCRIPTION_GRAPHEMES = 50;
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function toGraphemes(text) {
  return [...segmenter.segment(text)].map((part) => part.segment);
}

function validateHeader(rawHeader) {
  const errors = [];

  // Strip UTF-8 BOM if present
  const header = rawHeader.replace(/^\uFEFF/, '');

  const typeMatch = header.match(/^([a-z]+)/);
  if (!typeMatch) {
    errors.push('Header must start with a lowercase type (e.g. feat, fix, docs)');
    return errors;
  }

  const type = typeMatch[1];
  if (!TYPES.includes(type)) {
    errors.push(`Invalid type "${type}". Allowed: ${TYPES.join(', ')}`);
  }

  // Require either "type(scope): " or "type: "
  const scopedMatch = header.match(/^[a-z]+\(([^)]+)\):/);
  const unscopedMatch = header.match(/^[a-z]+:/);

  if (scopedMatch) {
    const scope = scopedMatch[1];
    if (!SCOPES.includes(scope)) {
      errors.push(`Invalid scope "${scope}". Allowed: ${SCOPES.join(', ')}`);
    }
  } else if (!unscopedMatch) {
    errors.push('Missing colon after type or type(scope)');
    return errors;
  }

  const prefixMatch = header.match(/^[a-z]+(\([^)]+\))?:\s*/);
  const afterColon = prefixMatch ? header.slice(prefixMatch[0].length) : '';

  if (afterColon.length === 0) {
    errors.push('Missing description after colon');
    return errors;
  }

  const graphemes = toGraphemes(afterColon);
  const firstGrapheme = graphemes[0] ?? '';

  if (!EMOJI_RE.test(firstGrapheme)) {
    errors.push(`Description must start with an emoji, got "${firstGrapheme}"`);
  } else if (graphemes.slice(1).join('').trim().length === 0) {
    errors.push('Missing short description text after emoji');
  }

  if (graphemes.length > MAX_DESCRIPTION_GRAPHEMES) {
    errors.push(`Description is ${graphemes.length} chars, max is ${MAX_DESCRIPTION_GRAPHEMES}`);
  }

  return errors;
}

/** @type {import('@commitlint/types').Plugin} */
const plugin = {
  rules: {
    'naazhi-header-format': ({ raw }) => {
      const header = (raw ?? '').split('\n')[0] ?? '';
      const errors = validateHeader(header);
      return [errors.length === 0, errors.join('; ')];
    },
  },
};

export default plugin;
