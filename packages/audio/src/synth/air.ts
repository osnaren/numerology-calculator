/**
 * Air: band-limited pink noise with a slowly wandering band, like the hush of
 * a large stone hall at night.
 */
import type { AudioGraph } from '../graph/create-graph';
import { filter, noise, playNoise } from './nodes';
import { lfo } from './lfo';
import type { Sustained } from './sustained';
import { createVoice } from './voice';

export function startAir(
  graph: AudioGraph,
  destination: AudioNode,
  level: number,
): Sustained | null {
  const voice = createVoice(graph, graph.ambientVoices, { destination, gain: level });
  if (!voice) return null;
  const t = graph.ctx.currentTime;

  const band = filter(voice, 'bandpass', 700, 0.6);
  lfo(voice, band.frequency, 0.035, 280, t);
  const soften = filter(voice, 'lowpass', 2200, 0.5);

  const source = noise(voice, graph.pinkNoise);
  source.connect(band);
  band.connect(soften);
  soften.connect(voice.input);
  playNoise(voice, source, t);

  voice.seal();
  return { stop: (time) => voice.stopAll(time) };
}
