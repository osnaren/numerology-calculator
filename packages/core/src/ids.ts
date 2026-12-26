/**
 * Stable identifiers for the building blocks of Tamil josiyam. They double as URL slugs,
 * so they follow common Tamil spellings people search for (suriyan, sani, kettai...).
 * Order matters: grahas follow the weekday order, rasis and nakshatras follow the zodiac.
 */

export const GRAHA_IDS = [
  'suriyan',
  'chandran',
  'sevvai',
  'budhan',
  'guru',
  'sukran',
  'sani',
  'rahu',
  'kethu',
] as const;
export type GrahaId = (typeof GRAHA_IDS)[number];

export const RASI_IDS = [
  'mesham',
  'rishabam',
  'mithunam',
  'kadagam',
  'simmam',
  'kanni',
  'thulam',
  'viruchigam',
  'dhanusu',
  'magaram',
  'kumbam',
  'meenam',
] as const;
export type RasiId = (typeof RASI_IDS)[number];

export const NAKSHATRA_IDS = [
  'aswini',
  'bharani',
  'karthigai',
  'rohini',
  'mirugasirisham',
  'thiruvathirai',
  'punarpoosam',
  'poosam',
  'ayilyam',
  'magam',
  'pooram',
  'uthiram',
  'hastham',
  'chithirai',
  'swathi',
  'visakam',
  'anusham',
  'kettai',
  'moolam',
  'pooradam',
  'uthiradam',
  'thiruvonam',
  'avittam',
  'sadhayam',
  'poorattathi',
  'uthirattathi',
  'revathi',
] as const;
export type NakshatraId = (typeof NAKSHATRA_IDS)[number];

/** Root numbers 1 to 9. */
export const ROOT_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type RootNumber = (typeof ROOT_NUMBERS)[number];

export function isRootNumber(n: unknown): n is RootNumber {
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 9;
}

/** The Indian numerology pairing of root numbers with grahas, as used in Tamil practice. */
export const GRAHA_BY_NUMBER: Readonly<Record<RootNumber, GrahaId>> = {
  1: 'suriyan',
  2: 'chandran',
  3: 'guru',
  4: 'rahu',
  5: 'budhan',
  6: 'sukran',
  7: 'kethu',
  8: 'sani',
  9: 'sevvai',
};

export const NUMBER_BY_GRAHA: Readonly<Record<GrahaId, RootNumber>> = Object.fromEntries(
  Object.entries(GRAHA_BY_NUMBER).map(([n, g]) => [g, Number(n) as RootNumber]),
) as Record<GrahaId, RootNumber>;

/** Degrees of the sidereal zodiac covered by one rasi and one nakshatra. */
export const RASI_SPAN_DEG = 30;
export const NAKSHATRA_SPAN_DEG = 360 / 27;
export const PADAM_SPAN_DEG = NAKSHATRA_SPAN_DEG / 4;
