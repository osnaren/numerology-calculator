import type { GrahaId, Localized, RootNumber } from '@naazhi/core';

export type Letter =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

/** A complete A to Z table. TypeScript rejects a table that misses a letter. */
export type LetterTable = Readonly<Record<Letter, number>>;

/**
 * A numerology system is a plugin: an id, a name, a letter table and its reduction rules.
 * Register a new one in `systems/index.ts` and the whole app can offer it.
 */
export interface NumerologySystem {
  readonly id: string;
  readonly name: Localized;
  readonly description: Localized;
  readonly table: LetterTable;
  /**
   * Numbers kept visible before the final reduction (Pythagorean master numbers 11, 22, 33).
   * The root number is still reduced to 1 to 9.
   */
  readonly masterNumbers: readonly number[];
  /** Whether readings in this system lean on the compound (pre-reduction) number. */
  readonly usesCompound: boolean;
}

export interface LetterValue {
  /** Character as it appears in the normalised name. */
  readonly char: string;
  /** Position in the normalised name, spaces included. */
  readonly index: number;
  /** Value from the table, or null for spaces and characters that carry no value. */
  readonly value: number | null;
}

export interface Reduction {
  /** Every number on the way down, e.g. [46, 10, 1]. */
  readonly steps: readonly number[];
  /** The final single digit, or null when nothing was counted. */
  readonly root: RootNumber | null;
  /** First master number met on the way down, if the system keeps any. */
  readonly master: number | null;
}

export interface NameReading extends Reduction {
  readonly systemId: string;
  /** The text the user typed. */
  readonly input: string;
  /** Latin letters actually counted (Tamil converted, accents removed, upper case). */
  readonly normalized: string;
  /** True when the input was Tamil script and was converted first. */
  readonly transliterated: boolean;
  readonly letters: readonly LetterValue[];
  /** Sum of all letter values before any reduction. */
  readonly total: number;
  /** Total when it is above 9, the number Chaldean readings call compound. */
  readonly compound: number | null;
  readonly graha: GrahaId | null;
}

export interface DateReading extends Reduction {
  readonly kind: 'birth' | 'destiny';
  readonly total: number;
  readonly graha: GrahaId | null;
}
