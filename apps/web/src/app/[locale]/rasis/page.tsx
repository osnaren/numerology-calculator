import { ELEMENT_LABEL, getGraha, MODALITY_LABEL, RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { RasiExplorer } from '@/features/atlas/rasi-explorer';
import type { RasiPreviewItem } from '@/features/home/acts/sky-fold-chart-act';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'rasis' });
  return buildMetadata({ locale, path: '/rasis', title: t('title'), description: t('lead') });
}

export default async function RasisPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'rasis' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const rasis: RasiPreviewItem[] = RASIS.map((r) => {
    const lord = getGraha(r.lord);
    return {
      id: r.id,
      name: pick(r.name, locale),
      altName: locale === 'ta' ? r.name.en : r.name.ta,
      glyph: r.glyph,
      symbol: pick(r.symbol, locale),
      lordName: pick(lord.name, locale),
      lordId: lord.id,
      element: pick(ELEMENT_LABEL[r.element], locale),
      modality: pick(MODALITY_LABEL[r.modality], locale),
      summary: pick(r.summary, locale),
    };
  });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('rasis'), path: '/rasis' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <RasiExplorer rasis={rasis} />
      </Container>
    </>
  );
}
