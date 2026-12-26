import { DEFAULT_LOCALE, LOCALES } from '@naazhi/i18n';
import { defineRouting } from 'next-intl/routing';

/**
 * Every page lives under a locale prefix (/en, /ta) so both languages are indexed separately.
 * The first visit picks a language from the browser, then a cookie remembers the choice.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'always',
});
