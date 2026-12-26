/** Toggle: two soft notes, Sa then Pa, like a small "yes". */
import { filter } from '../synth/nodes';
import { SA } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

const STEP = 0.075;

export const toggle: CueDefinition = {
  level: 0.08,
  send: 0.22,
  render({ voice, time, ratio }) {
    const soften = filter(voice, 'lowpass', 3500, 0.6);
    soften.connect(voice.input);
    [1, 1.5].forEach((interval, i) => {
      const t = time + i * STEP;
      const f = SA * 4 * interval * ratio;
      tone(voice, {
        type: 'sine',
        frequency: f,
        time: t,
        peak: 0.7,
        attack: 0.004,
        decay: 0.06,
        to: soften,
      });
      tone(voice, {
        type: 'triangle',
        frequency: f * 2,
        time: t,
        peak: 0.12,
        attack: 0.004,
        decay: 0.04,
        to: soften,
      });
    });
  },
};
