'use client';

import { toTamilNumerals } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, cn, Container, GRAHA_WORLDS } from '@naazhi/ui';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState, type TouchEvent } from 'react';
import { Dial } from '@/components/stage/dial';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

const TAMIL_NUMERALS_9 = ['௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯'] as const;

/**
 * Act II — The Nine Lights (Per-Graha Atmospheric Colour Worlds).
 * Swiping or selecting any graha shifts the entire sanctum's backdrop colour, radial aura,
 * monumental carved Tamil backdrop, and heroic live 3D planet.
 */
export function NineLightsAct({ grahas }: { grahas: readonly GrahaCard[] }) {
  const t = useTranslations('home.acts.act2');
  const home = useTranslations('home');
  const feedback = useFeedback();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const active = grahas[index]!;
  const world = GRAHA_WORLDS[active.id];

  const select = (nextIndex: number) => {
    const wrapped = (nextIndex + grahas.length) % grahas.length;
    setIndex(wrapped);
    feedback.play('tap');
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 42) {
      select(dx < 0 ? index + 1 : index - 1);
    }
  };

  return (
    <section
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="relative overflow-hidden border-b border-line py-20 transition-[background] duration-700 sm:py-28"
      style={{
        background: `radial-gradient(ellipse 68% 68% at 72% 50%, ${world.glow}, ${world.bg} 70%)`,
      }}
    >
      {/* Giant monumental Tamil graha name layered behind the planet */}
      <p
        aria-hidden
        key={`bg-${active.id}`}
        className="stone-carved pointer-events-none absolute top-1/2 right-6 z-0 -translate-y-1/2 font-tamil-serif text-[clamp(5.5rem,18vw,17rem)] leading-none whitespace-nowrap select-none"
      >
        {active.tamil}
      </p>

      <Container size="wide" className="relative z-[2] space-y-12">
        <AdhishthanaRule numeral={t('numeral')} label={t('eyebrow')} />

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Story & Active Graha Details */}
          <div className="order-2 space-y-7 lg:order-1 lg:col-span-6">
            <div className="space-y-4">
              <h2 className="font-display text-[clamp(2.3rem,5vw,4.6rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.2rem)] lang-ta:leading-[1.22]">
                {t('title')}
              </h2>
              <p className="max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
                {t('body')}
              </p>
            </div>

            {/* Active Graha Spotlight */}
            <div
              key={active.id}
              className="space-y-4 border-l-2 pl-5 transition-colors duration-500"
              style={{ borderColor: world.accent }}
            >
              <p
                className="font-mono text-xs tracking-[0.18em] uppercase lang-ta:font-sans lang-ta:normal-case"
                style={{ color: world.rim }}
              >
                {toTamilNumerals(active.number)} / 09 · {active.weekday ?? home('shadow')}
              </p>
              <div className="flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-4xl text-ink sm:text-5xl">{active.name}</h3>
                <span className="font-tamil-serif text-xl text-gold-bright/90">{active.alt}</span>
                <span className="glyph text-2xl" style={{ color: world.accent }}>
                  {active.glyph}
                </span>
              </div>
              <p className="max-w-md font-display text-xl text-ink/90 italic lang-ta:not-italic">
                {active.epithet}
              </p>
              <p className="max-w-lg text-sm leading-relaxed text-ink-soft">{active.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={`/grahas/${active.id}`}
                className={buttonClasses({ variant: 'primary', size: 'md' })}
                onClick={() => feedback.play('tap')}
              >
                {t('stepIn', { graha: active.name })}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/grahas"
                className={buttonClasses({ variant: 'kolam', size: 'md' })}
                onClick={() => feedback.play('tap')}
              >
                {t('allNine')}
              </Link>
            </div>
          </div>

          {/* Right (top on phones): Heroic Live 3D Planet in Tamil Numeral Instrument Ring */}
          <div className="order-1 mx-auto w-full max-w-[min(86vw,29rem)] lg:order-2 lg:col-span-6 lg:max-w-[33rem]">
            <div className="relative aspect-square">
              <Dial
                className="absolute inset-0 size-full"
                numerals={TAMIL_NUMERALS_9}
                active={active.number - 1}
              />
              <Planet
                graha={active.id}
                label={active.name}
                fill={0.84}
                stars
                parallax
                interactive
                className="absolute inset-[11%]"
              />
            </div>

            {/* Mobile/Desktop Prev-Next + 9 Graha Selector Pills */}
            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="Previous graha"
                onClick={() => select(index - 1)}
                className="grid size-10 shrink-0 cursor-pointer place-items-center border border-line-strong bg-surface/75 text-ink transition-colors hover:border-gold hover:text-gold-bright"
              >
                <ChevronLeft className="size-4" aria-hidden />
              </button>

              <div
                role="tablist"
                aria-label={t('eyebrow')}
                className="flex flex-wrap justify-center gap-1.5"
              >
                {grahas.map((g, i) => {
                  const gw = GRAHA_WORLDS[g.id];
                  const isOn = i === index;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      onClick={() => select(i)}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-all duration-300',
                        isOn
                          ? 'bg-surface-strong text-ink shadow-[0_0_16px_rgb(0_0_0_/_0.45)]'
                          : 'border-line bg-bg/40 text-ink-soft hover:border-line-strong hover:text-ink',
                      )}
                      style={isOn ? { borderColor: gw.accent } : undefined}
                    >
                      <span
                        aria-hidden
                        className="size-2 rounded-full"
                        style={{ backgroundColor: gw.accent }}
                      />
                      <span className="hidden sm:inline">{g.name}</span>
                      <span className="font-tamil-serif sm:hidden">
                        {toTamilNumerals(g.number)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next graha"
                onClick={() => select(index + 1)}
                className="grid size-10 shrink-0 cursor-pointer place-items-center border border-line-strong bg-surface/75 text-ink transition-colors hover:border-gold hover:text-gold-bright"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
