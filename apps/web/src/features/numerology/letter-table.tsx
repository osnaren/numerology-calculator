'use client';

import { pick } from '@naazhi/i18n';
import type { Letter, NumerologySystem } from '@naazhi/numerology';
import { cn } from '@naazhi/ui';
import { useLocale } from 'next-intl';
import { useFormatNumber } from './use-format-number';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') as Letter[];

/** The whole A to Z table for a system, with the letters of the current name lit up. */
export function LetterTable({
  system,
  used,
}: {
  system: NumerologySystem;
  used: ReadonlySet<string>;
}) {
  const locale = useLocale();
  const fmt = useFormatNumber();
  const values = Array.from(new Set(Object.values(system.table))).sort((a, b) => a - b);
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-display text-3xl text-ink">{pick(system.name, locale)}</h3>
        <p className="max-w-xl leading-relaxed text-ink-soft">{pick(system.description, locale)}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5">
        {values.map((v) => (
          <div key={v} className="contents">
            {ALPHABET.filter((l) => system.table[l] === v).map((l) => (
              <span
                key={l}
                className={cn(
                  'flex flex-col items-center bg-bg py-3 transition-colors duration-500',
                  used.has(l) ? 'bg-surface-strong text-ink' : 'text-ink-soft',
                )}
              >
                <span className="font-display text-xl">{l}</span>
                <span
                  className={cn(
                    'font-mono text-xs tabular-nums',
                    used.has(l) ? 'text-gold-bright' : 'text-muted',
                  )}
                >
                  {fmt(v)}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
