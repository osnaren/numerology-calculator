'use client';

import { toTamilNumerals } from '@naazhi/i18n';
import {
  buttonClasses,
  KuduFrame,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { RasiPreviewItem } from '@/features/home/acts/sky-fold-chart-act';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/** Interactive South Indian chart + full 12-Rasi grid for /[locale]/rasis. */
export function RasiExplorer({ rasis }: { rasis: readonly RasiPreviewItem[] }) {
  const t = useTranslations('rasis');
  const feedback = useFeedback();
  const [selectedId, setSelectedId] = useState<SouthIndianRasiId>('mesham');

  const active = rasis.find((r) => r.id === selectedId) ?? rasis[0]!;
  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    rasis.map((r) => [
      r.id,
      {
        id: r.id,
        name: r.name,
        altName: r.altName,
        occupants: [{ id: r.lordId, label: r.lordName }],
      } satisfies ChartHouseData,
    ]),
  );

  return (
    <div className="space-y-16">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <OlaiSurface sattam epigraph={t('chartHint')}>
            <SouthIndianChart
              houses={houses}
              activeId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                feedback.play('tick');
              }}
              tone="olai"
              center={
                <div className="space-y-1">
                  <span className="glyph text-3xl text-gold">{active.glyph}</span>
                  <p className="font-display text-xl text-olai-ink sm:text-2xl">{active.name}</p>
                  <p className="text-xs text-olai-soft">
                    {active.element} · {active.modality}
                  </p>
                </div>
              }
            />
          </OlaiSurface>
        </div>

        <KuduFrame
          crown
          className="flex min-h-[21rem] flex-col justify-between space-y-5 lg:col-span-5"
        >
          <p className="font-mono text-xs tracking-[0.18em] text-gold-bright uppercase lang-ta:font-sans lang-ta:normal-case">
            {active.element} · {active.modality}
          </p>
          <h2 className="font-display text-4xl text-ink sm:text-5xl">
            {active.name}{' '}
            <span className="font-tamil-serif text-xl text-gold-bright/80">{active.altName}</span>
          </h2>
          <p className="text-base leading-relaxed text-ink-soft">{active.summary}</p>
          <dl className="grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
            <div>
              <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                {t('lord')}
              </dt>
              <dd className="mt-1 font-display text-xl text-ink">{active.lordName}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                {t('symbol')}
              </dt>
              <dd className="mt-1 font-display text-xl text-ink">{active.symbol}</dd>
            </div>
          </dl>
          <Link
            href={`/rasis/${active.id}`}
            className={buttonClasses({ variant: 'primary', size: 'md' })}
            onClick={() => feedback.play('tap')}
          >
            {active.name}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </KuduFrame>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rasis.map((r, i) => (
          <li key={r.id}>
            <Link
              href={`/rasis/${r.id}`}
              className="group flex h-full flex-col justify-between gap-4 border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[0.66rem] tracking-[0.18em] text-gold uppercase">
                    {toTamilNumerals(i + 1)} · {String(i + 1).padStart(2, '0')} / 12
                  </p>
                  <h3 className="mt-1 font-display text-3xl text-ink transition-colors group-hover:text-gold-bright">
                    {r.name}
                  </h3>
                  <p className="font-tamil-serif text-sm text-muted">{r.altName}</p>
                </div>
                <span className="glyph text-3xl text-gold/80">{r.glyph}</span>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">{r.summary}</p>
              <p className="flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <span>
                  {r.element} · {r.lordName}
                </span>
                <ArrowRight className="size-3.5 text-gold transition-transform group-hover:translate-x-1" />
              </p>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
