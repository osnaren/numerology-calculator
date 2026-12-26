'use client';

import type { GrahaId } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import { analyzeName } from '@naazhi/numerology';
import {
  AdhishthanaRule,
  buttonClasses,
  Container,
  GRAHA_WORLDS,
  KuduFrame,
  SikkuKolam,
} from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

/** Carnatic Mohanam pentatonic semitone intervals for joyful letter-by-letter veena plucks. */
const MOHANAM_SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19] as const;

/**
 * Act V — Your Name as a Living Kolam (Signature Interactive Moment).
 * Typing any English or Tamil name plucks a Carnatic veena note per letter, generates a
 * mathematically unique closed Sikku Kolam, counts compound & root numbers live, rises the
 * 3D ruling graha, and hands off seamlessly to `/numerology?name=...`.
 */
export function NameKolamAct({
  defaultName,
  grahas,
}: {
  defaultName: string;
  grahas: readonly GrahaCard[];
}) {
  const t = useTranslations('home.acts.act5');
  const feedback = useFeedback();
  const [name, setName] = useState(defaultName);

  const byId = useMemo(() => new Map(grahas.map((g) => [g.id, g])), [grahas]);
  const reading = useMemo(() => analyzeName(name.trim() || defaultName), [name, defaultName]);
  const grahaId: GrahaId = reading.graha ?? 'sevvai';
  const graha = byId.get(grahaId) ?? grahas[0]!;
  const world = GRAHA_WORLDS[graha.id];

  const handleChange = (val: string) => {
    setName(val);
    if (val.trim().length > 0) {
      const idx = val.length % MOHANAM_SCALE.length;
      feedback.play('veenaPluck', { pitch: MOHANAM_SCALE[idx] });
    }
  };

  const targetHref = `/numerology?name=${encodeURIComponent(name.trim() || defaultName)}`;

  return (
    <section
      id="act-5"
      className="relative overflow-hidden py-20 transition-[background] duration-700 sm:py-28"
      style={{
        background: `radial-gradient(ellipse 64% 64% at 24% 55%, ${world.glow}, var(--nz-bg) 72%)`,
      }}
    >
      <Container size="wide" className="relative z-[2] space-y-12">
        <AdhishthanaRule numeral={t('numeral')} label={t('eyebrow')} />

        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Interactive Input + Counting Tiles + Handoff CTA */}
          <div className="space-y-7 lg:col-span-6">
            <h2 className="font-display text-[clamp(2.3rem,5vw,4.6rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.2rem)] lang-ta:leading-[1.22]">
              {t('title')}
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {t('body')}
            </p>

            <div className="space-y-4">
              <label htmlFor="home-name-kolam-input" className="sr-only">
                {t('placeholder')}
              </label>
              <input
                id="home-name-kolam-input"
                type="text"
                value={name}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={t('placeholder')}
                autoComplete="off"
                className="w-full border-b-2 border-gold/60 bg-surface/80 px-5 py-4 font-display text-2xl text-ink transition-colors outline-none placeholder:text-muted focus:border-gold-bright sm:text-3xl"
              />

              {/* Live Letter-by-Letter Counting Strip */}
              {reading.letters.some((l) => l.value !== null) && (
                <div className="flex flex-wrap gap-1.5" aria-live="polite">
                  {reading.letters
                    .filter((l) => l.value !== null)
                    .slice(0, 14)
                    .map((l) => (
                      <span
                        key={`${l.char}-${l.index}`}
                        className="inline-flex min-w-9 flex-col items-center border border-line bg-surface px-2 py-1.5 text-center"
                      >
                        <span className="font-display text-base leading-none text-ink">
                          {l.char}
                        </span>
                        <span className="mt-1 font-mono text-[0.68rem] text-gold-bright">
                          {l.value}
                        </span>
                      </span>
                    ))}
                </div>
              )}
            </div>

            {/* Live Root & Graha Summary */}
            <div className="flex flex-wrap items-center gap-6 border-y border-line py-5">
              <div>
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:normal-case">
                  {t('compoundLabel', { n: reading.total })}
                </p>
                <p className="mt-1 flex items-baseline gap-2.5 font-display text-5xl text-gold-bright">
                  <span>{reading.root ?? 9}</span>
                  <span className="font-tamil-serif text-2xl text-ink-soft">
                    {toTamilNumerals(reading.root ?? 9)}
                  </span>
                </p>
              </div>
              <div className="h-12 w-px bg-line" aria-hidden />
              <div className="space-y-1">
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:normal-case">
                  {t('ruledBy', { graha: graha.name })}
                </p>
                <p className="font-display text-2xl text-ink">
                  {graha.name}{' '}
                  <span className="font-tamil-serif text-base text-gold-bright/90">
                    · {graha.alt}
                  </span>
                </p>
              </div>
            </div>

            <Link
              href={targetHref}
              className={buttonClasses({ variant: 'primary', size: 'lg' })}
              onClick={() => feedback.play('reveal')}
            >
              {t('openReading')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          {/* Right: Live Generated Personal Sikku Kolam + Live 3D Ruling Graha */}
          <div className="lg:col-span-6">
            <KuduFrame crown className="bg-surface/85 p-6 sm:p-8">
              <div className="grid items-center gap-6 sm:grid-cols-2">
                <div className="flex flex-col items-center gap-3 text-center">
                  <SikkuKolam
                    name={name.trim() || defaultName}
                    rootNumber={reading.root}
                    kaaviAccent
                    strokeWidth={1.6}
                    className="h-auto w-full max-w-[14rem] text-kolam"
                  />
                  <p className="max-w-[14rem] text-xs leading-relaxed text-muted">
                    {t('kolamCaption')}
                  </p>
                </div>

                <div className="relative mx-auto aspect-square w-full max-w-[14rem]">
                  <Planet
                    graha={graha.id}
                    label={graha.name}
                    fill={0.86}
                    revealKey={graha.id}
                    className="size-full"
                  />
                </div>
              </div>
            </KuduFrame>
          </div>
        </div>
      </Container>
    </section>
  );
}
