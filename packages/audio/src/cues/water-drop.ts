/**
 * Water drop: a single resonant drop hitting copper water in the Naazhi Vattil clock.
 * Upward sine pitch-glide with a subtle metallic partial.
 */
import { decayTail, pluck } from '../synth/envelope';
import { amp, osc } from '../synth/nodes';
import { SA } from '../synth/pitch';
import type { CueDefinition } from './types';

export const waterDrop: CueDefinition = {
  level: 0.1,
  send: 0.45,
  render({ voice, time, ratio }) {
    const startFreq = SA * 5 * ratio;
    const endFreq = SA * 10.5 * ratio;

    const env = amp(voice);
    env.connect(voice.input);
    pluck(env.gain, time, { attack: 0.003, peak: 1, decay: 0.085 });

    const drop = osc(voice, 'sine', startFreq);
    drop.frequency.setValueAtTime(startFreq, time);
    drop.frequency.exponentialRampToValueAtTime(endFreq, time + 0.075);
    drop.connect(env);
    voice.play(drop, time, time + 0.003 + decayTail(0.085));

    // Faint copper-bowl ring underneath
    const ringEnv = amp(voice);
    ringEnv.connect(voice.input);
    pluck(ringEnv.gain, time + 0.01, { attack: 0.006, peak: 0.22, decay: 0.22 });
    const copper = osc(voice, 'triangle', SA * 3 * ratio);
    copper.connect(ringEnv);
    voice.play(copper, time + 0.01, time + 0.016 + decayTail(0.22));
  },
};
