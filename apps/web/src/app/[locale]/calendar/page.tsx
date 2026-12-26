import { RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { CalendarExplorer, type SimpleRasi } from '@/features/calendar/calendar-explorer';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'calendarPage' });
  return buildMetadata({ locale, path: '/calendar', title: t('title'), description: t('lead') });
}

export default async function CalendarPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'calendarPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const rasis: SimpleRasi[] = RASIS.map((r) => ({
    id: r.id,
    name: pick(r.name, locale),
    alt: locale === 'ta' ? r.name.en : r.name.ta,
  }));

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('calendar'), path: '/calendar' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <CalendarExplorer locale={locale} rasis={rasis} grahas={grahaCards(locale)} />
      </Container>
    </>
  );
}
