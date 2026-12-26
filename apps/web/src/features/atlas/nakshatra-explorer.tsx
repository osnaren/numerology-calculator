'use client';

import type { GrahaId } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import { cn, GRAHA_WORLDS } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

export interface NakshatraListItem {
  readonly id: string;
  readonly index: number;
  readonly name: string;
  readonly altName: string;
  readonly lordId: GrahaId;
  readonly lordName: string;
  readonly symbol: string;
  readonly gana: string;
  readonly summary: string;
}

/** Interactive 27-Nakshatra lunar mansion directory with Vimshottari lord filter & star asterisms. */
export function NakshatraExplorer({
  stars,
  lords,
}: {
  stars: readonly NakshatraListItem[];
  lords: readonly { id: GrahaId; name: string }[];
}) {
  const t = useTranslations('nakshatras');
  const feedback = useFeedback();
  const [lordFilter, setLordFilter] = useState<GrahaId | 'all'>('all');

  const visible = lordFilter === 'all' ? stars : stars.filter((s) => s.lordId === lordFilter);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setLordFilter('all');
            feedback.play('tick');
          }}
          className={cn(
            'cursor-pointer border px-3.5 py-1.5 text-xs font-medium transition-colors',
            lordFilter === 'all'
              ? 'border-gold bg-gold/18 text-gold-bright'
              : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
          )}
        >
          {t('filterAll')}
        </button>
        {lords.map((l) => {
          const active = lordFilter === l.id;
          const world = GRAHA_WORLDS[l.id];
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setLordFilter(l.id);
                feedback.play('tick');
              }}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors',
                active
                  ? 'bg-surface-strong text-ink'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
              )}
              style={active ? { borderColor: world.accent } : undefined}
            >
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ backgroundColor: world.accent }}
              />
              {l.name}
            </button>
          );
        })}
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((star) => {
          const world = GRAHA_WORLDS[star.lordId];
          return (
            <li key={star.id}>
              <Link
                href={`/nakshatras/${star.id}`}
                className="group flex h-full flex-col justify-between gap-4 border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                      {toTamilNumerals(star.index + 1)} · {String(star.index + 1).padStart(2, '0')}{' '}
                      / 27
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 text-xs"
                      style={{ color: world.rim }}
                    >
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: world.accent }}
                      />
                      {star.lordName}
                    </span>
                  </div>

                  <NakshatraAsterism index={star.index} className="h-16 w-full" />

                  <div>
                    <h2 className="font-display text-2xl text-ink transition-colors group-hover:text-gold-bright">
                      {star.name}
                    </h2>
                    <p className="font-tamil-serif text-xs text-muted">
                      {star.altName} · {star.symbol}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-ink-soft">{star.summary}</p>
                </div>

                <p className="flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                  <span>{star.gana}</span>
                  <ArrowRight className="size-3.5 text-gold transition-transform group-hover:translate-x-1" />
                </p>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
