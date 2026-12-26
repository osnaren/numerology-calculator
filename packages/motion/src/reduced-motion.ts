'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

let override: boolean | null = null;
const listeners = new Set<() => void>();

function systemPrefersReduced(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(QUERY).matches;
}

/** Whether motion should be reduced, combining the OS setting and the in-app setting. */
export function prefersReducedMotion(): boolean {
  return override ?? systemPrefersReduced();
}

/** Called by the app's settings: true forces reduced, false forces full, null follows the OS. */
export function setReducedMotionOverride(value: boolean | null): void {
  override = value;
  document.documentElement.dataset.motion = prefersReducedMotion() ? 'reduced' : 'full';
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', listener);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener('change', listener);
  };
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
