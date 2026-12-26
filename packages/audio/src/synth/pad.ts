/**
 * Shimmer pad: clusters of detuned sines, each drifting in pitch and level on
 * its own slow LFO. No two moments are the same, but nothing ever "moves"
 * quickly enough to draw attention.
 */
import type { AudioGraph } from '../graph/create-graph';
import { amp, filter, osc } from './nodes';
import { lfo } from './lfo';
import { rand } from './math';
import { PA, SA_HIGH } from './pitch';
import type { Sustained } from './sustained';
import { createVoice } from './voice';

export interface PadOptions {
  level: number;
  /** Frequencies of the cluster's notes. */
  notes?: readonly number[];
  /** Lowpass cutoff; lower = warmer. */
  brightness?: number;
}

/** Sa and Pa stacked across two octaves: open, consonant, never resolving. */
const DEFAULT_NOTES = [PA, SA_HIGH, PA * 2, SA_HIGH * 2] as const;

export function startPad(
  graph: AudioGraph,
  destination: AudioNode,
  { level, notes = DEFAULT_NOTES, brightness = 2400 }: PadOptions,
): Sustained | null {
  const voice = createVoice(graph, graph.ambientVoices, { destination, gain: level });
  if (!voice) return null;
  const t = graph.ctx.currentTime;

  const tone = filter(voice, 'lowpass', brightness, 0.5);
  tone.connect(voice.input);

  notes.forEach((frequency, index) => {
    // Higher notes sit quieter so the pad stays dark.
    const noteGain = amp(voice, 0.6 / (1 + index * 0.6));
    noteGain.connect(tone);
    // Breathing: each note swells on its own slow cycle.
    lfo(voice, noteGain.gain, rand(0.02, 0.07), noteGain.gain.value * 0.55, t);

    for (const spread of [-1, 1]) {
      const sine = osc(voice, 'sine', frequency, spread * rand(3, 7));
      sine.connect(noteGain);
      // Drift: a few cents of wandering pitch gives the shimmer.
      lfo(voice, sine.detune, rand(0.03, 0.11), rand(4, 9), t);
      voice.play(sine, t);
    }
  });

  voice.seal();
  return { stop: (time) => voice.stopAll(time) };
}
