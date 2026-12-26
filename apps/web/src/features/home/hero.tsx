'use client';

import { gsap, Magnetic, SplitText, useGSAP, useReducedMotion } from '@naazhi/motion';
import { buttonClasses, Container, Eyebrow } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Dial } from '@/components/stage/dial';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

const CYCLE_MS = 7000;

/**
 * The opening frame. Words on the left, one graha at a time on the right inside an
 * instrument ring. The planet never sits behind text, on any screen size.
 */
export function Hero({ grahas }: { grahas: GrahaCard[] }) {
  const t = useTranslations('home');
  const locale = useLocale();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const [index, setIndex] = useState(4);
  const [paused, setPaused] = useState(false);
  const graha = grahas[index]!;

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % grahas.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [paused, grahas.length]);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from('[data-hero-fade]', { y: 18, opacity: 0, duration: 1.3, delay: 0.7, stagger: 0.1 });
      gsap.from('[data-hero-stage]', { opacity: 0, scale: 0.96, duration: 2.2, ease: 'expo.out' });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section ref={ref} className="relative overflow-hidden pt-24 sm:pt-28 lg:min-h-[100svh]">
      <Container
        size="wide"
        className="grid items-center gap-y-10 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-12"
      >
        <div className="order-2 space-y-8 lg:order-1 lg:col-span-6 lg:pr-6">
          <Eyebrow data-hero-fade>{t('eyebrow')}</Eyebrow>
          <h1 className="font-display text-[clamp(3.2rem,7.4vw,8.25rem)] leading-[0.92] tracking-[-0.025em] text-balance text-ink lang-ta:text-[clamp(2.3rem,4.6vw,4.6rem)] lang-ta:leading-[1.2]">
            <SplitText text={t('title')} by="words" immediate delay={0.15} lang={locale} />
          </h1>
          <p
            data-hero-fade
            className="max-w-lg text-[1.1rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.2rem]"
          >
            {t('lead')}
          </p>
          <div data-hero-fade className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link
                href="/numerology"
                className={buttonClasses({ size: 'lg' })}
                onClick={() => feedback.play('tap')}
              >
                {t('ctaPrimary')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Magnetic>
            <Link
              href="/learn"
              className={buttonClasses({ size: 'lg', variant: 'outline' })}
              onClick={() => feedback.play('tap')}
            >
              {t('ctaSecondary')}
            </Link>
          </div>
          <dl data-hero-fade className="grid max-w-lg grid-cols-3 border-t border-line pt-6">
            {(['grahas', 'rasis', 'stars'] as const).map((k) => (
              <div key={k} className="space-y-1">
                <dt className="font-mono text-[0.68rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                  {t(`stats.${k}.label`)}
                </dt>
                <dd className="font-display text-4xl text-ink">{t(`stats.${k}.value`)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div
          data-hero-stage
          className="relative order-1 mx-auto w-full max-w-[min(88vw,46rem)] lg:order-2 lg:col-span-6 lg:max-w-none"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          <div className="relative aspect-square">
            <div
              className="planet-wash absolute inset-[6%] rounded-full"
              style={{ ['--graha' as string]: graha.color }}
            />
            <Dial
              className="absolute inset-0 size-full"
              numerals={['01', '02', '03', '04', '05', '06', '07', '08', '09']}
              active={graha.number - 1}
            />
            <Planet
              graha={graha.id}
              label={graha.english}
              fill={0.84}
              stars
              parallax
              interactive
              className="absolute inset-[11%]"
            />
          </div>
          <div className="mt-2 flex items-end justify-between gap-6 border-t border-line pt-4">
            <div key={graha.id} className="animate-[fade-up_900ms_var(--ease-out-expo)_both]">
              <p className="font-mono text-[0.7rem] tracking-[0.2em] text-muted uppercase">
                {String(graha.number).padStart(2, '0')} / 09 · {graha.weekday ?? t('shadow')}
              </p>
              <p className="mt-1 font-display text-2xl text-ink sm:text-4xl">
                {graha.name} <span className="text-ink-soft">· {graha.alt}</span>
              </p>
            </div>
            <div
              className="hidden shrink-0 gap-1.5 sm:flex"
              role="tablist"
              aria-label={t('grahas.title')}
            >
              {grahas.map((g, i) => (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={g.name}
                  onClick={() => {
                    setIndex(i);
                    feedback.play('tap');
                  }}
                  className="group grid size-6 place-items-center"
                >
                  <span
                    className={
                      i === index
                        ? 'h-1.5 w-4 rounded-full bg-gold transition-all duration-500'
                        : 'size-1.5 rounded-full bg-line-strong transition-all duration-500 group-hover:bg-ink-soft'
                    }
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
