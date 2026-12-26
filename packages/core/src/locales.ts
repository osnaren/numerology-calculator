/**
 * Every language the product speaks. Adding a locale here makes TypeScript demand a
 * translation everywhere a `Localized` value is declared, so nothing ships half translated.
 */
export const LOCALES = ['en', 'ta'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** A value that exists in every supported language. */
export type Localized<T = string> = { readonly [L in Locale]: T };

/** Read a localized value, falling back to the default locale. */
export function pick<T>(value: Localized<T>, locale: Locale): T {
  return value[locale] ?? value[DEFAULT_LOCALE];
}
