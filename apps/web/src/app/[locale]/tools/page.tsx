import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, Container, KuduFrame } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BrassLamp } from '@/components/illustrations/brass-lamp';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { atlasTools, instrumentTools } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  return buildMetadata({
    locale,
    path: '/tools',
    title: t('title'),
    description: t('lead'),
  });
}

export default async function ToolsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'toolsPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  // Strictly interactive calculators & live instruments (reference atlas & lessons live separately)
  const instruments = instrumentTools();
  const live = instruments.filter((item) => item.status === 'live' && item.href);
  const upcoming = instruments.filter((item) => item.status !== 'live');
  const atlas = atlasTools();

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('tools'), path: '/tools' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />

      <Container size="wide" className="space-y-20 pb-24">
        {/* 1. Live Interactive Calculators & Instruments */}
        <section className="space-y-8">
          <AdhishthanaRule numeral="௧" label={t('liveCount', { n: live.length })} />
          <div className="grid gap-6 md:grid-cols-2">
            {live.map((tool) => (
              <KuduFrame
                key={tool.id}
                crown
                interactive
                className="flex flex-col justify-between gap-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <p className="font-mono text-[0.65rem] tracking-[0.18em] text-gold-bright uppercase">
                      {t('phaseBadge', { n: tool.phase })} · {tool.pillar}
                    </p>
                    <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
                      {pick(tool.title, locale)}
                    </h2>
                    <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
                      {pick(tool.description, locale)}
                    </p>
                  </div>
                  <BrassLamp state="lit" className="h-18 w-12 shrink-0" />
                </div>
                <div>
                  <Link
                    href={tool.href!}
                    className={buttonClasses({ variant: 'primary', size: 'md' })}
                  >
                    {t('openTool')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </KuduFrame>
            ))}
          </div>
        </section>

        {/* 2. Upcoming Calculators (Phases 2–5) */}
        <section className="space-y-8">
          <AdhishthanaRule numeral="௨" label={t('plannedCount', { n: upcoming.length })} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((tool) => (
              <div
                key={tool.id}
                className="flex items-start justify-between gap-4 border border-line bg-surface/55 p-6"
              >
                <div className="space-y-2">
                  <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted uppercase">
                    {t('phaseBadge', { n: tool.phase })} · {tool.status}
                  </p>
                  <h2 className="font-display text-2xl leading-tight text-ink">
                    {pick(tool.title, locale)}
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    {pick(tool.description, locale)}
                  </p>
                </div>
                <BrassLamp
                  state={tool.status === 'building' ? 'kindled' : 'waiting'}
                  className="h-14 w-10 shrink-0 opacity-80"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. Clear Pointer to Reference Atlas & Learning Material */}
        <section className="space-y-8">
          <AdhishthanaRule
            numeral="௩"
            label={locale === 'ta' ? 'வானியல் களஞ்சியம் & கற்றல்' : 'Sky Atlas & Learning Library'}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {atlas.map((item) => (
              <Link
                key={item.id}
                href={item.href!}
                className="group flex flex-col justify-between gap-3 border border-line bg-surface p-5 transition-colors hover:border-gold"
              >
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl text-ink group-hover:text-gold-bright">
                    {pick(item.title, locale)}
                  </h3>
                  <p className="text-sm text-ink-soft">{pick(item.description, locale)}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-bright">
                  {nav('explore')} <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            ))}
            <Link
              href="/learn"
              className="group flex flex-col justify-between gap-3 border border-gold/40 bg-surface-strong p-5 transition-colors hover:border-gold-bright"
            >
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl text-gold-bright">
                  {nav('learn')} · {nav('glossary')}
                </h3>
                <p className="text-sm text-ink-soft">
                  {locale === 'ta'
                    ? 'எட்டு விளக்கப் பாடங்கள் மற்றும் 24 தமிழ் ஜோதிடச் சொற்களின் அகராதி.'
                    : 'Eight illustrated lessons and our 24-term bilingual Tamil astrology glossary.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-bright">
                {nav('learn')} <ArrowRight className="size-3.5" aria-hidden />
              </span>
            </Link>
          </div>
        </section>
      </Container>
    </>
  );
}
