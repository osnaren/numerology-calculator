/**
 * Temple: the tanpura in a stone hall, a faint hush of air, and every so
 * often a deep bell from somewhere far across the courtyard.
 */
import type { AudioGraph } from '../graph/create-graph';
import { strikeBell } from '../synth/bell';
import { rand, pickOne } from '../synth/math';
import { startAir } from '../synth/air';
import { SA, SA_LOW, PA } from '../synth/pitch';
import { every } from '../synth/scheduler';
import { startTanpura } from '../synth/tanpura';
import { createVoice } from '../synth/voice';
import { createBed, type Bed } from './bed';

/** Deep bell pitches, tuned to the drone so they never clash. */
const BELLS = [SA_LOW * 1.5, SA, SA, PA] as const;

export function startTemple(graph: AudioGraph, fadeIn: number): Bed {
  const bed = createBed(graph, { fadeIn, send: 0.55 });

  bed.addTimer(startTanpura(graph, bed.input, { levelScale: 0.8 }));
  bed.addSustained(startAir(graph, bed.input, 0.03));

  bed.addTimer(
    every(
      graph.ctx,
      () => rand(14, 32),
      (time) => {
        const voice = createVoice(graph, graph.ambientVoices, {
          destination: bed.input,
          pan: rand(-0.5, 0.5),
        });
        if (!voice) return;
        // Distance = muffled and slow to speak.
        strikeBell(voice, {
          frequency: pickOne(BELLS),
          time,
          decay: rand(4.5, 6.5),
          level: rand(0.06, 0.08),
          brightness: 0.22,
        });
        voice.seal();
      },
      graph.ctx.currentTime + rand(3, 6),
    ),
  );

  return bed;
}
