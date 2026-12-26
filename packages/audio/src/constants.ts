/**
 * Global levels and limits. Kept deliberately conservative: the site should
 * feel like sound drifting in from another room, never like a notification.
 */

/** Volume the engine starts at before the user touches the slider. */
export const DEFAULT_VOLUME = 0.7;

/** Scene that plays when sound is first enabled. */
export const DEFAULT_SCENE = 'cosmos' as const;

/** Fixed trim before the compressor so that volume = 1 still leaves headroom. */
export const MASTER_TRIM = 0.55;

/** Seconds for the master fade when enabling / disabling. */
export const MASTER_FADE_IN = 0.9;
export const MASTER_FADE_OUT = 0.45;

/** Default scene crossfade, in seconds. */
export const SCENE_FADE = 3;

/** Maximum simultaneous one-shot cues; extra cues are dropped, not queued. */
export const MAX_CUE_VOICES = 12;

/** Safety cap for ambient voices (plucks, bells) inside beds. */
export const MAX_AMBIENT_VOICES = 48;

/**
 * Minimum gap between repeats of the same cue, in seconds. Fast pointer
 * movement or quick typing must never turn into a machine-gun.
 */
export const CUE_MIN_INTERVAL: Readonly<Record<string, number>> = {
  hover: 0.07,
  tick: 0.035,
  tap: 0.03,
  toggle: 0.06,
  whoosh: 0.25,
  error: 0.2,
  waterDrop: 0.08,
  kolamDraw: 0.3,
  flameCatch: 0.25,
  veenaPluck: 0.045,
};
