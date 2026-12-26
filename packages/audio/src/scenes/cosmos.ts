/**
 * Cosmos: the default scene. Tanpura drone, a breath of shimmer pad, and now
 * and then a tiny high bell, like a star catching the light.
 */
import type { AudioGraph } from '../graph/create-graph';
import { strikeBell } from '../synth/bell';
import { pickOne, rand } from '../synth/math';
import { startPad } from '../synth/pad';
import { SA } from '../synth/pitch';
import { every } from '../synth/scheduler';
import { startTanpura } from '../synth/tanpura';
import { createVoice } from '../synth/voice';
import { createBed, type Bed } from './bed';

/** High twinkle notes: Sa, Ri, Pa across the upper octaves. */
const TWINKLES = [SA * 4, SA * 4 * (9 / 8), SA * 6, SA * 8, SA * 12] as const;

export function startCosmos(graph: AudioGraph, fadeIn: number): Bed {
  const bed = createBed(graph, { fadeIn, send: 0.45 });

  bed.addTimer(startTanpura(graph, bed.input));
  bed.addSustained(startPad(graph, bed.input, { level: 0.05 }));

  bed.addTimer(
    every(
      graph.ctx,
      () => rand(8, 20),
      (time) => {
        const voice = createVoice(graph, graph.ambientVoices, {
          destination: bed.input,
          gain: 1,
          pan: rand(-0.75, 0.75),
        });
        if (!voice) return;
        strikeBell(voice, {
          frequency: pickOne(TWINKLES),
          time,
          decay: rand(1.2, 2),
          level: rand(0.022, 0.035),
          brightness: 0.8,
        });
        voice.seal();
      },
      graph.ctx.currentTime + rand(5, 9),
    ),
  );

  return bed;
}
