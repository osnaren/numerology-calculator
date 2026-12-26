'use client';

import { useMemo, type SVGAttributes } from 'react';
import { cn } from '../lib/cn';
import {
  generateSikkuKolam,
  kolamFromName,
  type KolamDiagram,
  type KolamGridKind,
  type KolamPattern,
} from './generator';

export interface SikkuKolamProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  /** Precomputed diagram, or leave undefined to generate from `name` or `pattern`/`size`/`seed`. */
  diagram?: KolamDiagram;
  /** Deterministically generate a personal kolam from any English or Tamil name. */
  name?: string;
  /** Optional numerology root number (1–9) folded into the name seed. */
  rootNumber?: number | null;
  /** Authentic Tamil Kolam family ('kambi' | 'square' | 'padi' | 'lotus' | 'star'). */
  pattern?: KolamPattern;
  /** Grid order when not using `name` or `diagram`. */
  size?: 3 | 5 | 7;
  /** Diamond idai-pulli or square ner-pulli. */
  kind?: KolamGridKind;
  /** Seed for symmetric loop variation. */
  seed?: number;
  /** Adds `.kolam-draw` so CSS / IntersectionObserver can animate stroke drawing. */
  draw?: boolean;
  /** Smoothly traces the stroke whenever the kolam identity changes. Default true. */
  animateSwap?: boolean;
  /** Optional 0..1 scrubbed progress for scroll-driven drawing (overrides CSS draw). */
  progress?: number;
  /** Adds a subtle terracotta kaavi threshold halo behind the rice-flour strands. */
  kaaviAccent?: boolean;
  /** Stroke width of the kolam strand. Default 1.4. */
  strokeWidth?: number;
}

/**
 * Renders an authentic multi-family Tamil Kolam (Sikku Kambi, Padi, Hridaya Kamalam Lotus,
 * Aishwarya Star, and Ner-Pulli Square) with smooth stroke-drawing transitions.
 */
export function SikkuKolam({
  diagram,
  name,
  rootNumber,
  pattern,
  size = 5,
  kind = 'diamond',
  seed = 108,
  draw = false,
  animateSwap = true,
  progress,
  kaaviAccent = false,
  strokeWidth = 1.4,
  className,
  ...props
}: SikkuKolamProps) {
  const computed = useMemo<KolamDiagram>(() => {
    if (diagram) return diagram;
    if (name !== undefined) return kolamFromName(name, rootNumber);
    return generateSikkuKolam({ pattern, size, kind, seed });
  }, [diagram, name, rootNumber, pattern, size, kind, seed]);

  const scrubbed = typeof progress === 'number';
  const clamped = scrubbed ? Math.max(0, Math.min(1, progress)) : 1;

  return (
    <svg
      key={animateSwap && !scrubbed ? computed.id : undefined}
      viewBox={computed.viewBox}
      fill="none"
      aria-hidden
      className={cn(
        'text-kolam',
        draw && !scrubbed && 'kolam-draw',
        animateSwap && !scrubbed && !draw && 'kolam-swap-in',
        className,
      )}
      {...props}
    >
      <g fill="currentColor" opacity={scrubbed ? 0.25 + clamped * 0.65 : 0.78}>
        {computed.pullis.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r={computed.size === 7 ? 1.55 : 1.85} />
        ))}
      </g>

      {kaaviAccent && (
        <g opacity={0.3}>
          {computed.paths.map((d, i) => (
            <path
              key={`kaavi-${i}`}
              d={d}
              pathLength={1}
              stroke="var(--nz-kungumam)"
              strokeWidth={strokeWidth * 2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={
                scrubbed
                  ? { strokeDasharray: 1, strokeDashoffset: 1 - clamped }
                  : animateSwap && !draw
                    ? { animationDelay: `${i * 110}ms` }
                    : undefined
              }
            />
          ))}
        </g>
      )}

      <g opacity={0.9}>
        {computed.paths.map((d, i) => (
          <path
            key={`strand-${i}`}
            d={d}
            pathLength={1}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={
              scrubbed
                ? { strokeDasharray: 1, strokeDashoffset: 1 - clamped }
                : animateSwap && !draw
                  ? { animationDelay: `${i * 110}ms` }
                  : undefined
            }
          />
        ))}
      </g>
    </svg>
  );
}
