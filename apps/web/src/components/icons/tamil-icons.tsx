import { cn } from '@naazhi/ui';
import type { SVGAttributes } from 'react';

type IconProps = SVGAttributes<SVGSVGElement>;

/** Perforated Copper Naazhi Vattil (water clock) with live 0..100 fill level. */
export function NaazhiBowlIcon({
  fillPct = 50,
  className,
  ...props
}: IconProps & { fillPct?: number }) {
  const clamped = Math.max(4, Math.min(96, fillPct));
  return (
    <svg viewBox="0 0 64 52" fill="none" aria-hidden className={cn('size-6', className)} {...props}>
      <defs>
        <clipPath id="nz-bowl-clip">
          <path d="M8 10 Q12 42 32 44 Q52 42 56 10 Z" />
        </clipPath>
      </defs>
      <rect
        x="6"
        y={(44 - (clamped / 100) * 32).toFixed(1)}
        width="52"
        height="40"
        fill="var(--nz-patina)"
        fillOpacity="0.65"
        clipPath="url(#nz-bowl-clip)"
      />
      <path
        d="M8 10 Q12 42 32 44 Q52 42 56 10 Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line
        x1="6"
        y1="10"
        x2="58"
        y2="10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="32" cy="44" r="2" fill="var(--nz-kungumam)" />
    </svg>
  );
}

/**
 * Dynamic Astronomical Lunar Phase SVG driven by `phase` (0 = Amavasai, 0.5 = Pournami, 1 = Amavasai).
 * Draws the true illuminated crescent/gibbous silhouette for today's Thithi!
 */
export function ChandraPhaseIcon({
  phase = 0.25,
  className,
  ...props
}: IconProps & { phase?: number }) {
  const p = ((phase % 1) + 1) % 1;
  const r = 10;
  // Terminator semi-minor radius: cosine maps 0 -> +r, 0.25 -> 0, 0.5 -> -r, 0.75 -> 0
  const rx = Math.abs(Math.cos(p * Math.PI * 2)) * r;
  const waxing = p < 0.5;
  const gibbous = p > 0.25 && p < 0.75;
  const sweepOuter = waxing ? 1 : 0;
  const sweepInner = waxing ? (gibbous ? 1 : 0) : gibbous ? 0 : 1;

  const d =
    p < 0.02 || p > 0.98
      ? ''
      : p > 0.48 && p < 0.52
        ? `M12 2 A${r} ${r} 0 1 1 12 22 A${r} ${r} 0 1 1 12 2 Z`
        : `M12 2 A${r} ${r} 0 0 ${sweepOuter} 12 22 A${rx.toFixed(2)} ${r} 0 0 ${sweepInner} 12 2 Z`;

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-6', className)} {...props}>
      <circle cx="12" cy="12" r={r} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
      {d && <path d={d} fill="currentColor" />}
    </svg>
  );
}

/** 12-Ray Chola Temple Surya Emblem. */
export function SuryaRadiantIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="12"
          y1="2.2"
          x2="12"
          y2={i % 2 === 0 ? '4.8' : '4.0'}
          stroke="currentColor"
          strokeWidth={i % 2 === 0 ? '1.4' : '1.0'}
          strokeLinecap="round"
          transform={`rotate(${i * 30} 12 12)`}
        />
      ))}
    </svg>
  );
}

/** Miniature 12-Box South Indian Rasi Kattam Icon. */
export function RasiKattamIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.4" />
      <line x1="7.5" y1="3" x2="7.5" y2="21" stroke="currentColor" strokeWidth="1" />
      <line x1="16.5" y1="3" x2="16.5" y2="21" stroke="currentColor" strokeWidth="1" />
      <line x1="3" y1="7.5" x2="21" y2="7.5" stroke="currentColor" strokeWidth="1" />
      <line x1="3" y1="16.5" x2="21" y2="16.5" stroke="currentColor" strokeWidth="1" />
      <line x1="12" y1="3" x2="12" y2="7.5" stroke="currentColor" strokeWidth="1" />
      <line x1="12" y1="16.5" x2="12" y2="21" stroke="currentColor" strokeWidth="1" />
      <line x1="3" y1="12" x2="7.5" y2="12" stroke="currentColor" strokeWidth="1" />
      <line x1="16.5" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Soolam Directional Compass Icon. */
export function SoolamCompassIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
      <path d="M12 4.5 L14.2 12 L12 19.5 L9.8 12 Z" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="12" cy="12" r="1.4" fill="var(--nz-kungumam)" />
    </svg>
  );
}

/** Bound Panai Olai Manuscript & Ezhuthani Stylus Icon. */
export function OlaiStylusIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <rect
        x="2.5"
        y="6.5"
        width="19"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="6.5" cy="12" r="1.1" fill="currentColor" />
      <circle cx="17.5" cy="12" r="1.1" fill="currentColor" />
      <line
        x1="9.5"
        y1="10.2"
        x2="14.5"
        y2="10.2"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <line
        x1="9.5"
        y1="13.8"
        x2="14.5"
        y2="13.8"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Four-Point Nakshatra Star Mansion Icon. */
export function StarMansionIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <path
        d="M12 2.5 C12.8 8.5 15.5 11.2 21.5 12 C15.5 12.8 12.8 15.5 12 21.5 C11.2 15.5 8.5 12.8 2.5 12 C8.5 11.2 11.2 8.5 12 2.5 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

/** 24-Hour Brass Time Wheel Icon. */
export function TimeWheelIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={cn('size-5', className)} {...props}>
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.3" />
      <circle
        cx="12"
        cy="12"
        r="5.5"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
      <path
        d="M12 12 L12 6.5 M12 12 L16 14"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="1.3" fill="var(--nz-kungumam)" />
    </svg>
  );
}
