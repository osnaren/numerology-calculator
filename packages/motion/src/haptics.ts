/**
 * Haptics through the Vibration API. It works in Android browsers; iPhone Safari has no
 * vibration API, so calls there are silent no-ops. Patterns stay short and soft.
 */
export const HAPTIC_PATTERNS = {
  tap: [8],
  tick: [4],
  toggle: [10, 30, 10],
  success: [12, 60, 18, 60, 30],
  reveal: [6, 40, 6, 40, 6, 40, 24],
  error: [30, 50, 30],
} as const satisfies Record<string, readonly number[]>;

export type HapticPattern = keyof typeof HAPTIC_PATTERNS;

let enabled = true;

export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export function supportsHaptics(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function haptic(pattern: HapticPattern): void {
  if (!enabled || !supportsHaptics()) return;
  try {
    navigator.vibrate([...HAPTIC_PATTERNS[pattern]]);
  } catch {
    // Some browsers throw when called without a user gesture; haptics are optional.
  }
}
