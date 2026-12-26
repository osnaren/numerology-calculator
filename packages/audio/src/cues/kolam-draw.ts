/**
 * Kolam draw: soft rice-flour whisper across damp temple stone as a kolam stroke closes.
 */
import { swell } from '../synth/envelope';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import type { CueDefinition } from './types';

export const kolamDraw: CueDefinition = {
  level: 0.065,
  send: 0.3,
  render({ graph, voice, time, ratio }) {
    const band = filter(voice, 'bandpass', 2400 * ratio, 2.2);
    band.frequency.setValueAtTime(1900 * ratio, time);
    band.frequency.exponentialRampToValueAtTime(3400 * ratio, time + 0.35);
    band.frequency.exponentialRampToValueAtTime(1600 * ratio, time + 0.72);

    const soft = filter(voice, 'lowpass', 5200, 0.6);
    const env = amp(voice);
    const end = swell(env.gain, time, { rise: 0.14, hold: 0.18, fall: 0.42, peak: 1 });

    const grain = noise(voice, graph.whiteNoise);
    grain.connect(band);
    band.connect(soft);
    soft.connect(env);
    env.connect(voice.input);
    playNoise(voice, grain, time, end + 0.04);
  },
};
