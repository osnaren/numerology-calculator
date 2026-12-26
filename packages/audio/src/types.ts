/**
 * Public types for the Naazhi sound engine.
 *
 * Everything here is framework-free. The React bindings live in `./react`.
 */

/** One-shot interface sounds. */
export type SoundCue =
  | 'tap'
  | 'hover'
  | 'toggle'
  | 'tick'
  | 'reveal'
  | 'chime'
  | 'whoosh'
  | 'error'
  | 'waterDrop'
  | 'kolamDraw'
  | 'flameCatch'
  | 'veenaPluck';

/** Long-running ambient beds & generative Carnatic raga soundscapes. `silence` fades every bed out. */
export type AmbientScene =
  'cosmos' | 'mohanam' | 'kalyani' | 'hamsadhwani' | 'temple' | 'focus' | 'silence';

export interface PlayOptions {
  /** Semitone offset, e.g. walk a scale with 0, 2, 4, 7 … */
  pitch?: number;
  /** 0..1 multiplier on the cue's designed level. */
  gain?: number;
  /** -1 (left) .. 1 (right). */
  pan?: number;
}

export interface AudioEngine {
  /** True once the user has switched sound on (and until they switch it off). */
  readonly enabled: boolean;
  /** Master volume, 0..1. */
  readonly volume: number;
  /** The scene that plays whenever sound is enabled. */
  readonly scene: AmbientScene;
  /**
   * Create/resume the AudioContext, fade the master in and start the current scene.
   * Must be called from a user gesture (click, key press, touch).
   */
  enable(): Promise<void>;
  /** Fade everything out, then suspend the context. */
  disable(): void;
  /** Set master volume 0..1 (clamped, smoothed). */
  setVolume(v: number): void;
  /** Fire a one-shot cue. No-op while disabled or before a context exists. */
  play(cue: SoundCue, opts?: PlayOptions): void;
  /** Crossfade to another ambient bed. Remembered while disabled. */
  setScene(scene: AmbientScene, fadeSeconds?: number): void;
  /** Notifies on enabled/volume/scene changes. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Stop everything, close the context and drop listeners. */
  dispose(): void;
}
