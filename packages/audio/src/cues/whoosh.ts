/** Whoosh: filtered noise sweeping across the stereo field, for page transitions. */
import { swell } from '../synth/envelope';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import type { CueDefinition } from './types';

export const whoosh: CueDefinition = {
  level: 0.09,
  send: 0.35,
  render({ graph, voice, time, ratio }) {
    const band = filter(voice, 'bandpass', 300 * ratio, 1.1);
    band.frequency.setValueAtTime(300 * ratio, time);
    band.frequency.exponentialRampToValueAtTime(2600 * ratio, time + 0.45);
    band.frequency.exponentialRampToValueAtTime(700 * ratio, time + 0.95);

    const soften = filter(voice, 'lowpass', 6000, 0.5);

    const panner = voice.own(voice.ctx.createStereoPanner());
    panner.pan.setValueAtTime(-0.5, time);
    panner.pan.linearRampToValueAtTime(0.5, time + 0.9);

    const env = amp(voice);
    const end = swell(env.gain, time, { rise: 0.35, hold: 0.05, fall: 0.55, peak: 1 });

    const air = noise(voice, graph.whiteNoise);
    air.connect(band);
    band.connect(soften);
    soften.connect(env);
    env.connect(panner);
    panner.connect(voice.input);
    playNoise(voice, air, time, end + 0.05);
  },
};
