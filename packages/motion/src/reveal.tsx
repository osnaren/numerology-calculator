'use client';

import { useRef, type ElementType, type HTMLAttributes } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from './reduced-motion';
import { STAGGER } from './tokens';

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Animate direct children one after another instead of the element as a whole. */
  stagger?: boolean;
  delay?: number;
  y?: number;
}

/** Fades and lifts content into view as it scrolls in. Content is visible without JS. */
export function Reveal({
  as: Tag = 'div',
  stagger,
  delay = 0,
  y = 36,
  children,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced || !ref.current) return;
      const targets = stagger ? Array.from(ref.current.children) : ref.current;
      gsap.from(targets, {
        y,
        opacity: 0,
        filter: 'blur(8px)',
        duration: 1.2,
        delay,
        stagger: stagger ? STAGGER.card : 0,
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        clearProps: 'filter',
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
}
