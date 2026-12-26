'use client';

import { getLenis } from '@naazhi/motion';
import { cn } from '@naazhi/ui';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

const CHAPTERS = [
  { id: 'act-1', numeral: '௧', label: 'I' },
  { id: 'act-2', numeral: '௨', label: 'II' },
  { id: 'act-3', numeral: '௩', label: 'III' },
  { id: 'act-4', numeral: '௪', label: 'IV' },
  { id: 'act-5', numeral: '௫', label: 'V' },
  { id: 'act-6', numeral: '௬', label: 'VI' },
  { id: 'act-7', numeral: '௭', label: 'VII' },
] as const;

/**
 * Refined vertical 60-Naazhigai chapter spine fixed along the right edge on wide screens.
 * Tracks which act of the Tamil day is in view and smoothly scrolls to any chapter on click.
 */
export function ScrollCompass() {
  const feedback = useFeedback();
  const [active, setActive] = useState<string>('act-1');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));

      let current = 'act-1';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45) current = ch.id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jump = (id: string) => {
    feedback.play('tick');
    const el = document.getElementById(id);
    if (!el) return;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(el, { duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Story chapters"
      className="fixed top-1/2 right-4 z-35 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
    >
      {/* Continuous golden progress wire */}
      <div className="relative flex flex-col items-center gap-2.5 py-2">
        <span
          aria-hidden
          className="pointer-events-none absolute top-2 bottom-2 left-1/2 w-px -translate-x-1/2 bg-line"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-2 left-1/2 w-px -translate-x-1/2 bg-gold-bright transition-[height] duration-150"
          style={{ height: `calc((100% - 1rem) * ${progress.toFixed(3)})` }}
        />

        {CHAPTERS.map((ch) => {
          const isOn = active === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => jump(ch.id)}
              aria-current={isOn ? 'step' : undefined}
              title={`Act ${ch.label}`}
              className={cn(
                'chola-bevel-sm relative z-[1] grid size-7 cursor-pointer place-items-center border font-tamil-serif text-xs transition-[background-color,border-color,color,transform] duration-200 active:scale-95',
                isOn
                  ? 'border-gold-bright bg-surface-strong text-gold-bright shadow-[0_0_12px_rgb(201_150_66_/_0.35)]'
                  : 'border-line bg-bg/85 text-muted hover:border-gold/60 hover:text-ink',
              )}
            >
              {ch.numeral}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
