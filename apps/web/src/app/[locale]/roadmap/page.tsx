import { PHASES } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Container, cn } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { ToolIcon } from '@/components/shared/tool-icon';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';
import { TOOLS } from '@/registry/tools';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  return buildMetadata({ locale, path: '/roadmap', title: t('title'), description: t('lead') });
}

export default async function RoadmapPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'roadmap' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('roadmap'), path: '/roadmap' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <ol className="border-t border-line">
          {PHASES.map((phase) => (
            <Reveal
              as="li"
              key={phase.n}
              className="grid gap-8 border-b border-line py-12 lg:grid-cols-12"
            >
              <div className="space-y-4 lg:col-span-3">
                <span className="block font-display text-[6rem] leading-[0.8] text-ink/80 tabular-nums">
                  {String(phase.n).padStart(2, '0')}
                </span>
                <span className="flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
                  <span
                    aria-hidden
                    className={cn(
                      'size-1.5 rounded-full',
                      phase.status === 'live'
                        ? 'bg-gold'
                        : phase.status === 'building'
                          ? 'bg-ink-soft'
                          : 'bg-line-strong',
                    )}
                  />
                  {t(`status.${phase.status}`)}
                </span>
              </div>
              <div className="space-y-6 lg:col-span-9">
                <h2 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05] text-ink lang-ta:text-[1.9rem] lang-ta:leading-snug">
                  {pick(phase.title, locale)}
                </h2>
                <p className="max-w-2xl text-[1.1rem] leading-relaxed text-ink-soft">
                  {pick(phase.summary, locale)}
                </p>
                <ul className="grid border-t border-line sm:grid-cols-2">
                  {TOOLS.filter((tool) => tool.phase === phase.n).map((tool) => {
                    const inner = (
                      <span className="flex items-start gap-4 py-4 pr-4">
                        <ToolIcon name={tool.icon} className="mt-0.5 size-5 shrink-0 text-gold" />
                        <span className="space-y-1">
                          <span className="block text-ink">{pick(tool.title, locale)}</span>
                          <span className="block text-sm leading-relaxed text-muted">
                            {pick(tool.description, locale)}
                          </span>
                        </span>
                      </span>
                    );
                    return (
                      <li key={tool.id} className="border-b border-line">
                        {tool.href ? (
                          <Link
                            href={tool.href}
                            className="block transition-colors hover:bg-surface"
                          >
                            {inner}
                          </Link>
                        ) : (
                          inner
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </Container>
    </>
  );
}
