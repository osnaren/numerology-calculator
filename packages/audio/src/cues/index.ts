/**
 * Cue registry and dispatcher. Adding a cue = one module + one line here (and
 * the name in `SoundCue`).
 */
import type { AudioGraph } from '../graph/create-graph';
import { clamp } from '../synth/math';
import { semitones } from '../synth/pitch';
import { createVoice } from '../synth/voice';
import type { PlayOptions, SoundCue } from '../types';
import { chime } from './chime';
import { error } from './error';
import { flameCatch } from './flame-catch';
import { hover } from './hover';
import { kolamDraw } from './kolam-draw';
import { reveal } from './reveal';
import { tap } from './tap';
import { tick } from './tick';
import { toggle } from './toggle';
import type { CueDefinition } from './types';
import { veenaPluck } from './veena-pluck';
import { waterDrop } from './water-drop';
import { whoosh } from './whoosh';

export const CUES: Readonly<Record<SoundCue, CueDefinition>> = {
  tap,
  hover,
  toggle,
  tick,
  reveal,
  chime,
  whoosh,
  error,
  waterDrop,
  kolamDraw,
  flameCatch,
  veenaPluck,
};

export const SOUND_CUES = Object.keys(CUES) as SoundCue[];

/** Render `cue` now. Returns false if it was dropped (voice cap reached). */
export function renderCue(graph: AudioGraph, cue: SoundCue, opts: PlayOptions = {}): boolean {
  const definition = CUES[cue];
  const voice = createVoice(graph, graph.cueVoices, {
    gain: definition.level * clamp(opts.gain ?? 1, 0, 1, 1),
    pan: clamp(opts.pan ?? 0, -1, 1, 0),
    send: definition.send,
  });
  if (!voice) return false;
  definition.render({
    graph,
    voice,
    // A few ms ahead so nothing is scheduled in the past (which clicks).
    time: graph.ctx.currentTime + 0.005,
    ratio: semitones(clamp(opts.pitch ?? 0, -48, 48, 0)),
  });
  voice.seal();
  return true;
}
