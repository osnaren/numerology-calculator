/**
 * Tanpura: the drone heart of the site.
 *
 * Each string is a pair of slightly detuned sawtooth oscillators (rich in
 * harmonics) driven into a soft waveshaper. The tanpura's famous "jawari"
 * buzz comes from the string grazing a curved bridge, which makes overtones
 * bloom a moment *after* the pluck and then slowly sweep. We imitate that with
 * a lowpass whose cutoff rises after the attack and a resonant band that
 * glides upwards through the decay.
 */
import { SA, PA, SA_HIGH } from './pitch';
import { pluck, SILENT } from './envelope';
import { amp, filter, osc } from './nodes';
import { every } from './scheduler';
import { rand } from './math';
import { createVoice } from './voice';
import type { AudioGraph } from '../graph/create-graph';

/**
 * Soft, slightly asymmetric saturation (asymmetry adds warm even harmonics).
 * Zero in, zero out; the DC the asymmetry creates is removed by a highpass.
 */
function createJawariCurve(): Float32Array<ArrayBuffer> {
  const size = 1024;
  const curve = new Float32Array(size);
  const k = 2.2;
  const norm = Math.tanh(k);
  for (let i = 0; i < size; i++) {
    const x = (i / (size - 1)) * 2 - 1;
    curve[i] = Math.tanh(k * x) / norm + 0.08 * x * x;
  }
  return curve;
}

let jawariCurve: Float32Array<ArrayBuffer> | undefined;

export interface StringPluck {
  frequency: number;
  time: number;
  level: number;
  /** Seconds the string rings. */
  sustain: number;
  pan: number;
}

/** Pluck one tanpura string into `destination` (usually an ambient bed). */
export function pluckString(graph: AudioGraph, destination: AudioNode, p: StringPluck): void {
  const voice = createVoice(graph, graph.ambientVoices, { destination, gain: p.level, pan: p.pan });
  if (!voice) return;
  const { ctx } = voice;
  const { frequency: f, time: t, sustain } = p;

  const drive = amp(voice, 0.9);
  const shaper = voice.own(ctx.createWaveShaper());
  shaper.curve = jawariCurve ??= createJawariCurve();
  shaper.oversample = '2x';

  // Blocks the DC offset introduced by the asymmetric curve.
  const dcBlock = filter(voice, 'highpass', 35, 0.7);

  // Main tone: cutoff blooms after the pluck, then settles.
  const tone = filter(voice, 'lowpass', f * 2, 1.4);
  tone.frequency.setValueAtTime(f * 2, t);
  tone.frequency.linearRampToValueAtTime(f * 9, t + 0.55);
  tone.frequency.setTargetAtTime(f * 3.2, t + 0.55, sustain / 3);

  // Jawari band: a resonant formant that glides up as the string decays.
  const buzz = filter(voice, 'bandpass', 1100, 3);
  buzz.frequency.setValueAtTime(1100, t);
  buzz.frequency.linearRampToValueAtTime(2900, t + sustain);
  const buzzLevel = amp(voice, SILENT);
  buzzLevel.gain.setValueAtTime(SILENT, t);
  buzzLevel.gain.linearRampToValueAtTime(0.22, t + 0.35);
  buzzLevel.gain.setTargetAtTime(SILENT, t + 0.35, sustain / 3);

  const env = amp(voice, SILENT);
  // Slow-ish attack: a finger pluck, not a pick.
  pluck(env.gain, t, { attack: 0.035, peak: 1, decay: sustain / 6 });

  drive.connect(shaper);
  shaper.connect(dcBlock);
  dcBlock.connect(tone);
  dcBlock.connect(buzz);
  buzz.connect(buzzLevel);
  tone.connect(env);
  buzzLevel.connect(env);
  env.connect(voice.input);

  // Two strings' worth of detune, plus a quiet sine an octave down for body.
  for (const cents of [-4, 3.5]) {
    const saw = osc(voice, 'sawtooth', f, cents);
    const sawLevel = amp(voice, 0.32);
    saw.connect(sawLevel);
    sawLevel.connect(drive);
    voice.play(saw, t, t + sustain);
  }
  const body = osc(voice, 'sine', f / 2);
  const bodyLevel = amp(voice, 0.22);
  body.connect(bodyLevel);
  bodyLevel.connect(env);
  voice.play(body, t, t + sustain);

  voice.seal();
}

/** The classic four-pluck cycle: Pa, Sa', Sa', Sa (low). */
const CYCLE = [
  { frequency: PA, offset: 0, level: 0.11, pan: -0.25 },
  { frequency: SA_HIGH, offset: 1.12, level: 0.085, pan: 0.05 },
  { frequency: SA_HIGH, offset: 2.24, level: 0.085, pan: 0.15 },
  { frequency: SA, offset: 3.36, level: 0.12, pan: 0.3 },
] as const;

/** Seconds per full cycle. */
export const TANPURA_CYCLE_SECONDS = 4.5;

/**
 * Play the tanpura cycle forever into `destination`. Strings overlap so the
 * drone never drops out. Returns a cancel function.
 */
export function startTanpura(
  graph: AudioGraph,
  destination: AudioNode,
  { levelScale = 1 }: { levelScale?: number } = {},
): () => void {
  return every(
    graph.ctx,
    () => TANPURA_CYCLE_SECONDS,
    (cycleStart) => {
      for (const string of CYCLE) {
        pluckString(graph, destination, {
          frequency: string.frequency,
          // Human hands are never metronomic.
          time: cycleStart + string.offset + rand(-0.03, 0.03),
          level: string.level * levelScale * rand(0.9, 1.05),
          sustain: 6.5,
          pan: string.pan,
        });
      }
    },
  );
}
