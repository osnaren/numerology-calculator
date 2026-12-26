'use client';

import type { GrahaId } from '@naazhi/core';
import { cn } from '@naazhi/ui';
import { Link } from '@/i18n/navigation';

interface DeltaTown {
  readonly graha: GrahaId;
  readonly townEn: string;
  readonly townTa: string;
  readonly grahaEn: string;
  readonly grahaTa: string;
  /** Approximate relative position across the Kaveri delta (viewBox 0 0 640 340). */
  readonly x: number;
  readonly y: number;
  readonly labelOffset?: 'top' | 'bottom' | 'left' | 'right';
}

/**
 * Real relative geography of the nine Kumbakonam-area Navagraha temples across the Kaveri delta
 * (Thingalur west-southwest, Vaitheeswaran Koil & Thiruvenkadu northeast toward Poompuhar,
 * Thirunallar southeast in Karaikal).
 */
export const KAVERI_SHRINE_TOWNS: readonly DeltaTown[] = [
  {
    graha: 'chandran',
    townEn: 'Thingalur',
    townTa: 'திங்களூர்',
    grahaEn: 'Moon',
    grahaTa: 'சந்திரன்',
    x: 112,
    y: 214,
    labelOffset: 'bottom',
  },
  {
    graha: 'guru',
    townEn: 'Alangudi',
    townTa: 'ஆலங்குடி',
    grahaEn: 'Jupiter',
    grahaTa: 'குரு',
    x: 248,
    y: 266,
    labelOffset: 'bottom',
  },
  {
    graha: 'rahu',
    townEn: 'Thirunageswaram',
    townTa: 'திருநாகேஸ்வரம்',
    grahaEn: 'Rahu',
    grahaTa: 'ராகு',
    x: 278,
    y: 196,
    labelOffset: 'bottom',
  },
  {
    graha: 'suriyan',
    townEn: 'Suryanar Kovil',
    townTa: 'சூரியனார் கோயில்',
    grahaEn: 'Sun',
    grahaTa: 'சூரியன்',
    x: 324,
    y: 152,
    labelOffset: 'top',
  },
  {
    graha: 'sukran',
    townEn: 'Kanjanur',
    townTa: 'கஞ்சனூர்',
    grahaEn: 'Venus',
    grahaTa: 'சுக்கிரன்',
    x: 368,
    y: 132,
    labelOffset: 'top',
  },
  {
    graha: 'sevvai',
    townEn: 'Vaitheeswaran Koil',
    townTa: 'வைத்தீஸ்வரன் கோயில்',
    grahaEn: 'Mars',
    grahaTa: 'செவ்வாய்',
    x: 462,
    y: 74,
    labelOffset: 'top',
  },
  {
    graha: 'budhan',
    townEn: 'Thiruvenkadu',
    townTa: 'திருவெண்காடு',
    grahaEn: 'Mercury',
    grahaTa: 'புதன்',
    x: 544,
    y: 102,
    labelOffset: 'right',
  },
  {
    graha: 'kethu',
    townEn: 'Keezhaperumpallam',
    townTa: 'கீழப்பெரும்பள்ளம்',
    grahaEn: 'Kethu',
    grahaTa: 'கேது',
    x: 548,
    y: 156,
    labelOffset: 'right',
  },
  {
    graha: 'sani',
    townEn: 'Thirunallar',
    townTa: 'திருநள்ளாறு',
    grahaEn: 'Saturn',
    grahaTa: 'சனி',
    x: 492,
    y: 258,
    labelOffset: 'bottom',
  },
];

export interface KaveriDeltaMapProps {
  /** Highlights one temple town with a pulsing ghee-lamp beacon. */
  activeGraha?: GrahaId | null;
  locale: 'en' | 'ta';
  /** When false, renders as a static decorative constellation without links. */
  interactive?: boolean;
  className?: string;
}

/**
 * Stylus-etched architectural map of the Kaveri Delta showing the nine Chola-era Navagraha
 * shrine towns around Kumbakonam and the Bay of Bengal coast.
 */
