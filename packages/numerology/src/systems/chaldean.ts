import type { NumerologySystem } from '../types';

/**
 * Chaldean (Cheiro) values, the system most Tamil numerologists use and the one the original
 * Naazhi calculator used. Values run 1 to 8; 9 is considered sacred and given to no letter.
 */
export const chaldean: NumerologySystem = {
  id: 'chaldean',
  name: { en: 'Chaldean', ta: 'கல்தேய முறை' },
  description: {
    en: 'Letters by sound, valued 1 to 8. No letter is given 9, held sacred. The system most Tamil numerologists use.',
    ta: 'ஒலியின் அடிப்படையில் எழுத்துகளுக்கு 1 முதல் 8 வரை மதிப்பு. 9 புனித எண் என்பதால் எந்த எழுத்துக்கும் தரப்படுவதில்லை. தமிழ் எண் கணிதர்கள் பெரும்பாலும் பின்பற்றும் முறை.',
  },
  // prettier-ignore
  table: {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8,
  },
  masterNumbers: [],
  usesCompound: true,
};
