import { GRAHA_BY_NUMBER, type RootNumber } from '@naazhi/core';
import { reduce } from './reduce';
import { numerologySystems } from './systems';
import { hasTamil, tamilToLatin } from './transliterate';
import type { DateReading, Letter, LetterValue, NameReading, NumerologySystem } from './types';

export interface AnalyzeOptions {
  /** System id or object. Defaults to Chaldean. */
  readonly system?: string | NumerologySystem;
}

function resolveSystem(system: AnalyzeOptions['system']): NumerologySystem {
  if (system === undefined) return numerologySystems.defaultItem;
  if (typeof system === 'string')
    return numerologySystems.find(system) ?? numerologySystems.defaultItem;
  return system;
}

/** Latin letters that will be counted: Tamil converted, accents dropped, upper case. */
export function normalizeName(input: string): { normalized: string; transliterated: boolean } {
  const transliterated = hasTamil(input);
  const latin = transliterated ? tamilToLatin(input) : input;
  const normalized = latin
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z\s.'-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { normalized, transliterated };
}

const graha = (root: RootNumber | null) => (root === null ? null : GRAHA_BY_NUMBER[root]);

/** Name number: every letter valued, summed, then reduced to a root 1 to 9. */
export function analyzeName(input: string, options: AnalyzeOptions = {}): NameReading {
  const system = resolveSystem(options.system);
  const { normalized, transliterated } = normalizeName(input);

  const letters: LetterValue[] = [...normalized].map((char, index) => ({
    char,
    index,
    value: /^[A-Z]$/.test(char) ? system.table[char as Letter] : null,
  }));
  const total = letters.reduce((sum, l) => sum + (l.value ?? 0), 0);
  const reduction = reduce(total, system.masterNumbers);

  return {
    systemId: system.id,
    input,
    normalized,
    transliterated,
    letters,
    total,
    compound: total > 9 ? total : null,
    ...reduction,
    graha: graha(reduction.root),
  };
}

export interface SimpleDate {
  readonly year: number;
  /** 1 to 12 */
  readonly month: number;
  /** 1 to 31 */
  readonly day: number;
}

export function isValidDate({ year, month, day }: SimpleDate): boolean {
  if (![year, month, day].every(Number.isInteger)) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

/** Birth number (பிறவி எண்): the day of birth reduced. 23 → 5. */
export function birthNumber(date: SimpleDate): DateReading {
  if (!isValidDate(date)) throw new RangeError('Invalid date');
  const reduction = reduce(date.day);
  return { kind: 'birth', total: date.day, ...reduction, graha: graha(reduction.root) };
}

/** Destiny number (விதி எண்): every digit of the full date summed and reduced. */
export function destinyNumber(date: SimpleDate, options: AnalyzeOptions = {}): DateReading {
  if (!isValidDate(date)) throw new RangeError('Invalid date');
  const system = resolveSystem(options.system);
  const digits = `${date.day}${date.month}${date.year}`;
  const total = [...digits].reduce((s, d) => s + Number(d), 0);
  const reduction = reduce(total, system.masterNumbers);
  return { kind: 'destiny', total, ...reduction, graha: graha(reduction.root) };
}
