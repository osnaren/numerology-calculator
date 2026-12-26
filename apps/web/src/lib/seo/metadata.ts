import { LOCALES, type Locale } from '@naazhi/i18n';
import type { Metadata } from 'next';
import { OG_LOCALE, SITE } from '@/config/site';

export interface PageSeo {
  locale: Locale;
  /** Path without locale, starting with "/" ("/" for home). */
  path: string;
  title: string;
  description: string;
  /** Use the title as-is, without the " · Naazhi" suffix. */
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
}

export function localizedUrl(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return `${SITE.url}/${locale}${clean}`;
}

/** Canonical URL plus hreflang alternates for every locale, with English as x-default. */
export function alternates(path: string): NonNullable<Metadata['alternates']> {
  const languages: Record<string, string> = Object.fromEntries(
    LOCALES.map((l) => [l === 'ta' ? 'ta-IN' : 'en-IN', localizedUrl(l, path)]),
  );
  languages['x-default'] = localizedUrl('en', path);
  return { languages };
}

/**
 * One call per page builds title, description, canonical, hreflang, OpenGraph and Twitter tags.
 * OpenGraph images come from the nearest opengraph-image file, so they are not set here.
 */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle,
  type = 'website',
}: PageSeo): Metadata {
  const url = localizedUrl(locale, path);
  return {
    metadataBase: new URL(SITE.url),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, ...alternates(path) },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: locale === 'ta' ? SITE.nameTa : SITE.name,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}
