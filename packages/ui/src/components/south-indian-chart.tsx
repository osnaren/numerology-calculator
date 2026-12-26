'use client';

import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/**
 * Fixed South Indian Rasi Kattam order (12 houses around a 2×2 sanctum centre).
 * Meenam sits top-left and signs run clockwise: Mesham, Rishabam, Mithunam across the top;
 * Kadagam, Simmam down the right; Kanni, Thulam, Viruchigam, Dhanusu along the bottom right-to-left;
 * Magaram, Kumbam up the left.
 */
export const SOUTH_INDIAN_HOUSES = [
  { id: 'meenam', row: 1, col: 1, n: 12, tamilNumeral: '௧௨' },
  { id: 'mesham', row: 1, col: 2, n: 1, tamilNumeral: '௧' },
  { id: 'rishabam', row: 1, col: 3, n: 2, tamilNumeral: '௨' },
  { id: 'mithunam', row: 1, col: 4, n: 3, tamilNumeral: '௩' },
  { id: 'kadagam', row: 2, col: 4, n: 4, tamilNumeral: '௪' },
  { id: 'simmam', row: 3, col: 4, n: 5, tamilNumeral: '௫' },
  { id: 'kanni', row: 4, col: 4, n: 6, tamilNumeral: '௬' },
  { id: 'thulam', row: 4, col: 3, n: 7, tamilNumeral: '௭' },
  { id: 'viruchigam', row: 4, col: 2, n: 8, tamilNumeral: '௮' },
  { id: 'dhanusu', row: 4, col: 1, n: 9, tamilNumeral: '௯' },
  { id: 'magaram', row: 3, col: 1, n: 10, tamilNumeral: '௧௦' },
  { id: 'kumbam', row: 2, col: 1, n: 11, tamilNumeral: '௧௧' },
] as const;

export type SouthIndianRasiId = (typeof SOUTH_INDIAN_HOUSES)[number]['id'];

export interface ChartHouseData {
  readonly id: SouthIndianRasiId;
  readonly name: string;
  readonly altName?: string;
  /** Optional graha labels or glyphs occupying this house. */
  readonly occupants?: readonly {
    readonly id: string;
    readonly label: string;
    readonly accent?: string;
  }[];
  /** Optional Lagnam (ascendant) marker — draws the classic diagonal double-line in the corner. */
  readonly isLagnam?: boolean;
}

export interface SouthIndianChartProps {
  /** Metadata for the 12 rasis keyed by id. */
  houses: Readonly<Partial<Record<SouthIndianRasiId, ChartHouseData>>>;
  /** Currently highlighted or selected rasi id. */
  activeId?: SouthIndianRasiId | null;
  /** Called when a user hovers, focuses, or clicks a rasi box. */
  onSelect?: (id: SouthIndianRasiId) => void;
  /** Content rendered inside the central 2×2 sanctum box (date, title, or interactive input). */
  center?: ReactNode;
  /** Visual surface: 'olai' (warm palm-leaf manuscript) or 'sanctum' (dark temple granite). */
  tone?: 'olai' | 'sanctum';
  /** Accessible label for the chart grid. */
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable 12-box South Indian square chart (Rasi Kattam).
 * Built for the landing page's Act IV sky-to-chart fold, /rasis atlas, and Phase 4 Jathagam.
 */
export function SouthIndianChart({
  houses,
  activeId,
  onSelect,
  center,
  tone = 'olai',
  ariaLabel = 'South Indian Rasi Chart',
  className,
}: SouthIndianChartProps) {
  const isOlai = tone === 'olai';

  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={cn(
        'grid aspect-square w-full grid-cols-4 grid-rows-4 border-[1.5px] border-gold',
        isOlai
          ? 'bg-olai-surface text-olai-ink shadow-[0_24px_60px_rgb(0_0_0_/_0.18)]'
          : 'bg-surface text-ink shadow-[0_24px_60px_rgb(0_0_0_/_0.45)]',
        className,
      )}
    >
      {SOUTH_INDIAN_HOUSES.map((slot) => {
        const data = houses[slot.id];
        const active = activeId === slot.id;
        const InteractiveTag = onSelect ? 'button' : 'div';
        return (
          <InteractiveTag
            key={slot.id}
            type={onSelect ? 'button' : undefined}
            onClick={onSelect ? () => onSelect(slot.id) : undefined}
            aria-pressed={onSelect ? active : undefined}
            style={{ gridRow: slot.row, gridColumn: slot.col }}
            className={cn(
              'relative flex flex-col justify-between border p-2 text-left transition-colors duration-250 sm:p-3',
              isOlai ? 'border-olai-line' : 'border-line',
              onSelect && 'cursor-pointer focus-visible:z-10',
              active
                ? isOlai
                  ? 'bg-gold/20 ring-1 ring-gold ring-inset'
                  : 'bg-gold/15 ring-1 ring-gold-bright ring-inset'
                : isOlai
                  ? 'hover:bg-gold/12'
                  : 'hover:bg-surface-strong',
            )}
          >
            {/* Classic Tamil jathagam diagonal double stroke for Lagnam (Ascendant) */}
            {data?.isLagnam && (
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="pointer-events-none absolute top-0 left-0 size-5 text-kungumam"
              >
                <line x1="0" y1="14" x2="14" y2="0" stroke="currentColor" strokeWidth="1.2" />
                <line x1="0" y1="20" x2="20" y2="0" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            )}

            <div className="flex items-baseline justify-between gap-1">
              <span className="font-tamil-serif text-[0.7rem] text-gold sm:text-xs">
                {slot.tamilNumeral}
              </span>
              <span
                className={cn(
                  'font-mono text-[0.6rem] opacity-60',
                  isOlai ? 'text-olai-soft' : 'text-muted',
                )}
              >
                {String(slot.n).padStart(2, '0')}
              </span>
            </div>

            <div className="space-y-0.5">
              <p
                className={cn(
                  'truncate font-display text-xs leading-tight font-medium sm:text-sm',
                  isOlai ? 'text-olai-ink' : 'text-ink',
                )}
              >
                {data?.name ?? slot.id}
              </p>
              {data?.altName && (
                <p
                  className={cn(
                    'hidden truncate text-[0.65rem] sm:block',
                    isOlai ? 'text-olai-soft' : 'text-muted',
                  )}
                >
                  {data.altName}
                </p>
              )}
              {data?.occupants && data.occupants.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {data.occupants.map((occ) => (
                    <span
                      key={occ.id}
                      className={cn(
                        'inline-block px-1.5 py-0.5 text-[0.58rem] leading-none font-semibold sm:text-[0.64rem]',
                        isOlai ? 'bg-kungumam/15 text-kungumam' : 'bg-gold/18 text-gold-bright',
                      )}
                      style={occ.accent ? { color: occ.accent } : undefined}
                    >
                      {occ.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </InteractiveTag>
        );
      })}

      {/* Central 2×2 open sanctum square */}
      <div
        style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}
        className={cn(
          'flex flex-col items-center justify-center border p-3 text-center sm:p-5',
          isOlai
            ? 'border-olai-line bg-[radial-gradient(circle,rgb(201_150_66_/_0.11),transparent_72%)]'
            : 'border-line bg-[radial-gradient(circle,rgb(201_150_66_/_0.09),transparent_72%)]',
        )}
      >
        {center}
      </div>
    </div>
  );
}
