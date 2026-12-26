/**
 * Low warm drone: Sa in two octaves with a quiet Pa, through a lowpass that
 * slowly opens and closes. The focus scene's floor.
 */
import type { AudioGraph } from '../graph/create-graph';
import { amp, filter, osc } from './nodes';
import { lfo } from './lfo';
import { PA, SA, SA_LOW } from './pitch';
import type { Sustained } from './sustained';
import { createVoice } from './voice';

export function startDrone(
  graph: AudioGraph,
  destination: AudioNode,
  level: number,
): Sustained | null {
  const voice = createVoice(graph, graph.ambientVoices, { destination, gain: level });
  if (!voice) return null;
  const t = graph.ctx.currentTime;

  const tone = filter(voice, 'lowpass', 520, 0.7);
  lfo(voice, tone.frequency, 0.05, 120, t);

  const breath = amp(voice, 1);
  lfo(voice, breath.gain, 0.08, 0.22, t);

  tone.connect(breath);
  breath.connect(voice.input);

  const partials: ReadonlyArray<[OscillatorType, number, number, number]> = [
    // type, frequency, level, detune (cents)
    ['triangle', SA_LOW, 0.55, -2],
    ['sine', SA, 0.4, 1.5],
    ['sine', PA / 2, 0.18, 0],
    ['triangle', SA, 0.12, 6],
  ];
  for (const [type, frequency, partialLevel, detune] of partials) {
    const source = osc(voice, type, frequency, detune);
    const gain = amp(voice, partialLevel);
    source.connect(gain);
    gain.connect(tone);
    voice.play(source, t);
  }

  voice.seal();
  return { stop: (time) => voice.stopAll(time) };
}
