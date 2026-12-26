/**
 * Per-key minimum-interval throttle on an injectable clock. Keeps rapid
 * `hover`/`tick` repeats from stacking into noise.
 */
export interface Throttle {
  /** True if `key` may fire at `now` (and records it); false if too soon. */
  allow(key: string, now: number): boolean;
}

export function createThrottle(intervals: Readonly<Record<string, number>>): Throttle {
  const last = new Map<string, number>();
  return {
    allow(key, now) {
      const gap = intervals[key] ?? 0;
      const previous = last.get(key);
      if (previous !== undefined && now - previous < gap) return false;
      last.set(key, now);
      return true;
    },
  };
}