export function KaveriDeltaMap({
  activeGraha = null,
  locale,
  interactive = true,
  className,
}: KaveriDeltaMapProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <svg
        viewBox="0 0 640 340"
        fill="none"
        role="img"
        aria-label={
          locale === 'ta'
            ? 'காவிரி டெல்டாவின் ஒன்பது நவகிரகத் தலங்களின் வரைபடம்'
            : 'Map of the nine Navagraha shrine towns across the Kaveri Delta'
        }
        className="h-auto w-full overflow-visible"
      >
        {/* Subtle cardinal compass lines */}
        <g stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 5">
          <line x1="20" y1="170" x2="620" y2="170" />
          <line x1="320" y1="20" x2="320" y2="320" />
        </g>

        {/* Bay of Bengal eastern coastline */}
        <path
          d="M578 24 C592 78 588 134 574 190 C562 240 552 286 544 324"
          stroke="var(--nz-patina)"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <text
          x="592"
          y="224"
          fill="var(--nz-patina)"
          fillOpacity="0.72"
          fontSize="9"
          className="font-mono uppercase"
          transform="rotate(-76 592 224)"
        >
          {locale === 'ta' ? 'வங்காள விரிகுடா' : 'Bay of Bengal'}
        </text>

        {/* Kaveri & Kollidam distributaries flowing east toward Poompuhar */}
        <path
          d="M28 196 C118 188 198 158 292 162 C384 166 462 128 576 138"
          stroke="var(--nz-patina)"
          strokeOpacity="0.65"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M150 176 C248 130 356 106 462 94 C514 88 552 94 584 96"
          stroke="var(--nz-patina)"
          strokeOpacity="0.38"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M210 174 C290 218 378 238 560 250"
          stroke="var(--nz-patina)"
          strokeOpacity="0.34"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Delicate golden circuit lines connecting the nine shrines through Suryanar Kovil */}
        <g stroke="var(--nz-gold)" strokeOpacity="0.24" strokeWidth="0.9">
          {KAVERI_SHRINE_TOWNS.filter((t) => t.graha !== 'suriyan').map((t) => (
            <line key={`link-${t.graha}`} x1="324" y1="152" x2={t.x} y2={t.y} />
          ))}
        </g>

        {/* Kumbakonam anchor marker */}
        <g opacity="0.65">
          <rect
            x="236"
            y="181"
            width="6"
            height="6"
            transform="rotate(45 239 184)"
            stroke="var(--nz-gold)"
            strokeWidth="1"
          />
          <text
            x="228"
            y="174"
            textAnchor="end"
            fill="var(--nz-muted)"
            fontSize="9"
            className={locale === 'ta' ? 'font-sans' : 'font-mono uppercase'}
          >
            {locale === 'ta' ? 'கும்பகோணம்' : 'Kumbakonam'}
          </text>
        </g>

        {/* Nine shrine town pins */}
        {KAVERI_SHRINE_TOWNS.map((t) => {
          const isActive = activeGraha === t.graha;
          const town = locale === 'ta' ? t.townTa : t.townEn;
          const gName = locale === 'ta' ? t.grahaTa : t.grahaEn;
          const dx = t.labelOffset === 'right' ? 12 : t.labelOffset === 'left' ? -12 : 0;
          const dy = t.labelOffset === 'top' ? -14 : t.labelOffset === 'bottom' ? 20 : 4;
          const anchor =
            t.labelOffset === 'right' ? 'start' : t.labelOffset === 'left' ? 'end' : 'middle';

          const pin = (
            <g className={interactive ? 'group cursor-pointer' : undefined}>
              {isActive && (
                <circle
                  cx={t.x}
                  cy={t.y}
                  r="14"
                  fill="var(--nz-gold)"
                  fillOpacity="0.18"
                  className="animate-pulse"
                />
              )}
              <circle
                cx={t.x}
                cy={t.y}
                r={isActive ? 5.5 : 3.8}
                fill={isActive ? 'var(--nz-kungumam)' : 'var(--nz-gold-bright)'}
                stroke="var(--nz-bg)"
                strokeWidth="1.5"
              />
              <text
                x={t.x + dx}
                y={t.y + dy}
                textAnchor={anchor}
                fill={isActive ? 'var(--nz-gold-bright)' : 'var(--nz-ink)'}
                fontSize={isActive ? '11.5' : '10'}
                fontWeight={isActive ? '600' : '400'}
                className="transition-colors"
              >
                {town}
              </text>
              <text
                x={t.x + dx}
                y={t.y + dy + 12}
                textAnchor={anchor}
                fill="var(--nz-muted)"
                fontSize="8.5"
                className={locale === 'ta' ? 'font-sans' : 'font-mono uppercase'}
              >
                {gName}
              </text>
            </g>
          );

          if (!interactive) return <g key={t.graha}>{pin}</g>;

          return (
            <Link key={t.graha} href={`/grahas/${t.graha}`}>
              {pin}
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
