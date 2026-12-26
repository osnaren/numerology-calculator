/**
 * Tick: a short, bright pluck. Used as each letter of a name is counted;
 * callers pass `pitch` to walk up a scale.
 */
import { filter } from '../synth/nodes';
import { SA } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

export const tick: CueDefinition = {
  level: 0.075,
  send: 0.25,
  render({ voice, time, ratio }) {
    const bright = filter(voice, 'lowpass', 5000, 0.8);
    bright.connect(voice.input);
    const f = SA * 4 * ratio;
    tone(voice, {
      type: 'triangle',
      frequency: f,
      time,
      peak: 0.8,
      attack: 0.002,
      decay: 0.07,
      to: bright,
    });
    tone(voice, {
      type: 'sine',
      frequency: f * 2,
      time,
      peak: 0.25,
      attack: 0.002,
      decay: 0.04,
      to: bright,
    });
  },
};
