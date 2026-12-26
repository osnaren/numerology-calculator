import { cn } from '@naazhi/ui';

/**
 * Curated star-asterism coordinate clusters (viewBox 0 0 120 80) for the 27 Nakshatras.
 * Each entry holds 2–6 star coordinates [x, y, magnitude] connected delicately like an old
 * Tamil observatory chart.
 */
const ASTERISMS: readonly (readonly [number, number, number][])[] = [
  [
    [24, 52, 2.8],
    [58, 30, 3.2],
    [94, 44, 2.2],
  ], // Aswini (3 stars — horse head)
  [
    [32, 54, 2.6],
    [60, 22, 3.0],
    [88, 54, 2.6],
  ], // Bharani (triangle)
  [
    [26, 46, 2.2],
    [44, 34, 2.8],
    [56, 44, 3.4],
    [66, 28, 2.6],
    [82, 38, 2.2],
    [94, 50, 1.9],
  ], // Krithigai (6 Pleiades)
  [
    [26, 24, 2.4],
    [48, 42, 3.5],
    [70, 56, 2.4],
    [94, 32, 2.2],
    [58, 22, 2.0],
  ], // Rohini (chariot V)
  [
    [42, 28, 2.5],
    [60, 44, 3.1],
    [78, 28, 2.5],
  ], // Mrigashirsham (deer head)
  [
    [60, 40, 4.0],
    [38, 56, 1.7],
    [84, 24, 1.7],
  ], // Thiruvathirai (single teardrop jewel — Betelgeuse)
  [
    [28, 26, 3.1],
    [90, 26, 3.3],
    [58, 54, 2.2],
  ], // Punarpoosam (Castor & Pollux bow)
  [
    [30, 44, 2.2],
    [60, 24, 3.2],
    [90, 44, 2.2],
    [60, 58, 2.4],
  ], // Poosam (flower / udder)
  [
    [24, 44, 2.4],
    [42, 26, 2.8],
    [62, 30, 3.0],
    [78, 46, 2.6],
    [96, 34, 2.2],
  ], // Ayilyam (coiled serpent)
  [
    [28, 54, 3.5],
    [46, 34, 2.6],
    [66, 24, 2.8],
    [86, 34, 2.4],
    [94, 52, 2.1],
  ], // Magam (Regulus sickle throne)
  [
    [36, 30, 3.1],
    [84, 52, 2.9],
  ], // Pooram (two cot legs)
  [
    [36, 52, 3.1],
    [84, 30, 2.9],
  ], // Uthiram (two pillars)
  [
    [28, 50, 2.4],
    [44, 26, 2.8],
    [62, 22, 3.2],
    [78, 30, 2.6],
    [92, 48, 2.4],
  ], // Hastham (five-finger palm)
  [
    [60, 38, 4.1],
    [30, 48, 1.8],
    [92, 28, 1.8],
  ], // Chithirai (single shining pearl — Spica)
  [
    [60, 36, 4.2],
    [44, 56, 1.7],
    [78, 20, 1.7],
  ], // Swathi (single coral shoot — Arcturus)
  [
    [28, 56, 2.8],
    [46, 24, 3.2],
    [74, 24, 3.0],
    [92, 56, 2.6],
  ], // Visagam (triumphal arch)
  [
    [26, 26, 2.8],
    [50, 36, 3.2],
    [74, 46, 2.8],
    [94, 56, 2.3],
  ], // Anusham (lotus row)
  [
    [34, 46, 2.4],
    [60, 36, 3.8],
    [86, 48, 2.4],
  ], // Kettai (Antares pendant)
  [
    [22, 24, 2.2],
    [40, 38, 2.5],
    [58, 52, 3.1],
    [78, 54, 2.8],
    [94, 40, 2.6],
  ], // Moolam (tied roots / tail)
  [
    [32, 28, 2.8],
    [56, 52, 3.1],
    [86, 36, 2.6],
  ], // Pooradam (fan)
  [
    [30, 26, 2.7],
    [60, 26, 3.0],
    [90, 26, 2.6],
    [60, 56, 2.9],
  ], // Uthiradam (tusk bed)
  [
    [34, 48, 2.4],
    [60, 38, 3.7],
    [86, 28, 2.4],
  ], // Thiruvonam (Altair — 3 footsteps)
  [
    [38, 22, 2.8],
    [76, 22, 2.8],
    [84, 56, 2.6],
    [30, 56, 2.6],
  ], // Avittam (mridangam drum)
  [
    [42, 28, 2.4],
    [60, 22, 2.8],
    [78, 28, 2.4],
    [76, 52, 2.4],
    [60, 58, 2.6],
    [42, 52, 2.4],
  ], // Sathayam (100-star circle)
  [
    [34, 24, 3.0],
    [86, 24, 2.9],
    [86, 56, 2.6],
    [34, 56, 2.7],
  ], // Poorattathi (front legs)
  [
    [34, 26, 2.8],
    [86, 26, 3.1],
    [74, 54, 2.7],
    [46, 54, 2.5],
  ], // Uthirattathi (back legs)
  [
    [24, 40, 2.2],
    [44, 26, 2.8],
    [64, 40, 3.0],
    [84, 28, 2.6],
    [96, 44, 2.3],
    [78, 56, 2.2],
  ], // Revathi (pair of fish / drum)
];

export interface NakshatraAsterismProps {
  /** 0-based index (0 = Aswini .. 26 = Revathi). */
  index: number;
  className?: string;
}

/** Delicate observatory star-pattern SVG for one of the 27 Nakshatras. */
export function NakshatraAsterism({ index, className }: NakshatraAsterismProps) {
  const stars = ASTERISMS[index % ASTERISMS.length]!;
  return (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden className={cn('text-gold-bright', className)}>
      {/* Connecting astronomical lines */}
      <g stroke="currentColor" strokeOpacity="0.34" strokeWidth="0.9">
        {stars.slice(0, -1).map(([x1, y1], i) => {
          const [x2, y2] = stars[i + 1]!;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>

      {/* Stars with subtle halo on primary star */}
      {stars.map(([x, y, r], i) => (
        <g key={i}>
          {r >= 3.2 && <circle cx={x} cy={y} r={r * 2.6} fill="currentColor" fillOpacity="0.14" />}
          <circle cx={x} cy={y} r={r} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}
