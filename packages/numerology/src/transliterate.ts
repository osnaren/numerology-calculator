/**
 * Tamil script to Latin letters, the way names are usually spelled in English in Tamil Nadu
 * (முருகன் → murugan, தங்கம் → thangam, கார்த்திக் → karthik).
 *
 * Tamil writes one letter for sounds English spells several ways, so any conversion is a best
 * guess. The UI always shows the result and lets people correct their own spelling, which is
 * what numerology counts anyway.
 */

const TAMIL_RANGE = /[\u0B80-\u0BFF]/;
export const hasTamil = (text: string): boolean => TAMIL_RANGE.test(text);

const VOWELS: Record<string, string> = {
  அ: 'a',
  ஆ: 'a',
  இ: 'i',
  ஈ: 'ee',
  உ: 'u',
  ஊ: 'oo',
  எ: 'e',
  ஏ: 'e',
  ஐ: 'ai',
  ஒ: 'o',
  ஓ: 'o',
  ஔ: 'au',
};

const SIGNS: Record<string, string> = {
  'ா': 'a',
  'ி': 'i',
  'ீ': 'ee',
  'ு': 'u',
  'ூ': 'oo',
  'ெ': 'e',
  'ே': 'e',
  'ை': 'ai',
  'ொ': 'o',
  'ோ': 'o',
  'ௌ': 'au',
};

const PULLI = '்';
const AYTHAM = 'ஃ';

/** Consonants whose sound does not change with position. */
const PLAIN: Record<string, string> = {
  ங: 'n',
  ண: 'n',
  ந: 'n',
  ன: 'n',
  ம: 'm',
  ய: 'y',
  ர: 'r',
  ல: 'l',
  வ: 'v',
  ழ: 'zh',
  ள: 'l',
  ற: 'r',
  ஜ: 'j',
  ஷ: 'sh',
  ஸ: 's',
  ஹ: 'h',
  ஶ: 'sh',
};

const VARIABLE = new Set(['க', 'ச', 'ட', 'த', 'ப', 'ஞ']);
const NASALS = new Set(['ங', 'ஞ', 'ண', 'ந', 'ம', 'ன']);

interface Unit {
  /** Base consonant, or null for an independent vowel or other character. */
  readonly consonant: string | null;
  /** Vowel sound that follows ('' after a pulli). */
  readonly vowel: string;
  /** Raw character for anything that is not Tamil. */
  readonly raw?: string;
}

function tokenize(text: string): Unit[] {
  const units: Unit[] = [];
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!;
    const next = chars[i + 1];
    if (VOWELS[ch] !== undefined) {
      units.push({ consonant: null, vowel: VOWELS[ch] });
    } else if (PLAIN[ch] !== undefined || VARIABLE.has(ch)) {
      if (next === PULLI) {
        units.push({ consonant: ch, vowel: '' });
        i++;
      } else if (next !== undefined && SIGNS[next] !== undefined) {
        units.push({ consonant: ch, vowel: SIGNS[next] });
        i++;
      } else {
        units.push({ consonant: ch, vowel: 'a' });
      }
    } else if (ch === AYTHAM) {
      units.push({ consonant: null, vowel: '', raw: 'h' });
    } else if (SIGNS[ch] !== undefined || ch === PULLI) {
      // A stray sign with no consonant: ignore it.
    } else {
      units.push({ consonant: null, vowel: '', raw: ch });
    }
  }
  return units;
}

function isVowelEnd(u: Unit | undefined): boolean {
  return u !== undefined && u.raw === undefined && u.vowel !== '';
}

/** Sound of a position-dependent consonant given its neighbours. */
function variableSound(c: string, prev: Unit | undefined, vowel: string): string {
  const doubledSecond = prev?.consonant === c && prev.vowel === '';
  // A consonant with a pulli (no vowel) is said voiceless: பக்தி → bakthi, வசந்த் → vasanth.
  if (vowel === '' && !doubledSecond) {
    return { க: 'k', ச: 'ch', ட: 't', த: 'th', ப: 'p', ஞ: 'n' }[c] ?? '';
  }
  const atStart = prev === undefined || prev.raw !== undefined;
  const afterNasal = prev?.consonant != null && prev.vowel === '' && NASALS.has(prev.consonant);
  const doubled = prev?.consonant === c && prev.vowel === '';
  const afterVowel = isVowelEnd(prev);
  switch (c) {
    case 'க':
      return doubled ? 'k' : afterNasal || afterVowel ? 'g' : 'k';
    case 'ச':
      return doubled ? '' : afterNasal ? 'j' : 's';
    case 'ட':
      return doubled ? 't' : afterNasal || afterVowel ? 'd' : atStart ? 'd' : 't';
    case 'த':
      return doubled ? 'h' : afterNasal || afterVowel ? 'dh' : 'th';
    case 'ப':
      return doubled ? 'p' : afterNasal && prev?.consonant === 'ம' ? 'b' : 'p';
    case 'ஞ':
      return atStart ? 'gn' : 'n';
    default:
      return '';
  }
}

export function tamilToLatin(text: string): string {
  const units = tokenize(text.normalize('NFC'));
  let out = '';
  for (let i = 0; i < units.length; i++) {
    const u = units[i]!;
    const prev = units[i - 1];
    const next = units[i + 1];
    if (u.raw !== undefined) {
      out += u.raw;
      continue;
    }
    if (u.consonant === null) {
      out += u.vowel;
      continue;
    }
    const c = u.consonant;

    // ஸ்ரீ is written "Sri" by convention.
    if (c === 'ஸ' && u.vowel === '' && next?.consonant === 'ர' && next.vowel === 'ee') {
      out += 'sri';
      i++;
      continue;
    }
    // ற்ற sounds "tr" (வெற்றி → vetri); ன்ற sounds "ndr" (தென்றல் → thendral).
    if (c === 'ற' && u.vowel === '' && next?.consonant === 'ற') {
      out += 'tr' + next.vowel;
      i++;
      continue;
    }
    if (c === 'ற' && prev?.consonant === 'ன' && prev.vowel === '') {
      out += 'dr' + u.vowel;
      continue;
    }
    // A doubled த (முத்து) is written once as "th"; the second takes the vowel.
    if (c === 'த' && u.vowel === '' && next?.consonant === 'த') {
      out += 't';
      continue;
    }
    // க்ஷ is "ksh" (லக்ஷ்மி → lakshmi).
    if (c === 'க' && u.vowel === '' && next?.consonant === 'ஷ') {
      out += 'k';
      continue;
    }

    const sound = VARIABLE.has(c) ? variableSound(c, prev, u.vowel) : PLAIN[c]!;
    out += sound + u.vowel;
  }
  return out;
}
