/**
 * Tiny node factories bound to a voice, so sound recipes read like a patch
 * sheet and every node is automatically cleaned up with its voice.
 */
import type { Voice } from './voice';

export function osc(
  voice: Voice,
  type: OscillatorType,
  frequency: number,
  detune = 0,
): OscillatorNode {
  const node = voice.ctx.createOscillator();
  node.type = type;
  node.frequency.value = frequency;
  node.detune.value = detune;
  return node; // Sources are owned via voice.play().
}

export function amp(voice: Voice, value = 0): GainNode {
  const node = voice.own(voice.ctx.createGain());
  node.gain.value = value;
  return node;
}

export function filter(
  voice: Voice,
  type: BiquadFilterType,
  frequency: number,
  q = 0.707,
): BiquadFilterNode {
  const node = voice.own(voice.ctx.createBiquadFilter());
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

export function noise(voice: Voice, buffer: AudioBuffer): AudioBufferSourceNode {
  const node = voice.ctx.createBufferSource();
  node.buffer = buffer;
  node.loop = true;
  return node;
}

/** Start a looping noise source at a random offset so repeats never sound identical. */
export function playNoise(
  voice: Voice,
  source: AudioBufferSourceNode,
  start: number,
  stop?: number,
): void {
  const duration = source.buffer?.duration ?? 0;
  voice.play(source, start, stop, duration > 0 ? Math.random() * duration : 0);
}
