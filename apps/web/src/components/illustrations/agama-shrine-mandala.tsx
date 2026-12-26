'use client';

import type { GrahaId } from '@naazhi/core';
import { cn, GRAHA_WORLDS } from '@naazhi/ui';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';

/**
 * Traditional Agama Navagraha 3×3 sanctum placement (e.g., Suryanar Kovil, Tiruvaiyaru):
 * North is top, East is right. Surya stands at the centre; no two grahas face one another.
 *
 *   NW: Rahu    | N: Sukran   | NE: Kethu
 *   W:  Guru    | C: Suriyan  | E:  Chandran
 *   SW: Sani    | S: Budhan   | SE: Sevvai
 */
const AGAMA_SLOTS: readonly {
  readonly id: GrahaId;
  readonly dirEn: string;
  readonly dirTa: string;
}[] = [
  { id: 'rahu', dirEn: 'NW', dirTa: 'வடமேற்கு' },
  { id: 'sukran', dirEn: 'N', dirTa: 'வடக்கு' },
  { id: 'kethu', dirEn: 'NE', dirTa: 'வடகிழக்கு' },
  { id: 'guru', dirEn: 'W', dirTa: 'மேற்கு' },
  { id: 'suriyan', dirEn: 'Centre', dirTa: 'மையம்' },
  { id: 'chandran', dirEn: 'E', dirTa: 'கிழக்கு' },
  { id: 'sani', dirEn: 'SW', dirTa: 'தென்மேற்கு' },
  { id: 'budhan', dirEn: 'S', dirTa: 'தெற்கு' },
  { id: 'sevvai', dirEn: 'SE', dirTa: 'தென்கிழக்கு' },
];

export interface AgamaShrineMandalaProps {
  grahas: readonly GrahaCard[];
  locale: 'en' | 'ta';
  note?: string;
  className?: string;
}

/** Interactive 3×3 Agama Navagraha temple platform where tapping any shrine steps into its page. */
export function AgamaShrineMandala({ grahas, locale, note, className }: AgamaShrineMandalaProps) {
  const byId = new Map(grahas.map((g) => [g.id, g]));

  return (
    <div className={cn('space-y-6', className)}>
      <div className="relative mx-auto max-w-3xl border border-line-strong bg-surface p-3 sm:p-5">
        {/* Stepped Chola plinth corners */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-px -left-px size-4 border-t-2 border-l-2 border-gold"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -top-px -right-px size-4 border-t-2 border-r-2 border-gold"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-px -left-px size-4 border-b-2 border-l-2 border-gold"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-px -bottom-px size-4 border-r-2 border-b-2 border-gold"
        />

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {AGAMA_SLOTS.map((slot) => {
            const g = byId.get(slot.id);
            if (!g) return null;
            const world = GRAHA_WORLDS[slot.id];
            const isCenter = slot.id === 'suriyan';
            return (
              <Link
                key={slot.id}
                href={`/grahas/${g.id}`}
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${world.glow}, ${world.bg} 74%)`,
                }}
                className={cn(
                  'group relative flex aspect-square flex-col items-center justify-between border p-2.5 text-center transition-all duration-500 ease-out-expo hover:-translate-y-0.5 hover:border-gold sm:p-4',
                  isCenter
                    ? 'border-gold/70 shadow-[0_0_32px_rgb(255_155_56_/_0.18)]'
                    : 'border-line',
                )}
              >
                <span className="font-mono text-[0.58rem] tracking-[0.16em] text-muted uppercase sm:text-[0.65rem] lang-ta:font-sans lang-ta:normal-case">
                  {locale === 'ta' ? slot.dirTa : slot.dirEn}
                </span>

                {/* eslint-disable-next-line @next/next/no-img-element -- static pre-baked portrait */}
                <img
                  src={`/portraits/${g.id}.webp`}
                  alt=""
                  loading="lazy"
                  className="size-14 object-contain transition-transform duration-700 ease-out-expo group-hover:scale-110 sm:size-24"
                />

                <span className="space-y-0.5">
                  <span className="block font-display text-sm leading-tight text-ink sm:text-xl">
                    {g.name}
                  </span>
                  <span className="hidden font-mono text-[0.62rem] text-gold-bright/80 sm:block">
                    {g.alt}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {note && (
        <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-muted">{note}</p>
      )}
    </div>
  );
}
