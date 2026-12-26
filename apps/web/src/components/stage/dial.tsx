import { cn } from '@naazhi/ui';

/**
 * An instrument ring drawn around a planet: 108 padas (27 nakshatras × 4), longer marks for
 * the 27 stars and the 12 rasis, and optional numerals. Pure SVG, so it is crisp at any size.
 */
export function Dial({
  className,
  numerals,
  active,
  spin = true,
}: {
  className?: string;
  /** Labels placed evenly around the ring, e.g. the numbers 1 to 9. */
  numerals?: readonly string[];
  /** Index into numerals to highlight. */
  active?: number | null;
  spin?: boolean;
}) {
  const ticks = Array.from({ length: 108 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden
      className={cn('pointer-events-none text-ink', className)}
    >
      <g className={spin ? 'origin-center animate-[spin_240s_linear_infinite]' : undefined}>
        <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeOpacity="0.14" />
        <circle cx="200" cy="200" r="178" fill="none" stroke="currentColor" strokeOpacity="0.08" />
        {ticks.map((i) => {
          const rasi = i % 9 === 0;
          const star = i % 4 === 0;
          const len = rasi ? 14 : star ? 8 : 4;
          return (
            <line
              key={i}
              x1="200"
              y1={4}
              x2="200"
              y2={4 + len}
              stroke="currentColor"
              strokeOpacity={rasi ? 0.55 : star ? 0.3 : 0.16}
              strokeWidth={rasi ? 1.2 : 0.8}
              transform={`rotate(${(i * 360) / 108} 200 200)`}
            />
          );
        })}
      </g>
      {numerals?.map((n, i) => {
        const a = (i / numerals.length) * Math.PI * 2 - Math.PI / 2;
        const x = 200 + Math.cos(a) * 160;
        const y = 200 + Math.sin(a) * 160;
        const on = active === i;
        return (
          <g key={n} className="transition-opacity duration-700">
            {on && <circle cx={x} cy={y} r="13" fill="var(--nz-gold)" opacity="0.16" />}
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-mono"
              fontSize="11"
              fill={on ? 'var(--nz-gold-bright)' : 'currentColor'}
              fillOpacity={on ? 1 : 0.4}
            >
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
