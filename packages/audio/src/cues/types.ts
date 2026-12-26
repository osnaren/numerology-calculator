import type { AudioGraph } from '../graph/create-graph';
import type { Voice } from '../synth/voice';

export interface CueContext {
  readonly graph: AudioGraph;
  /** Voice to build into; the dispatcher seals it afterwards. */
  readonly voice: Voice;
  /** Audio time to start at. */
  readonly time: number;
  /** Frequency ratio from `PlayOptions.pitch` (1 = as designed). */
  readonly ratio: number;
}

export interface CueDefinition {
  /** Designed output level, before the caller's `gain` option. */
  readonly level: number;
  /** Reverb send, 0..1. */
  readonly send: number;
  render(context: CueContext): void;
}
