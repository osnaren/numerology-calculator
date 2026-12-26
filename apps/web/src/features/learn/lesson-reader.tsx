'use client';

import type { Locale } from '@naazhi/i18n';
import { buttonClasses, cn } from '@naazhi/ui';
import { CheckCircle2, Circle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useFeedback } from '@/lib/settings/use-feedback';
import { toggleLessonCompleted, useCompletedLessons } from './learn-academy';

/** Sticky top golden reading-progress bar tracking scroll through the lesson. */
export function ReadingProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-16 right-0 left-0 z-40 h-[2px] bg-line/40 sm:top-18"
    >
      <div
        className="h-full bg-gradient-to-r from-gold via-gold-bright to-kungumam transition-[width] duration-100 ease-out"
        style={{ width: `${pct.toFixed(1)}%` }}
      />
    </div>
  );
}

/** Scroll-synced sticky Chapter Table of Contents + Mark Lesson Complete seal. */
export function LessonSidebar({
  slug,
  locale,
  contentsLabel,
  sections,
}: {
  slug: string;
  locale: Locale;
  contentsLabel: string;
  sections: readonly { id: string; heading: string }[];
}) {
  const isTa = locale === 'ta';
  const feedback = useFeedback();
  const completed = useCompletedLessons();
  const isDone = completed.includes(slug);
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  return (
    <aside aria-label={contentsLabel} className="hidden lg:col-span-3 lg:block">
      <div className="sticky top-28 space-y-6">
        <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
          {contentsLabel}
        </p>
        <ol className="space-y-2.5 border-l border-line pl-4">
          {sections.map((s, i) => {
            const on = activeId === s.id;
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={cn(
                    'flex gap-3 text-sm transition-colors',
                    on ? 'font-medium text-gold-bright' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  <span className="font-mono text-xs opacity-65">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{s.heading}</span>
                </a>
              </li>
            );
          })}
        </ol>

        <div className="border-t border-line pt-5">
          <button
            type="button"
            onClick={() => {
              const nowDone = toggleLessonCompleted(slug);
              feedback.play(nowDone ? 'chime' : 'tap');
            }}
            className={buttonClasses({
              variant: isDone ? 'primary' : 'outline',
              size: 'sm',
              className: 'w-full justify-center',
            })}
          >
            {isDone ? (
              <CheckCircle2 className="size-4" aria-hidden />
            ) : (
              <Circle className="size-4" aria-hidden />
            )}
            <span>
              {isDone
                ? isTa
                  ? 'பாடம் நிறைவடைந்தது'
                  : 'Lesson Completed'
                : isTa
                  ? 'நிறைவு எனக் குறி'
                  : 'Mark as Completed'}
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Mobile/Bottom Lesson Completion Button + Radix Accordion FAQ. */
export function LessonCompletionBanner({ slug, locale }: { slug: string; locale: Locale }) {
  const isTa = locale === 'ta';
  const feedback = useFeedback();
  const completed = useCompletedLessons();
  const isDone = completed.includes(slug);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-surface/90 p-5">
      <div>
        <p className="font-display text-xl text-ink">
          {isDone
            ? isTa
              ? 'இந்தப் பாடத்தை வெற்றிகரமாக நிறைவு செய்தீர்கள்'
              : 'You’ve completed this lesson'
            : isTa
              ? 'இந்தப் பாடத்தை முடித்துவிட்டீர்களா?'
              : 'Finished reading this chapter?'}
        </p>
        <p className="text-xs text-ink-soft">
          {isTa
            ? 'உங்கள் கற்றல் பாதையில் இதைப் பதிவு செய்யுங்கள்.'
            : 'Seal it into your observatory study path.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          const nowDone = toggleLessonCompleted(slug);
          feedback.play(nowDone ? 'chime' : 'tap');
        }}
        className={buttonClasses({ variant: isDone ? 'outline' : 'primary', size: 'sm' })}
      >
        {isDone ? (
          <CheckCircle2 className="size-4 text-emerald-400" aria-hidden />
        ) : (
          <Circle className="size-4" aria-hidden />
        )}
        <span>
          {isDone
            ? isTa
              ? 'நிறைவடைந்தது'
              : 'Completed'
            : isTa
              ? 'நிறைவு எனக் குறி'
              : 'Mark Completed'}
        </span>
      </button>
    </div>
  );
}

export function LessonFaqAccordion({
  title,
  items,
}: {
  title: string;
  items: readonly { q: string; a: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-4 border-t border-line pt-12">
      <h2 className="font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-tight text-ink">
        {title}
      </h2>
      <Accordion type="single" collapsible className="border-t border-line">
        {items.map((item, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger className="font-display text-xl lang-ta:text-lg">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="max-w-2xl text-base leading-relaxed">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
