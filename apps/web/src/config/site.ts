/**
 * Site-wide constants. The brand name lives here and in the i18n messages only,
 * so a rename never touches components.
 */
export const SITE = {
  name: 'Naazhi',
  nameTa: 'நாழி',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://naazhi.vercel.app').replace(/\/$/, ''),
  repo: 'https://github.com/osnaren/naazhi',
  author: 'OSLabs',
  themeColor: '#0c0a09',
} as const;

/** OpenGraph locale codes. */
export const OG_LOCALE = { en: 'en_IN', ta: 'ta_IN' } as const;
