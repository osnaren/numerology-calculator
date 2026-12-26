/** Tap: a soft glass-and-wood click for buttons and selections. */
import { strikeTransient } from '../synth/bell';
import { filter } from '../synth/nodes';
import { SA } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

export const tap: CueDefinition = {
  level: 0.13,
  send: 0.15,
  render({ graph, voice, time, ratio }) {
    // Glassy ping, very short.
    tone(voice, {
      type: 'sine',
      frequency: SA * 12 * ratio,
      time,
      peak: 0.45,
      attack: 0.002,
      decay: 0.035,
    });
    // Wooden body underneath, rounded off.
    const body = filter(voice, 'lowpass', 1400, 0.7);
    body.connect(voice.input);
    tone(voice, {
      type: 'triangle',
      frequency: SA * 4 * ratio,
      time,
      peak: 0.6,
      attack: 0.002,
      decay: 0.025,
      to: body,
    });
    strikeTransient(voice, graph.whiteNoise, { frequency: 1600 * ratio, time, level: 0.2 });
  },
};
