/** Error: a soft, low descending two-tone. Informative, never alarming. */
import { filter } from '../synth/nodes';
import { SA, semitones } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

const NOTES = [SA * 2 * semitones(-2), SA * 2 * semitones(-5)] as const;

export const error: CueDefinition = {
  level: 0.09,
  send: 0.2,
  render({ voice, time, ratio }) {
    const soften = filter(voice, 'lowpass', 900, 0.7);
    soften.connect(voice.input);
    NOTES.forEach((note, i) => {
      const t = time + i * 0.14;
      const f = note * ratio;
      tone(voice, {
        type: 'triangle',
        frequency: f,
        time: t,
        peak: 0.7,
        attack: 0.012,
        decay: 0.09,
        to: soften,
      });
      tone(voice, {
        type: 'sine',
        frequency: f / 2,
        time: t,
        peak: 0.3,
        attack: 0.012,
        decay: 0.1,
        to: soften,
      });
    });
  },
};
