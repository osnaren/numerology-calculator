/**
 * Veena pluck: warm plucked string harmonic voice for typing letters into Name Numerology.
 * Pair with `pitch` in semitones (e.g. Carnatic pentatonic/Mohanam intervals) per letter.
 */
import { filter } from '../synth/nodes';
import { SA } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

export const veenaPluck: CueDefinition = {
  level: 0.11,
  send: 0.4,
  render({ voice, time, ratio }) {
    const body = filter(voice, 'lowpass', 2600, 1.2);
    body.frequency.setValueAtTime(3200, time);
    body.frequency.exponentialRampToValueAtTime(900, time + 0.35);
    body.connect(voice.input);

    const f0 = SA * 2 * ratio;
    // Fundamental + 2nd & 3rd nasal bridge harmonics (characteristic jawari shimmer)
    tone(voice, {
      type: 'triangle',
      frequency: f0,
      time,
      peak: 0.72,
      attack: 0.004,
      decay: 0.26,
      to: body,
    });
    tone(voice, {
      type: 'sawtooth',
      frequency: f0 * 2,
      detune: 4,
      time,
      peak: 0.22,
      attack: 0.003,
      decay: 0.14,
      to: body,
    });
    tone(voice, {
      type: 'sine',
      frequency: f0 * 3,
      time,
      peak: 0.14,
      attack: 0.003,
      decay: 0.09,
      to: body,
    });
  },
};
