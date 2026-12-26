/**
 * Reveal: a rising shimmer swell (~1.5 s) as a result or section unveils.
 * Staggered Sa/Pa partials glide up into pitch while a band of noise sweeps
 * upward through them like light spreading.
 */
import { swell } from '../synth/envelope';
import { amp, filter, noise, osc, playNoise } from '../synth/nodes';
import { PA, SA_HIGH } from '../synth/pitch';
import type { CueDefinition } from './types';

const NOTES = [SA_HIGH, PA * 2, SA_HIGH * 2, PA * 4] as const;

export const reveal: CueDefinition = {
  level: 0.09,
  send: 0.6,
  render({ graph, voice, time, ratio }) {
    NOTES.forEach((note, i) => {
      const t = time + i * 0.11;
      const f = note * ratio;
      const env = amp(voice);
      env.connect(voice.input);
      const end = swell(env.gain, t, {
        rise: 0.85 - i * 0.08,
        hold: 0.12,
        fall: 0.6,
        peak: 0.42 / (1 + i * 0.7),
      });
      for (const cents of [-5, 5]) {
        const sine = osc(voice, 'sine', f * 0.94, cents);
        sine.frequency.setValueAtTime(f * 0.94, t);
        sine.frequency.exponentialRampToValueAtTime(f, t + 0.7);
        sine.connect(env);
        voice.play(sine, t, end + 0.05);
      }
    });

    const band = filter(voice, 'bandpass', 2000 * ratio, 3);
    band.frequency.setValueAtTime(2000 * ratio, time);
    band.frequency.exponentialRampToValueAtTime(Math.min(11_000, 9000 * ratio), time + 1.1);
    const env = amp(voice);
    band.connect(env);
    env.connect(voice.input);
    const end = swell(env.gain, time, { rise: 1, hold: 0.05, fall: 0.45, peak: 0.12 });
    const air = noise(voice, graph.whiteNoise);
    air.connect(band);
    playNoise(voice, air, time, end + 0.05);
  },
};
