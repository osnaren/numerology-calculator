'use client';

import { CountUp, gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import type { NameReading } from '@naazhi/numerology';
import { cn } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

/** Notes of a pentatonic scale in semitones, so counting letters plays a gentle melody. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];

/**
 * The working, as a short performance: each letter turns over to show its value with a soft
 * note, the total runs up, then folds digit by digit to the root number.
 */
export function Counting({
  reading,
  runId,
  onComplete,
}: {
  reading: NameReading;
  runId: number;
  onComplete?: () => void;
}) {
  const t = useTranslations('numerology');
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const fmt = useFormatNumber();
  const counted = reading.letters.filter((l) => l.value !== null);
  const flipAt = (i: number) => 0.3 + i * Math.max(0.06, Math.min(0.12, 1.4 / counted.length));

  useGSAP(
    () => {
      if (reduced) {
        onComplete?.();
        return;
      }
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-tile-wrap]', { y: 24, opacity: 0, stagger: 0.03, duration: 0.6 });
      tiles.forEach((tile, i) => {
        tl.to(tile, { rotateX: 180, duration: 0.65, ease: 'power3.inOut' }, flipAt(i));
        tl.call(
          () => feedback.play('tick', { pitch: SCALE[i % SCALE.length] }),
          [],
          flipAt(i) + 0.2,
        );
      });
      tl.from('[data-total]', { opacity: 0, y: 14, duration: 0.6 }, '+=0.05');
      tl.from('[data-step]', { opacity: 0, x: -12, stagger: 0.4, duration: 0.7 }, '+=0.9');
      tl.call(() => onComplete?.(), [], '+=0.15');
    },
    { scope: ref, dependencies: [runId, reduced] },
  );

  return (
    <div ref={ref} className="space-y-7">
      <ol
        className="flex flex-wrap gap-1.5 [perspective:800px] sm:gap-2"
        aria-label={t('howCounted')}
      >
        {reading.letters.map((l) =>
          l.value === null ? (
            <li key={l.index} aria-hidden className="w-2 sm:w-3" />
          ) : (
            <li key={l.index} data-tile-wrap className="relative h-14 w-10 sm:h-16 sm:w-12">
              <span
                data-tile
                className="absolute inset-0 [transform-style:preserve-3d]"
                style={{ transform: reduced ? 'rotateX(180deg)' : undefined }}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-lg border border-line bg-surface font-display text-2xl text-ink [backface-visibility:hidden]">
                  {l.char}
                </span>
                <span className="absolute inset-0 flex [transform:rotateX(180deg)] flex-col items-center justify-center rounded-lg border border-gold/40 bg-surface-strong [backface-visibility:hidden]">
                  <span className="font-mono text-[0.6rem] text-muted">{l.char}</span>
                  <span className="font-display text-2xl leading-none text-gold-bright">
                    {fmt(l.value)}
                  </span>
                </span>
              </span>
              <span className="sr-only">
                {l.char} {l.value}
              </span>
            </li>
          ),
        )}
      </ol>
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <span data-total className="flex items-baseline gap-4">
          <span className="font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
            {t('total')}
          </span>
          <span className="font-display text-5xl text-ink tabular-nums">
            {reduced ? (
              fmt(reading.total)
            ) : (
              <CountUp
                key={runId}
                value={reading.total}
                format={fmt}
                duration={0.9}
                delay={flipAt(counted.length) + 0.4}
              />
            )}
          </span>
        </span>
        {reading.steps.slice(1).map((step, i) => (
          <span key={`${runId}-${i}`} data-step className="flex items-baseline gap-5">
            <span className="text-2xl text-muted">→</span>
            <span
              className={cn(
                'font-display tabular-nums',
                i === reading.steps.length - 2 ? 'text-6xl text-gold-bright' : 'text-5xl text-ink',
              )}
            >
              {fmt(step)}
            </span>
          </span>
        ))}
      </div>
      <p className="sr-only">
        {counted.map((l) => l.value).join(' + ')} = {reading.total}, {t('reduces')} {reading.root}
      </p>
    </div>
  );
}
