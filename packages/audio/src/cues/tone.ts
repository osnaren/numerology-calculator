/**
 * The building block most cues share: an oscillator with a pluck envelope,
 * routed into a destination node of the voice.
 */
import { decayTail, pluck } from '../synth/envelope';
import { amp, osc } from '../synth/nodes';
import type { Voice } from '../synth/voice';

export interface ToneSpec {
  type: OscillatorType;
  frequency: number;
  time: number;
  peak: number;
  attack: number;
  decay: number;
  detune?: number;
  /** Where to connect; defaults to the voice input. */
  to?: AudioNode;
}

export function tone(voice: Voice, spec: ToneSpec): void {
  const env = amp(voice);
  env.connect(spec.to ?? voice.input);
  pluck(env.gain, spec.time, { attack: spec.attack, peak: spec.peak, decay: spec.decay });
  const source = osc(voice, spec.type, spec.frequency, spec.detune ?? 0);
  source.connect(env);
  voice.play(source, spec.time, spec.time + spec.attack + decayTail(spec.decay));
}
