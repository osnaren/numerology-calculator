/** Hover: a barely-there puff of air with a glint on top. */
import { pluck } from '../synth/envelope';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import { tone } from './tone';
import type { CueDefinition } from './types';

export const hover: CueDefinition = {
  level: 0.032,
  send: 0.3,
  render({ graph, voice, time, ratio }) {
    const band = filter(voice, 'bandpass', 7000 * ratio, 1.8);
    const env = amp(voice);
    band.connect(env);
    env.connect(voice.input);
    pluck(env.gain, time, { attack: 0.003, peak: 1, decay: 0.012 });
    const air = noise(voice, graph.whiteNoise);
    air.connect(band);
    playNoise(voice, air, time, time + 0.12);

    tone(voice, {
      type: 'sine',
      frequency: 2637 * ratio,
      time,
      peak: 0.2,
      attack: 0.004,
      decay: 0.02,
    });
  },
};
