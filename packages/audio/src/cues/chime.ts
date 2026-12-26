/** Chime: a clear temple-bell strike for a finished result (~3 s of ring). */
import { strikeBell, strikeTransient } from '../synth/bell';
import { SA } from '../synth/pitch';
import type { CueDefinition } from './types';

export const chime: CueDefinition = {
  level: 0.11,
  send: 0.5,
  render({ graph, voice, time, ratio }) {
    const frequency = SA * 4 * ratio;
    strikeBell(voice, { frequency, time, decay: 0.9, level: 1, brightness: 0.75 });
    strikeTransient(voice, graph.whiteNoise, { frequency, time, level: 0.15 });
  },
};
