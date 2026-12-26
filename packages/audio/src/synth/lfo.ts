/**
 * Low-frequency oscillators for slow, organic movement. An LFO is a sine
 * oscillator scaled by a gain and summed into an AudioParam.
 */
import { amp, osc } from './nodes';
import type { Voice } from './voice';

/** Modulate `param` by ±`depth` at `rate` Hz, starting at `time`, until the voice stops. */
export function lfo(
  voice: Voice,
  param: AudioParam,
  rate: number,
  depth: number,
  time: number,
): void {
  const source = osc(voice, 'sine', rate);
  const scale = amp(voice, depth);
  source.connect(scale);
  scale.connect(param);
  voice.play(source, time);
}
