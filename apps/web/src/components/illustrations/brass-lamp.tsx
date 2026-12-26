import { cn } from '@naazhi/ui';

export interface BrassLampProps {
  /** 'lit' = bright steady flame (live tool), 'kindled' = soft preview flame, 'waiting' = unlit wick. */
  state?: 'lit' | 'kindled' | 'waiting';
  className?: string;
}

/**
 * Architectural silhouette of the 4-part Nachiarkoil Kuthuvilakku:
 * Keezhbagam (stepped base), Kandam (turned stem), Thanguli (5-spout oil bowl), and Prabhai (crown).
 */
export function BrassLamp({ state = 'waiting', className }: BrassLampProps) {
  const showFlame = state === 'lit' || state === 'kindled';
  const flameOpacity = state === 'lit' ? 1 : 0.72;

  return (
    <svg viewBox="0 0 80 112" fill="none" aria-hidden className={cn('overflow-visible', className)}>
      {/* Warm ghee-lamp aura behind flame */}
      {showFlame && (
        <circle
          cx="40"
          cy="34"
          r={state === 'lit' ? 26 : 18}
          fill="var(--nz-gold-bright)"
          fillOpacity={state === 'lit' ? 0.18 : 0.1}
          className="transition-all duration-500"
        />
      )}

      {/* Twin side flames & central flame on the Thanguli bowl */}
      {showFlame && (
        <g
          opacity={flameOpacity}
          className="origin-bottom animate-[twinkle_2.6s_ease-in-out_infinite]"
        >
          <path d="M20 46 C17 39 20 33 22 29 C24 33 27 39 24 46 Z" fill="var(--nz-gold-bright)" />
          <path d="M60 46 C57 39 60 33 62 29 C64 33 67 39 64 46 Z" fill="var(--nz-gold-bright)" />
          <path d="M40 44 C35 35 38 25 40 18 C42 25 45 35 40 44 Z" fill="#fff7df" />
        </g>
      )}

      {/* Prabhai (finial crown) */}
      <path
        d="M40 24 C36 28 35 33 40 37 C45 33 44 28 40 24 Z"
        stroke="var(--nz-gold)"
        strokeWidth="1.2"
        fill={showFlame ? 'var(--nz-gold)' : 'transparent'}
        fillOpacity="0.35"
      />
      <line x1="40" y1="37" x2="40" y2="48" stroke="var(--nz-gold)" strokeWidth="2.2" />

      {/* Thanguli (5-spout oil bowl) */}
      <path
        d="M14 48 L66 48 C62 58 53 62 40 62 C27 62 18 58 14 48 Z"
        stroke="var(--nz-gold-bright)"
        strokeWidth="1.3"
        fill={showFlame ? 'var(--nz-gold)' : 'var(--nz-surface-strong)'}
        fillOpacity={showFlame ? 0.35 : 0.7}
      />

      {/* Kandam (turned stem with lotus rings) */}
      <path
        d="M36 62 L44 62 L42.5 92 L37.5 92 Z"
        stroke="var(--nz-gold)"
        strokeWidth="1.2"
        fill="var(--nz-gold)"
        fillOpacity="0.2"
      />
      <ellipse cx="40" cy="72" rx="6.5" ry="2.2" stroke="var(--nz-gold-bright)" strokeWidth="1" />
      <ellipse cx="40" cy="83" rx="5.5" ry="2" stroke="var(--nz-gold)" strokeWidth="1" />

      {/* Keezhbagam (stepped base plate) */}
      <path
        d="M28 92 L52 92 L58 102 L22 102 Z"
        stroke="var(--nz-gold)"
        strokeWidth="1.3"
        fill="var(--nz-gold)"
        fillOpacity="0.24"
      />
      <line x1="18" y1="104" x2="62" y2="104" stroke="var(--nz-gold-bright)" strokeWidth="1.4" />
    </svg>
  );
}
