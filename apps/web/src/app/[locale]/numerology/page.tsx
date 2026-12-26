import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { NumerologyTool } from '@/features/numerology/numerology-tool';
import { grahaCards } from '@/lib/content/graha-cards';
import { numberCards } from '@/lib/content/number-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata, localizedUrl } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'numerology' });
  return buildMetadata({ locale, path: '/numerology', title: t('title'), description: t('lead') });
}

export default async function NumerologyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numerology' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: t('title'),
          description: t('lead'),
          url: localizedUrl(locale, '/numerology'),
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Any',
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        }}
      />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numerology'), path: '/numerology' },
        ])}
      />
      <Container size="wide" className="pt-24 sm:pt-28">
        <NumerologyTool grahas={grahaCards(locale)} numbers={numberCards(locale)} />
      </Container>
    </>
  );
}
