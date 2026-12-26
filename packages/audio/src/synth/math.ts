/** Small numeric helpers shared across the engine. */

/** Clamp to [min, max]; non-finite input falls back to `fallback`. */
export function clamp(value: number, min: number, max: number, fallback = min): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Uniform random number in [min, max). */
export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** Pick a random element of a non-empty readonly array. */
export function pickOne<T>(items: readonly [T, ...T[]]): T {
  return items[Math.floor(Math.random() * items.length)] ?? items[0];
}
