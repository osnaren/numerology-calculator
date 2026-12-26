'use client';

import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, cn, Container } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { BrassLamp } from '@/components/illustrations/brass-lamp';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import type { Tool } from '@/registry/tools';

/**
 * Act VI — The Sanctum Ledge (Nachiarkoil Brass Lamps for Live & Upcoming Instruments).
 * Lit lamps open live tools immediately; tapping any waiting lamp kindles a warm preview
 * flame and reveals what that upcoming phase tool will calculate.
 */
export function SanctumLedgeAct({ tools, locale }: { tools: readonly Tool[]; locale: Locale }) {
  const t = useTranslations('home.acts.act6');
  const feedback = useFeedback();
  const [previewId, setPreviewId] = useState<string | null>(
    tools.find((item) => item.status !== 'live')?.id ?? null,
  );

  // Balanced 8-lamp sanctum ledge: 4 flagship live tools + 4 flagship upcoming instruments
  const FEATURED_IDS = [
    'today',
    'numerology',
    'grahas',
    'calendar',
    'sky',
    'panchangam',
    'jathagam',
    'porutham',
  ];
  const curated = FEATURED_IDS.map((id) => tools.find((item) => item.id === id)).filter(
    (item): item is Tool => Boolean(item),
  );
  const previewTool = curated.find((item) => item.id === previewId) ?? null;

  return (
    <section id="act-6" className="relative bg-bg-deep py-20 sm:py-28">
      <Container size="wide" className="space-y-12">
        <AdhishthanaRule numeral={t('numeral')} label={t('eyebrow')} />

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[1] text-balance text-ink lang-ta:text-[clamp(1.8rem,3.4vw,3rem)] lang-ta:leading-[1.24]">
              {t('title')}
            </h2>
            <p className="text-base leading-relaxed text-ink-soft">{t('body')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/tools"
              className={buttonClasses({ variant: 'primary', size: 'md' })}
              onClick={() => feedback.play('tap')}
            >
              {t('allTools')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/roadmap"
              className={buttonClasses({ variant: 'kolam', size: 'md' })}
              onClick={() => feedback.play('tap')}
            >
              {t('blueprint')}
            </Link>
          </div>
        </div>

        {/* Sculpted Stone Ledge of Nachiarkoil Lamps */}
        <div className="grid grid-cols-2 gap-3 border-b-4 border-gold/45 pb-2 sm:grid-cols-4 lg:grid-cols-8">
          {curated.map((tool) => {
            const isLive = tool.status === 'live' && !!tool.href;
            const isPreviewed = !isLive && previewId === tool.id;
            const lampState = isLive ? 'lit' : isPreviewed ? 'kindled' : 'waiting';

            const inner = (
              <div
                className={cn(
                  'group flex h-full flex-col items-center justify-between border p-3.5 text-center transition-all duration-300',
                  isLive
                    ? 'border-gold/45 bg-surface hover:-translate-y-1 hover:border-gold-bright'
                    : isPreviewed
                      ? 'border-gold/60 bg-surface-strong'
                      : 'border-line bg-surface/45 hover:border-line-strong hover:bg-surface',
                )}
              >
                <BrassLamp state={lampState} className="h-20 w-14" />
                <div className="mt-2 space-y-1">
                  <p className="font-display text-base leading-tight text-ink">
                    {pick(tool.title, locale)}
                  </p>
                  <p
                    className={cn(
                      'font-mono text-[0.6rem] tracking-[0.14em] uppercase lang-ta:font-sans lang-ta:normal-case',
                      isLive ? 'text-gold-bright' : 'text-muted',
                    )}
                  >
                    {isLive ? t('live') : t('upcoming', { n: tool.phase })}
                  </p>
                </div>
              </div>
            );

            if (isLive) {
              return (
                <Link
                  key={tool.id}
                  href={tool.href!}
                  onClick={() => feedback.play('tap')}
                  className="block"
                >
                  {inner}
                </Link>
              );
            }

            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={isPreviewed}
                onClick={() => {
                  setPreviewId(tool.id);
                  feedback.play('flameCatch');
                }}
                className="block w-full cursor-pointer text-left"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* Inline Preview Drawer for Waiting Lamps */}
        {previewTool && previewTool.status !== 'live' && (
          <div className="flex flex-col justify-between gap-4 border border-line-strong bg-surface px-6 py-5 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <p className="font-mono text-[0.68rem] tracking-[0.18em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                {t('upcoming', { n: previewTool.phase })} · {pick(previewTool.title, locale)}
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
                {pick(previewTool.description, locale)}
              </p>
            </div>
            <Link
              href="/roadmap"
              className={buttonClasses({ variant: 'kolam', size: 'sm', className: 'shrink-0' })}
              onClick={() => feedback.play('tap')}
            >
              {t('blueprint')}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
