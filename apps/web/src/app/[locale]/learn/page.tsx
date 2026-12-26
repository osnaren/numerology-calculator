import { LESSONS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, Container, KuduFrame } from '@naazhi/ui';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { LearnAcademy } from '@/features/learn/learn-academy';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { atlasTools } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return buildMetadata({ locale, path: '/learn', title: t('title'), description: t('lead') });
}

export default async function LearnPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const g = await getTranslations({ locale, namespace: 'glossaryPage' });
  const atlas = atlasTools();

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="space-y-20 pb-24">
        {/* 1. Interactive Cultural Academy — 12 Lessons across 4 Tracks */}
        <section className="space-y-8">
          <AdhishthanaRule numeral="௧" label={t('all')} />
          <LearnAcademy lessons={LESSONS} locale={locale} />
        </section>

        {/* 2. Bilingual Glossary Card */}
        <section className="space-y-8">
          <AdhishthanaRule numeral="௨" label={nav('glossary')} />
          <KuduFrame
            crown
            className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"
          >
            <div className="space-y-2">
              <p className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-gold uppercase">
                <BookOpen className="size-4" aria-hidden /> {g('eyebrow')}
              </p>
              <h2 className="font-display text-3xl text-ink sm:text-4xl">{g('title')}</h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
                {g('lead')}
              </p>
            </div>
            <Link
              href="/glossary"
              className={buttonClasses({ variant: 'primary', size: 'md', className: 'shrink-0' })}
            >
              {nav('glossary')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </KuduFrame>
        </section>

        {/* 3. Sky Atlas Reference Guides */}
        <section className="space-y-8">
          <AdhishthanaRule
            numeral="௩"
            label={locale === 'ta' ? 'வானியல் குறிப்புக் களஞ்சியம்' : 'Sky Atlas Reference'}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {atlas.map((item) => (
              <Link
                key={item.id}
                href={item.href!}
                className="group flex flex-col justify-between gap-3 border border-line bg-surface p-6 transition-colors hover:border-gold"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-2xl text-ink group-hover:text-gold-bright">
                    {pick(item.title, locale)}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {pick(item.description, locale)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-bright">
                  {nav('explore')} <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </>
  );
}
