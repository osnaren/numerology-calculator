'use client';

import { getAudioEngine, type SoundCue } from '@naazhi/audio';
import { haptic, type HapticPattern } from '@naazhi/motion';
import { useMemo } from 'react';

const PAIRS: Record<string, [SoundCue, HapticPattern | null]> = {
  tap: ['tap', 'tap'],
  hover: ['hover', null],
  toggle: ['toggle', 'toggle'],
  tick: ['tick', 'tick'],
  reveal: ['reveal', 'reveal'],
  success: ['chime', 'success'],
  whoosh: ['whoosh', null],
  error: ['error', 'error'],
  waterDrop: ['waterDrop', 'tick'],
  kolamDraw: ['kolamDraw', null],
  flameCatch: ['flameCatch', 'reveal'],
  veenaPluck: ['veenaPluck', 'tap'],
};

export type Feedback = keyof typeof PAIRS;

/**
 * One call gives sound and touch together, so every interaction feels the same everywhere.
 * Both channels respect the user's settings (sound off by default, haptics only on Android).
 */
export function useFeedback() {
  return useMemo(
    () => ({
      play(kind: Feedback, opts?: { pitch?: number }) {
        const [cue, pattern] = PAIRS[kind]!;
        getAudioEngine().play(cue, opts);
        if (pattern) haptic(pattern);
      },
    }),
    [],
  );
}
