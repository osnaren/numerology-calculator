'use client';

import Lenis from 'lenis';
import { useEffect } from 'react';
import { gsap, ScrollTrigger } from './gsap';
import { useReducedMotion } from './reduced-motion';

let instance: Lenis | null = null;

/** The running Lenis instance, for programmatic scrolling (scroll to section, to top). */
export function getLenis(): Lenis | null {
  return instance;
}

/**
 * Inertial smooth scrolling, driven by GSAP's ticker so ScrollTrigger scenes stay in sync.
 * Turned off entirely when reduced motion is on.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    instance = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, [reduced]);

  return null;
}
