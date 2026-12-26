import type { Locale } from '@naazhi/i18n';
import type { BreadcrumbList, Thing, WithContext } from 'schema-dts';
import { SITE } from '@/config/site';
import { localizedUrl } from './metadata';

/** Renders structured data. `<` is escaped so content can never close the script tag. */
export function JsonLd<T extends Thing>({ data }: { data: WithContext<T> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

export function breadcrumbs(
  locale: Locale,
  items: { name: string; path: string }[],
): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: localizedUrl(locale, item.path),
    })),
  };
}

export const organization = {
  '@type': 'Organization',
  name: SITE.name,
  alternateName: SITE.nameTa,
  url: SITE.url,
  logo: `${SITE.url}/icons/512`,
} as const;
