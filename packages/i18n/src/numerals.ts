import type { Locale } from '@naazhi/core';

const TAMIL_DIGITS = ['௦', '௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'] as const;

export type NumeralScript = 'latin' | 'tamil';

/** Write digits with Tamil numerals: 27 → ௨௭. */
export function toTamilNumerals(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => TAMIL_DIGITS[Number(d)]!);
}

/** Format a whole number for display in the chosen script. */
export function formatNumber(value: number, script: NumeralScript = 'latin'): string {
  return script === 'tamil' ? toTamilNumerals(value) : String(value);
}

/** BCP 47 tag for Intl formatters. */
export function intlLocale(locale: Locale): string {
  return locale === 'ta' ? 'ta-IN' : 'en-IN';
}
