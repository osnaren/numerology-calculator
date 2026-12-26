'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from './reduced-motion';

/** Pulls its child gently toward the pointer, then springs back. Pointer devices only. */
export function Magnetic({
  children,
  strength = 0.35,
}: {
  children: ReactNode;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || reduced || !contextSafe || !window.matchMedia('(pointer: fine)').matches) return;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      const move = contextSafe((e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      const leave = contextSafe(() => {
        xTo(0);
        yTo(0);
      });
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      return () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    { scope: ref, dependencies: [reduced, strength] },
  );

  return (
    <span ref={ref} className="inline-block">
      {children}
    </span>
  );
}
