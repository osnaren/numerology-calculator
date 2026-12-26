/** Shared motion vocabulary so every animation feels like part of one sky. */
export const EASE = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  celestial: 'power3.out',
  soft: 'sine.inOut',
} as const;

export const DURATION = {
  fast: 0.35,
  base: 0.8,
  slow: 1.4,
  drift: 6,
} as const;

/** Stagger between letters, words and cards. */
export const STAGGER = {
  letter: 0.035,
  word: 0.08,
  card: 0.12,
} as const;
