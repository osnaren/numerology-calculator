import type { Ref, SVGAttributes } from 'react';
import { cn } from '../lib/cn';

export interface KolamProps extends SVGAttributes<SVGSVGElement> {
  /** Adds the `kolam-draw` class so motion code can animate stroke drawing. */
  draw?: boolean;
  ref?: Ref<SVGSVGElement>;
}

/**
 * A pulli kolam: a 3 x 3 grid of dots with one continuous line looping around them, drawn
 * as an original SVG. Used as an ornament for dividers, loaders and empty states.
 */
export function Kolam({ draw, className, ...props }: KolamProps) {
  const dots = [-1, 0, 1].flatMap((y) =>
    [-1, 0, 1].map((x) => [50 + x * 22, 50 + y * 22] as const),
  );
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden
      className={cn('text-gold', draw && 'kolam-draw', className)}
      {...props}
    >
      {dots.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="currentColor" opacity="0.8" />
      ))}
      <path
        pathLength={1}
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        d="M50 17 C62 17 72 28 72 39 C72 45 67 50 61 50 C67 50 72 55 72 61 C72 72 62 83 50 83 C38 83 28 72 28 61 C28 55 33 50 39 50 C33 50 28 45 28 39 C28 28 38 17 50 17 Z M17 50 C17 38 28 28 39 28 C45 28 50 33 50 39 C50 33 55 28 61 28 C72 28 83 38 83 50 C83 62 72 72 61 72 C55 72 50 67 50 61 C50 67 45 72 39 72 C28 72 17 62 17 50 Z"
      />
      <circle
        pathLength={1}
        cx="50"
        cy="50"
        r="44"
        stroke="currentColor"
        strokeWidth="0.5"
        opacity="0.5"
      />
    </svg>
  );
}

/** A thin ornamental rule with a small kolam in the middle. */
export function OrnamentRule({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-4', className)} aria-hidden>
      <span className="hairline-gold flex-1" />
      <Kolam className="size-8 opacity-80" />
      <span className="hairline-gold flex-1" />
    </div>
  );
}
