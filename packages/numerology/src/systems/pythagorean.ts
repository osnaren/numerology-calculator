import type { Letter, LetterTable, NumerologySystem } from '../types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') as Letter[];

/** Pythagorean values follow alphabet order in rows of nine: A=1 ... I=9, J=1 ... */
const table = Object.fromEntries(ALPHABET.map((l, i) => [l, (i % 9) + 1])) as LetterTable;

export const pythagorean: NumerologySystem = {
  id: 'pythagorean',
  name: { en: 'Pythagorean', ta: 'பித்தகோரஸ் முறை' },
  description: {
    en: 'Letters by alphabet order, valued 1 to 9. Common in Western numerology, with master numbers 11, 22 and 33.',
    ta: 'அகர வரிசைப்படி எழுத்துகளுக்கு 1 முதல் 9 வரை மதிப்பு. மேற்கத்திய எண் கணிதத்தில் பரவலானது, 11, 22, 33 ஆகிய முதன்மை எண்களுடன்.',
  },
  table,
  masterNumbers: [11, 22, 33],
  usesCompound: false,
};
