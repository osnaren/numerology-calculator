import type { Locale } from '@naazhi/core';
import en from '../messages/en.json';
import ta from '../messages/ta.json';

/**
 * The message shape every locale must provide, taken from `messages/en.json`. A key missing
 * from another language's file is a type error; the tests also catch extra keys.
 */
export type Messages = typeof en;

export * from './numerals';
export { LOCALES, DEFAULT_LOCALE, isLocale, pick, type Locale, type Localized } from '@naazhi/core';

export const MESSAGES: Readonly<Record<Locale, Messages>> = { en, ta };

/** Native names for the language switch. */
export const LOCALE_LABELS: Readonly<Record<Locale, { native: string; short: string }>> = {
  en: { native: 'English', short: 'EN' },
  ta: { native: 'தமிழ்', short: 'த' },
};
