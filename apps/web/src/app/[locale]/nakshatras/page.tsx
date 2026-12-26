import { GANA_LABEL, getGraha, GRAHAS, NAKSHATRAS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { NakshatraExplorer, type NakshatraListItem } from '@/features/atlas/nakshatra-explorer';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'nakshatras' });
  return buildMetadata({
    locale,
    path: '/nakshatras',
    title: t('title'),
    description: t('lead'),
  });
}

export default async function NakshatrasPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nakshatras' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const stars: NakshatraListItem[] = NAKSHATRAS.map((n) => {
    const lord = getGraha(n.lord);
    return {
      id: n.id,
      index: n.index,
      name: pick(n.name, locale),
      altName: locale === 'ta' ? n.name.en : n.name.ta,
      lordId: lord.id,
      lordName: pick(lord.name, locale),
      symbol: pick(n.symbol, locale),
      gana: pick(GANA_LABEL[n.gana], locale),
      summary: pick(n.summary, locale),
    };
  });

  const lords = GRAHAS.map((g) => ({ id: g.id, name: pick(g.name, locale) }));

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('nakshatras'), path: '/nakshatras' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <NakshatraExplorer stars={stars} lords={lords} />
      </Container>
    </>
  );
}
