import type { Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AgamaShrineMandala } from '@/components/illustrations/agama-shrine-mandala';
import { PageHeader } from '@/components/shared/page-header';
import { GrahaIndex } from '@/features/home/graha-index';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'grahas' });
  return buildMetadata({ locale, path: '/grahas', title: t('title'), description: t('lead') });
}

export default async function GrahasPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const home = await getTranslations({ locale, namespace: 'home' });
  const grahas = grahaCards(locale);

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="space-y-20 pb-24">
        <section className="space-y-8">
          <AdhishthanaRule numeral="௧" label={t('shrineView')} />
          <AgamaShrineMandala grahas={grahas} locale={locale} note={t('agamaNote')} />
        </section>

        <section className="space-y-8">
          <AdhishthanaRule numeral="௨" label={t('listView')} />
          <GrahaIndex grahas={grahas} shadowLabel={home('shadow')} readMore={t('readMore')} />
        </section>
      </Container>
    </>
  );
}
