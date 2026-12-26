/**
 * Focus: for calculating and reading. A low warm drone and a faint pad, no
 * rhythm and no events, so nothing competes for attention.
 */
import type { AudioGraph } from '../graph/create-graph';
import { startDrone } from '../synth/drone';
import { startPad } from '../synth/pad';
import { createBed, type Bed } from './bed';

export function startFocus(graph: AudioGraph, fadeIn: number): Bed {
  const bed = createBed(graph, { fadeIn, send: 0.3 });
  bed.addSustained(startDrone(graph, bed.input, 0.08));
  bed.addSustained(startPad(graph, bed.input, { level: 0.028, brightness: 1600 }));
  return bed;
}
