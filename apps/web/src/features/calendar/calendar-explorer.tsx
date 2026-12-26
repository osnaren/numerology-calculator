'use client';

import {
  JATHAGAM_BHAVAS,
  RASI_IDS,
  TAMIL_MONTHS,
  VIMSHOTTARI_DASA,
  type RasiId,
} from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  cn,
  GRAHA_WORLDS,
  KuduFrame,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

export interface SimpleRasi {
  readonly id: RasiId;
  readonly name: string;
  readonly alt: string;
}

/**
 * Complete Tamil Calendar, Interactive 12-Bhava Lagnam Shifter, and 120-Year Vimshottari Dasa
 * explorer for /[locale]/calendar.
 */
export function CalendarExplorer({
  locale,
  rasis,
  grahas,
}: {
  locale: Locale;
  rasis: readonly SimpleRasi[];
  grahas: readonly GrahaCard[];
}) {
  const t = useTranslations('calendarPage');
  const feedback = useFeedback();

  const [lagnam, setLagnam] = useState<RasiId>('mesham');
  const [selectedRasi, setSelectedRasi] = useState<RasiId>('mesham');

  const lagnamIdx = RASI_IDS.indexOf(lagnam);
  const bhavaNumberFor = (rasiId: RasiId) => {
    const idx = RASI_IDS.indexOf(rasiId);
    return ((idx - lagnamIdx + 12) % 12) + 1;
  };

  const activeBhavaNum = bhavaNumberFor(selectedRasi);
  const activeBhava = JATHAGAM_BHAVAS[activeBhavaNum - 1]!;
  const grahaById = new Map(grahas.map((g) => [g.id, g]));

  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    rasis.map((r) => {
      const bNum = bhavaNumberFor(r.id);
      return [
        r.id,
        {
          id: r.id,
          name: r.name,
          altName: r.alt,
          isLagnam: r.id === lagnam,
          occupants: [
            {
              id: `bhava-${bNum}`,
              label: locale === 'ta' ? `${toTamilNumerals(bNum)} பாவம்` : `House ${bNum}`,
            },
          ],
        } satisfies ChartHouseData,
      ];
    }),
  );

  return (
    <div className="space-y-24">
      {/* 1. Twelve Tamil Solar Months & Sangam Seasons */}
      <section className="space-y-10">
        <AdhishthanaRule numeral="௧" label={t('monthsEyebrow')} />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TAMIL_MONTHS.map((m) => (
            <li key={m.id}>
              <Link
                href={`/rasis/${m.rasi}`}
                className="group flex h-full flex-col justify-between gap-4 border border-line bg-surface p-6 transition-[border-color,transform] duration-250 hover:-translate-y-0.5 hover:border-gold"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                      {toTamilNumerals(m.index)} · {pick(m.gregorianSpan, locale)}
                    </p>
                    <h2 className="mt-1 font-display text-3xl text-ink group-hover:text-gold-bright">
                      {pick(m.name, locale)}
                    </h2>
                    <p className="text-xs text-patina">{pick(m.season, locale)}</p>
                  </div>
                  <span className="font-tamil-serif text-xl text-gold/75">
                    {locale === 'ta' ? m.name.en : m.name.ta}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-ink-soft">{pick(m.highlight, locale)}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 2. Interactive 12-Bhava (Houses) Explorer on South Indian Chart */}
      <section className="space-y-10">
        <AdhishthanaRule numeral="௨" label={t('bhavasEyebrow')} />

        <div className="space-y-3">
          <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
            {t('lagnamPicker')}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {rasis.map((r) => {
              const on = r.id === lagnam;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setLagnam(r.id);
                    setSelectedRasi(r.id);
                    feedback.play('tick');
                  }}
                  className={cn(
                    'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                    on
                      ? 'border-kungumam bg-kungumam/18 text-gold-bright'
                      : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                  )}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <OlaiSurface sattam epigraph={t('bhavasHint')}>
              <SouthIndianChart
                houses={houses}
                activeId={selectedRasi}
                onSelect={(id) => {
                  setSelectedRasi(id);
                  feedback.play('tick');
                }}
                tone="olai"
                center={
                  <div className="space-y-1">
                    <p className="font-tamil-serif text-2xl text-kungumam">
                      {toTamilNumerals(activeBhava.number)} / ௧௨
                    </p>
                    <p className="font-display text-xl text-olai-ink">
                      {pick(activeBhava.name, locale)}
                    </p>
                    <p className="text-xs text-olai-soft">{pick(activeBhava.domain, locale)}</p>
                  </div>
                }
              />
            </OlaiSurface>
          </div>

          <KuduFrame
            crown
            className="flex min-h-[16.5rem] flex-col justify-between space-y-5 lg:col-span-5"
          >
            <p className="font-mono text-xs tracking-[0.18em] text-gold-bright uppercase">
              {activeBhava.sanskrit} · {toTamilNumerals(activeBhava.number)}
            </p>
            <h3 className="font-display text-3xl text-ink sm:text-4xl">
              {pick(activeBhava.name, locale)}
            </h3>
            <p className="text-sm font-medium text-gold-bright/90">
              {pick(activeBhava.domain, locale)}
            </p>
            <p className="text-base leading-relaxed text-ink-soft">
              {pick(activeBhava.summary, locale)}
            </p>
          </KuduFrame>
        </div>
      </section>

      {/* 3. 120-Year Vimshottari Mahadasa Proportional Timeline */}
      <section className="space-y-10">
        <AdhishthanaRule numeral="௩" label={t('dasaEyebrow')} />

        {/* Proportional 120-year horizontal bar */}
        <div className="flex h-4 w-full overflow-hidden border border-line-strong bg-surface">
          {VIMSHOTTARI_DASA.map((step) => {
            const world = GRAHA_WORLDS[step.graha];
            return (
              <div
                key={step.graha}
                title={`${grahaById.get(step.graha)?.name ?? step.graha}: ${step.years} yrs`}
                style={{
                  width: `${(step.years / 120) * 100}%`,
                  backgroundColor: world.accent,
                }}
                className="h-full border-r border-bg/60 last:border-r-0"
              />
            );
          })}
        </div>

        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VIMSHOTTARI_DASA.map((step, idx) => {
            const g = grahaById.get(step.graha);
            const world = GRAHA_WORLDS[step.graha];
            return (
              <li key={step.graha}>
                <Link
                  href={`/grahas/${step.graha}`}
                  className="group flex h-full items-center gap-4 border border-line bg-surface p-5 transition-colors hover:border-gold"
                  style={{
                    background: `radial-gradient(circle at 12% 50%, ${world.glow}, transparent 68%)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                  <img
                    src={`/portraits/${step.graha}.webp`}
                    alt=""
                    loading="lazy"
                    className="size-12 shrink-0 object-contain transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-[0.64rem] tracking-[0.16em] text-gold uppercase">
                      {toTamilNumerals(idx + 1)} · {t('yearsUnit', { n: step.years })}
                    </p>
                    <h3 className="font-display text-2xl text-ink group-hover:text-gold-bright">
                      {g?.name ?? step.graha}
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-soft">
                      {pick(step.theme, locale)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
