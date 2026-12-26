'use client';

import { useRef } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from './reduced-motion';

export interface CountUpProps {
  value: number;
  className?: string;
  duration?: number;
  delay?: number;
  /** Format the shown number (e.g. Tamil numerals). */
  format?: (n: number) => string;
  onTick?: (n: number) => void;
}

/** Rolls a number up from zero; calls onTick on each new integer (for sound and haptics). */
export function CountUp({
  value,
  className,
  duration = 1.2,
  delay = 0,
  format = String,
  onTick,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (reduced) {
        el.textContent = format(value);
        return;
      }
      const state = { n: 0 };
      let last = -1;
      gsap.to(state, {
        n: value,
        duration,
        delay,
        ease: 'power2.out',
        onUpdate: () => {
          const n = Math.round(state.n);
          if (n !== last) {
            last = n;
            el.textContent = format(n);
            onTick?.(n);
          }
        },
      });
    },
    { scope: ref, dependencies: [value, reduced] },
  );

  return (
    <span ref={ref} className={className}>
      {format(reduced ? value : 0)}
    </span>
  );
}
