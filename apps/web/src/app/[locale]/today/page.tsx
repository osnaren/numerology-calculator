import { NAKSHATRAS, RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { TodayDashboard } from '@/features/today/today-dashboard';
import { grahaCards } from '@/lib/content/graha-cards';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'todayPage' });
  return buildMetadata({ locale, path: '/today', title: t('title'), description: t('lead') });
}

export default async function TodayPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'todayPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  const starNames = Object.fromEntries(NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)]));
  const rasiNames = Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)]));

  const faqs = [
    { q: t('faqs.q1'), a: t('faqs.a1') },
    { q: t('faqs.q2'), a: t('faqs.a2') },
    { q: t('faqs.q3'), a: t('faqs.a3') },
    { q: t('faqs.q4'), a: t('faqs.a4') },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('today'), path: '/today' },
        ])}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="space-y-20 pb-24">
        <TodayDashboard
          locale={locale}
          grahas={grahaCards(locale)}
          starNames={starNames}
          rasiNames={rasiNames}
        />

        {/* Bilingual SEO & Educational FAQ Block */}
        <section className="space-y-8">
          <AdhishthanaRule numeral="௬" label={t('faqTitle')} />
          <div className="border-t border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl text-ink lang-ta:text-lg">
                  {f.q}
                  <span className="text-2xl text-gold transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </>
  );
}
