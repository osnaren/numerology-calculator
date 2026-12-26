'use client';

import { useAudio } from '@naazhi/audio/react';
import { computeNaazhigai, type NaazhigaiReading } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import { gsap, Magnetic, SplitText, useGSAP, useReducedMotion } from '@naazhi/motion';
import { Button, buttonClasses, Container, SikkuKolam } from '@naazhi/ui';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

const TICKS_60 = Array.from({ length: 60 }, (_, i) => i);

/**
 * Act I — Eclipse → First Light & Live Naazhigai Threshold.
 * Opens on a dramatic Rahu/Surya eclipse with monumental carved `நாழி` layered behind the orb.
 * Dragging the slider or tapping "Part the eclipse" slides Rahu's shadow away, floods dawn
 * light, draws a live threshold Sikku Kolam, and plays procedural Tamil audio cues.
 */
export function EclipseHeroAct() {
  const t = useTranslations('home');
  const a = useTranslations('home.acts.act1');
  const nt = useTranslations('naazhigai');
  const locale = useLocale();
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const audio = useAudio();

  const sectionRef = useRef<HTMLElement>(null);
  const animRef = useRef<number | null>(null);
  const [dawn, setDawn] = useState(0.16);
  const [reading, setReading] = useState<NaazhigaiReading | null>(null);

  useEffect(() => {
    const refresh = () => setReading(computeNaazhigai(new Date()));
    refresh();
    const id = window.setInterval(refresh, 8000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, []);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from('[data-act1-fade]', {
        y: 22,
        opacity: 0,
        duration: 1.1,
        delay: 0.25,
        stagger: 0.09,
        ease: 'expo.out',
      });
    },
    { scope: sectionRef, dependencies: [reduced] },
  );

  const toggleEclipse = () => {
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const start = dawn;
    const target = dawn > 0.55 ? 0.12 : 0.96;
    feedback.play(target > 0.5 ? 'flameCatch' : 'waterDrop');
    if (target > 0.5) {
      window.setTimeout(() => feedback.play('kolamDraw'), 240);
    }
    if (reduced) {
      setDawn(target);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 1450);
      const eased = 1 - Math.pow(1 - p, 4);
      setDawn(start + (target - start) * eased);
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  };

  const toggleSound = async () => {
    if (audio.enabled) {
      audio.disable();
    } else {
      await audio.enable();
      audio.setScene('temple');
      feedback.play('flameCatch');
    }
  };

  const pct = Math.round(dawn * 100);
  const clockDisplay = reading
    ? locale === 'ta'
      ? `${toTamilNumerals(reading.naazhigai)} ${nt('unit')} · ${nt(`sirupozhudhu.${reading.sirupozhudhu}`)}`
      : `${toTamilNumerals(reading.naazhigai)} · ${reading.naazhigai} / 60 ${nt('unit')} · ${nt(`sirupozhudhu.${reading.sirupozhudhu}`)}`
    : nt('live');

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line pt-24 pb-20 sm:pt-28 lg:min-h-[100svh] lg:pb-16"
      style={{
        background: `radial-gradient(ellipse 78% 66% at 64% 44%, rgb(201 150 66 / ${(0.12 + dawn * 0.14).toFixed(2)}), var(--nz-bg) 72%)`,
      }}
    >
      {/* Subtle threshold pulli lattice & drifting mandapam pillar shadows */}
      <div
        aria-hidden
        className="pulli-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_62%_58%_at_55%_48%,black_15%,transparent_78%)] opacity-45"
      />
      {!reduced && (
        <div
          aria-hidden
          className="pillar-shadows pointer-events-none absolute -inset-16 opacity-40"
        />
      )}

      {/* Monumental stone-carved Tamil backdrop layered behind the visual stage */}
      <p
        aria-hidden
        className="stone-carved pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 font-tamil-serif text-[clamp(8rem,25vw,24rem)] leading-none whitespace-nowrap select-none"
      >
        நாழி
      </p>

      <Container
        size="wide"
        className="relative z-[2] grid items-center gap-12 lg:min-h-[calc(100svh-8.5rem)] lg:grid-cols-12"
      >
        {/* Left column: Copy, Live Naazhigai pill, & CTAs */}
        <div className="order-2 space-y-7 lg:order-1 lg:col-span-6 lg:pr-4">
          <div data-act1-fade className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2.5 border border-line-strong bg-surface/80 px-3.5 py-1.5 font-mono text-[0.7rem] tracking-[0.14em] text-ink-soft uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
              <span className="size-1.5 rounded-full bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]" />
              <span className="text-gold-bright">{clockDisplay}</span>
            </span>

            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex cursor-pointer items-center gap-2 border border-line bg-surface/65 px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-gold hover:text-gold-bright"
            >
              {audio.enabled ? (
                <Volume2 className="size-3.5 text-gold-bright" aria-hidden />
              ) : (
                <VolumeX className="size-3.5 text-muted" aria-hidden />
              )}
              {audio.enabled ? a('soundActive') : a('enterSound')}
            </button>
          </div>

          <h1 className="font-display text-[clamp(3rem,6.6vw,6.8rem)] leading-[0.94] tracking-[-0.025em] text-balance text-ink lang-ta:text-[clamp(2rem,3.6vw,3.6rem)] lang-ta:leading-[1.24]">
            <SplitText text={t('title')} by="words" immediate delay={0.12} lang={locale} />
          </h1>

          <p
            data-act1-fade
            className="max-w-xl text-[1.06rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.16rem]"
          >
            {t('lead')}
          </p>

          <p
            data-act1-fade
            className="max-w-lg border-l-2 border-gold/60 pl-4 text-sm leading-relaxed text-muted"
          >
            {a('heritageNote')}
          </p>

          <div data-act1-fade className="flex flex-wrap items-center gap-3.5 pt-1">
            <Magnetic>
              <Button
                size="lg"
                onClick={toggleEclipse}
                icon={<Sparkles className="size-4" aria-hidden />}
              >
                {a('partEclipse')}
              </Button>
            </Magnetic>
            <Link
              href="/numerology"
              className={buttonClasses({ variant: 'kolam', size: 'lg' })}
              onClick={() => feedback.play('tap')}
            >
              {t('ctaPrimary')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <dl data-act1-fade className="grid max-w-md grid-cols-3 border-t border-line pt-5">
            {(['grahas', 'rasis', 'stars'] as const).map((k) => (
              <div key={k} className="space-y-1">
                <dt className="font-mono text-[0.65rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                  {t(`stats.${k}.label`)}
                </dt>
                <dd className="flex items-baseline gap-2 font-display text-3xl text-ink sm:text-4xl">
                  <span>{t(`stats.${k}.value`)}</span>
                  <span className="font-tamil-serif text-base text-gold/80">
                    {toTamilNumerals(t(`stats.${k}.value`))}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right column (top on phones): Interactive Eclipse -> First Light + Threshold Kolam */}
        <div
          data-act1-fade
          className="order-1 mx-auto w-full max-w-[min(76vw,21rem)] lg:order-2 lg:col-span-6 lg:max-w-[30rem]"
        >
          <div className="relative mx-auto aspect-square w-full select-none">
            {/* Rotating 60-Naazhigai Brass Astrolabe Ring */}
            <svg
              viewBox="0 0 400 400"
              fill="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full text-gold/75"
            >
              <g
                className={
                  reduced ? undefined : 'origin-center animate-[spin_210s_linear_infinite]'
                }
              >
                <circle
                  cx="200"
                  cy="200"
                  r="192"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="172"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="0.6"
                  strokeDasharray="2 6"
                />
                {TICKS_60.map((i) => {
                  const major = i % 5 === 0;
                  return (
                    <line
                      key={i}
                      x1="200"
                      y1="8"
                      x2="200"
                      y2={major ? 22 : 14}
                      stroke="currentColor"
                      strokeOpacity={major ? 0.78 : 0.3}
                      strokeWidth={major ? 1.3 : 0.7}
                      transform={`rotate(${i * 6} 200 200)`}
                    />
                  );
                })}
              </g>
            </svg>

            {/* Solar Corona Halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-[14%] rounded-full transition-transform duration-150"
              style={{
                background:
                  'radial-gradient(circle, #fff8e2 0%, #ffd28a 34%, #ff8c34 56%, transparent 74%)',
                filter: `blur(${(14 - dawn * 6).toFixed(1)}px)`,
                transform: `scale(${(1.04 + dawn * 0.16).toFixed(3)})`,
                opacity: 0.76 + dawn * 0.24,
              }}
            />

            {/* Surya Disc + Sliding Rahu Totality Shadow */}
            <button
              type="button"
              onClick={toggleEclipse}
              aria-label={a('partEclipse')}
              className="group absolute inset-[22%] cursor-pointer overflow-hidden rounded-full border-0 p-0 focus-visible:outline-2"
              style={{
                background:
                  'radial-gradient(circle at 38% 36%, #fffdf4 0%, #ffe097 26%, #ff8c34 68%, #9e350e 100%)',
                boxShadow: '0 0 48px rgb(255 140 52 / 0.55), 0 0 110px rgb(201 150 66 / 0.32)',
              }}
            >
              <span
                aria-hidden
                className="absolute -inset-px rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 46% 46%, #050406 66%, #130f1a 92%, #2b1c30 100%)',
                  transform: `translate(${(dawn * 96).toFixed(1)}%, ${(-dawn * 28).toFixed(1)}%)`,
                  boxShadow: 'inset -6px 4px 18px rgb(255 198 122 / 0.38)',
                }}
              />
            </button>

            {/* Diamond-Ring Totality Glint sitting right on the sunlit crescent horn */}
            <div
              aria-hidden
              className="pointer-events-none absolute top-[23%] left-[31%] size-8 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, #ffffff 0%, #fff0c8 30%, rgb(255 170 72 / 0.35) 56%, transparent 74%)',
                opacity: Math.max(0, 1 - dawn * 1.65),
              }}
            />
          </div>

          {/* Interactive Eclipse Scrub Control + Dawn Threshold Sikku Kolam */}
          <div className="chola-bevel-sm mt-4 flex items-center gap-4 border border-line bg-surface/85 px-4 py-3">
            <div className="w-14 shrink-0" style={{ opacity: 0.4 + dawn * 0.6 }}>
              <SikkuKolam
                size={5}
                kind="diamond"
                seed={108}
                progress={Math.max(0.28, dawn)}
                kaaviAccent
                strokeWidth={1.6}
                className="h-auto w-full text-kolam"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2 font-mono text-[0.65rem] tracking-[0.14em] text-ink-soft uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                <span className="truncate">{a('totality')}</span>
                <span className="text-gold-bright">{pct}%</span>
                <span className="truncate">{a('firstLight')}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={pct}
                aria-label={a('partEclipse')}
                onChange={(e) => setDawn(Number(e.target.value) / 100)}
                className="h-1.5 w-full cursor-ew-resize accent-gold"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
