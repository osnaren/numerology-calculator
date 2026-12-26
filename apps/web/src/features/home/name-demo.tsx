'use client';

import type { GrahaId } from '@naazhi/core';
import { gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import { analyzeName } from '@naazhi/numerology';
import { useRef } from 'react';
import { Planet } from '@/components/stage/planet';

/**
 * A self-playing example: each letter turns over to show its value, the values add up,
 * the total folds into one digit, and the graha it points to rises.
 */
export function NameDemo({ name, grahaName }: { name: string; grahaName: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const reading = analyzeName(name);
  const letters = reading.letters.filter((l) => l.value !== null);

  useGSAP(
    () => {
      if (reduced) return;
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 3,
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 75%',
          toggleActions: 'play pause resume pause',
        },
      });
      tl.from('[data-tile]', {
        rotateX: -90,
        opacity: 0,
        stagger: 0.09,
        duration: 0.7,
        ease: 'expo.out',
      })
        .from('[data-value]', { yPercent: 100, opacity: 0, stagger: 0.07, duration: 0.5 }, '-=0.4')
        .from('[data-step]', { y: 16, opacity: 0, stagger: 0.35, duration: 0.8, ease: 'expo.out' })
        .from('[data-root]', { scale: 0.85, opacity: 0, duration: 1.2, ease: 'expo.out' }, '-=0.2')
        .to({}, { duration: 2.5 });
    },
    { scope: ref, dependencies: [reduced, name] },
  );

  return (
    <div
      ref={ref}
      className="grid items-center gap-10 rounded-[1.5rem] border border-line bg-surface p-6 sm:p-10 md:grid-cols-[1fr_auto]"
      aria-label={`${reading.normalized}: ${reading.steps.join(' → ')}`}
    >
      <div className="space-y-8" aria-hidden>
        <div className="flex flex-wrap gap-2 [perspective:600px]">
          {letters.map((l) => (
            <span
              key={l.index}
              data-tile
              className="flex w-12 flex-col items-center overflow-hidden rounded-xl border border-line bg-bg py-3 sm:w-14"
            >
              <span className="font-display text-3xl leading-none text-ink">{l.char}</span>
              <span className="mt-2 overflow-hidden">
                <span data-value className="block font-mono text-sm text-gold tabular-nums">
                  {l.value}
                </span>
              </span>
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 font-display text-5xl text-ink sm:text-6xl">
          {reading.steps.map((s, i) => (
            <span key={i} data-step className="flex items-baseline gap-5 tabular-nums">
              {i > 0 && <span className="text-3xl text-muted">→</span>}
              <span className={i === reading.steps.length - 1 ? 'text-gold-bright' : undefined}>
                {s}
              </span>
            </span>
          ))}
        </div>
      </div>
      {reading.graha && (
        <div data-root className="flex flex-col items-center gap-3">
          <Planet graha={reading.graha as GrahaId} fill={0.9} className="size-44 sm:size-56" />
          <p className="font-mono text-[0.7rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
            {grahaName}
          </p>
        </div>
      )}
    </div>
  );
}
