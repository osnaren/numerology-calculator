import type { Locale, Messages } from '@naazhi/i18n';
import type { routing } from './routing';

declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: Messages;
  }
}

export type { Locale };
