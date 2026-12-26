'use client';

import { gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import {
  buttonClasses,
  Container,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

export interface RasiPreviewItem {
  readonly id: SouthIndianRasiId;
  readonly name: string;
  readonly altName: string;
  readonly glyph: string;
  readonly symbol: string;
  readonly lordName: string;
  readonly lordId: string;
  readonly element: string;
  readonly modality: string;
  readonly summary: string;
}

/**
 * Act IV — The Fold (Sky Ring → South Indian Square Chart on Warm Panai Olai Relief).
 * Unfolds smoothly in 3D perspective via GSAP ScrollTrigger as you enter the manuscript act.
 */
export function SkyFoldChartAct({ rasis }: { rasis: readonly RasiPreviewItem[] }) {
  const t = useTranslations('home.acts.act4');
  const rt = useTranslations('rasis');
  const feedback = useFeedback();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<SouthIndianRasiId>('simmam');

  useGSAP(
    () => {
      if (reduced || !sectionRef.current) return;
      gsap.from('[data-olai-fold]', {
        rotateX: 12,
        y: 36,
        opacity: 0.25,
        transformPerspective: 1100,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          end: 'top 25%',
          scrub: 0.6,
        },
      });
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  const byId = new Map(rasis.map((r) => [r.id, r]));
  const active = byId.get(selectedId) ?? rasis[0]!;

  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    rasis.map((r) => [
      r.id,
      {
        id: r.id,
        name: r.name,
        altName: r.altName,
        isLagnam: r.id === 'mesham',
        occupants: [{ id: r.lordId, label: r.lordName }],
      } satisfies ChartHouseData,
    ]),
  );

  return (
    <section
      id="act-4"
      ref={sectionRef}
      className="olai-grain relative border-y-2 border-gold bg-olai py-20 text-olai-ink sm:py-28"
    >
      <Container size="wide" className="space-y-12">
        {/* Warm manuscript chapter bar */}
        <div className="flex items-center gap-4">
          <span aria-hidden className="h-[7px] flex-1 border-t border-b border-olai-line" />
          <span className="inline-flex items-center gap-2.5 font-mono text-[0.7rem] tracking-[0.22em] text-olai-soft uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
            <span aria-hidden className="size-1.5 rotate-45 bg-kungumam" />
            <span className="font-tamil-serif text-sm text-kungumam">{t('numeral')}</span>
            <span aria-hidden>·</span>
            <span>{t('eyebrow')}</span>
            <span aria-hidden className="size-1.5 rotate-45 bg-kungumam" />
          </span>
          <span aria-hidden className="h-[7px] flex-1 border-t border-b border-olai-line" />
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Context + Live Inspected Rasi Sheet */}
          <div className="space-y-7 lg:col-span-5">
            <h2 className="font-display text-[clamp(2.3rem,4.8vw,4.3rem)] leading-[0.98] text-balance text-olai-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.1rem)] lang-ta:leading-[1.22]">
              {t('title')}
            </h2>
            <p className="text-base leading-relaxed text-olai-soft sm:text-lg">{t('body')}</p>

            {/* Active House Inspector — fixed min-height guarantees 0.00px layout shift */}
            <div className="flex min-h-[15.5rem] flex-col justify-between space-y-4 border border-olai-line bg-olai-surface/90 p-5 shadow-sm">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[0.65rem] tracking-[0.18em] text-kungumam uppercase lang-ta:font-sans lang-ta:normal-case">
                      {active.element} · {active.modality}
                    </p>
                    <h3 className="mt-1 truncate font-display text-3xl text-olai-ink">
                      {active.name}{' '}
                      <span className="font-tamil-serif text-lg text-olai-soft">
                        {active.altName}
                      </span>
                    </h3>
                  </div>
                  <span className="glyph shrink-0 text-3xl text-gold">{active.glyph}</span>
                </div>

                <p className="line-clamp-3 text-sm leading-relaxed text-olai-soft">
                  {active.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-olai-line pt-3 text-xs text-olai-soft">
                <span className="truncate">
                  {rt('lord')}: <strong className="text-olai-ink">{active.lordName}</strong> ·{' '}
                  {rt('symbol')}: <strong className="text-olai-ink">{active.symbol}</strong>
                </span>
                <Link
                  href={`/rasis/${active.id}`}
                  onClick={() => feedback.play('tap')}
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-kungumam hover:underline"
                >
                  {t('openRasi', { rasi: active.name })}
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/rasis"
                className={buttonClasses({ variant: 'primary', size: 'md' })}
                onClick={() => feedback.play('tap')}
              >
                {t('allRasis')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/nakshatras"
                className="inline-flex h-12 items-center gap-2 border border-olai-line bg-olai-surface px-5 text-sm font-medium text-olai-ink transition-colors hover:border-kungumam hover:text-kungumam"
                onClick={() => feedback.play('tap')}
              >
                {t('allNakshatras')}
              </Link>
            </div>
          </div>

          {/* Right: Bound Panai Olai Manuscript holding the 12-Box South Indian Chart */}
          <div data-olai-fold className="lg:col-span-7">
            <OlaiSurface sattam epigraph={t('epigraph')} className="bg-olai-surface">
              <SouthIndianChart
                houses={houses}
                activeId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id);
                  feedback.play('tick');
                }}
                tone="olai"
                ariaLabel={t('eyebrow')}
                center={
                  <div className="space-y-1.5">
                    <p className="font-tamil-serif text-lg text-olai-ink sm:text-2xl">
                      {t('centerTitle')}
                    </p>
                    <p className="font-mono text-[0.64rem] tracking-[0.16em] text-gold uppercase">
                      THIRUKANITHAM · 360°
                    </p>
                    <p className="text-xs text-olai-soft">{t('centerSub')}</p>
                  </div>
                }
              />
            </OlaiSurface>
          </div>
        </div>
      </Container>
    </section>
  );
}
