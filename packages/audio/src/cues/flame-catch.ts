/**
 * Flame catch: warm ascending brass shimmer + gentle breath when dawn breaks or a lamp lights.
 */
import { swell } from '../synth/envelope';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import { SA } from '../synth/pitch';
import { tone } from './tone';
import type { CueDefinition } from './types';

export const flameCatch: CueDefinition = {
  level: 0.1,
  send: 0.55,
  render({ graph, voice, time, ratio }) {
    // Soft wick ignition breath
    const breathBand = filter(voice, 'bandpass', 950 * ratio, 1.4);
    const breathEnv = amp(voice);
    const breathEnd = swell(breathEnv.gain, time, {
      rise: 0.05,
      hold: 0.04,
      fall: 0.28,
      peak: 0.5,
    });
    const src = noise(voice, graph.whiteNoise);
    src.connect(breathBand);
    breathBand.connect(breathEnv);
    breathEnv.connect(voice.input);
    playNoise(voice, src, time, breathEnd + 0.03);

    // Warm Sa–Pa–Sa fifth harmonic bloom
    const warm = filter(voice, 'lowpass', 2400, 0.6);
    warm.connect(voice.input);
    tone(voice, {
      type: 'sine',
      frequency: SA * 2 * ratio,
      time: time + 0.03,
      peak: 0.65,
      attack: 0.08,
      decay: 0.65,
      to: warm,
    });
    tone(voice, {
      type: 'triangle',
      frequency: SA * 3 * ratio,
      time: time + 0.09,
      peak: 0.42,
      attack: 0.1,
      decay: 0.58,
      to: warm,
    });
    tone(voice, {
      type: 'sine',
      frequency: SA * 4 * ratio,
      time: time + 0.15,
      peak: 0.28,
      attack: 0.12,
      decay: 0.52,
      to: warm,
    });
  },
};
