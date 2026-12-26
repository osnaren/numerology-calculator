/**
 * Generative Ethereal Carnatic Raga soundscapes (Mohanam, Kalyani, Hamsadhwani).
 *
 * Uses pure just-intonation swara ratios relative to `SA` (C#3) so every melodic phrase
 * locks beatlessly onto the Sa–Pa tanpura drone — zero dissonance, zero copyright risk,
 * zero network payload.
 */
import type { AudioGraph } from '../graph/create-graph';
import { strikeBell } from '../synth/bell';
import { decayTail, pluck, swell } from '../synth/envelope';
import { pickOne, rand } from '../synth/math';
import { amp, filter, osc } from '../synth/nodes';
import { startPad } from '../synth/pad';
import { SA_HIGH } from '../synth/pitch';
import { every } from '../synth/scheduler';
import { startTanpura } from '../synth/tanpura';
import { createVoice } from '../synth/voice';
import { createBed, type Bed } from './bed';

interface RagaConfig {
  /** Just-intonation swara frequency ratios relative to SA_HIGH (C#4). */
  readonly ratios: readonly number[];
  /** Warm shimmer pad level. */
  readonly padLevel: number;
  /** Reverb send amount. */
  readonly send: number;
  /** Primary voice timbre: breathy flute swell vs. delicate veena pluck. */
  readonly voiceStyle: 'flute' | 'veena' | 'shimmer';
  /** Interval range (seconds) between gentle melodic phrases. */
  readonly interval: readonly [number, number];
}

const MOHANAM: RagaConfig = {
  // Sa, Ri2, Ga3, Pa, Dha2, Sa'
  ratios: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, (9 / 8) * 2],
  padLevel: 0.04,
  send: 0.52,
  voiceStyle: 'flute',
  interval: [4.2, 8.5],
};

const KALYANI: RagaConfig = {
  // Sa, Ri2, Ga3, Ma2 (prati-madhyama 45/32), Pa, Dha2, Ni3, Sa'
  ratios: [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 5 / 3, 15 / 8, 2],
  padLevel: 0.055,
  send: 0.58,
  voiceStyle: 'shimmer',
  interval: [4.8, 9.5],
};

const HAMSADHWANI: RagaConfig = {
  // Sa, Ri2, Ga3, Pa, Ni3, Sa'
  ratios: [1, 9 / 8, 5 / 4, 3 / 2, 15 / 8, 2, (5 / 4) * 2],
  padLevel: 0.036,
  send: 0.48,
  voiceStyle: 'veena',
  interval: [3.6, 7.2],
};

/** Renders one soft breathy Carnatic bansuri/flute swara into `voice`. */
function playFluteSwara(
  graph: AudioGraph,
  destination: AudioNode,
  hz: number,
  time: number,
  pan: number,
): void {
  const voice = createVoice(graph, graph.ambientVoices, { destination, pan });
  if (!voice) return;

  const tone = filter(voice, 'lowpass', Math.min(3400, hz * 3.8), 0.7);
  const env = amp(voice);
  tone.connect(env);
  env.connect(voice.input);

  const end = swell(env.gain, time, {
    rise: rand(0.55, 1.05),
    hold: rand(0.6, 1.3),
    fall: rand(1.4, 2.4),
    peak: rand(0.038, 0.055),
  });

  // Gentle sine fundamental + airy triangle harmonic with subtle gamaka vibrato feel
  const fundamental = osc(voice, 'sine', hz);
  const overtone = osc(voice, 'triangle', hz * 2);
  const overGain = amp(voice);
  overGain.gain.setValueAtTime(0.18, time);

  fundamental.connect(tone);
  overtone.connect(overGain);
  overGain.connect(tone);

  voice.play(fundamental, time, end + 0.05);
  voice.play(overtone, time, end + 0.05);
  voice.seal();
}

/** Renders a delicate plucked Carnatic veena swara with warm wood resonance. */
function playVeenaSwara(
  graph: AudioGraph,
  destination: AudioNode,
  hz: number,
  time: number,
  pan: number,
): void {
  const voice = createVoice(graph, graph.ambientVoices, { destination, pan });
  if (!voice) return;

  const tone = filter(voice, 'lowpass', Math.min(4200, hz * 5.2), 1.1);
  const env = amp(voice);
  tone.connect(env);
  env.connect(voice.input);

  const decay = rand(1.1, 1.9);
  pluck(env.gain, time, {
    attack: 0.008,
    peak: rand(0.042, 0.062),
    decay,
  });

  const s1 = osc(voice, 'triangle', hz);
  const s2 = osc(voice, 'sine', hz * 2);
  const s2Gain = amp(voice);
  s2Gain.gain.setValueAtTime(0.32, time);

  s1.connect(tone);
  s2.connect(s2Gain);
  s2Gain.connect(tone);

  const stop = time + decayTail(decay);
  voice.play(s1, time, stop);
  voice.play(s2, time, stop);
  voice.seal();
}

function startRagaBed(graph: AudioGraph, fadeIn: number, config: RagaConfig): Bed {
  const bed = createBed(graph, { fadeIn, send: config.send });

  bed.addTimer(startTanpura(graph, bed.input, { levelScale: 0.85 }));
  bed.addSustained(startPad(graph, bed.input, { level: config.padLevel, brightness: 2200 }));

  let lastIdx = 0;

  bed.addTimer(
    every(
      graph.ctx,
      () => rand(config.interval[0], config.interval[1]),
      (time) => {
        // Step-wise melodic walk (1–2 swaras away) sounds organically musical like an alapana!
        const step = pickOne([-2, -1, 1, 1, 2]);
        const nextIdx = Math.max(0, Math.min(config.ratios.length - 1, lastIdx + step));
        lastIdx = nextIdx;
        const ratio = config.ratios[nextIdx]!;
        const hz = SA_HIGH * ratio;
        const pan = rand(-0.55, 0.55);

        if (config.voiceStyle === 'flute') {
          playFluteSwara(graph, bed.input, hz, time, pan);
          // Occasional echoing answering swara a beat later
          if (Math.random() < 0.42) {
            const replyIdx = Math.max(
              0,
              Math.min(config.ratios.length - 1, nextIdx + pickOne([-1, 1])),
            );
            playVeenaSwara(
              graph,
              bed.input,
              SA_HIGH * config.ratios[replyIdx]!,
              time + rand(1.1, 1.8),
              -pan * 0.7,
            );
          }
        } else if (config.voiceStyle === 'veena') {
          playVeenaSwara(graph, bed.input, hz, time, pan);
          if (Math.random() < 0.5) {
            const replyIdx = Math.max(
              0,
              Math.min(config.ratios.length - 1, nextIdx + pickOne([-1, 1])),
            );
            playVeenaSwara(
              graph,
              bed.input,
              SA_HIGH * config.ratios[replyIdx]!,
              time + rand(0.55, 0.95),
              -pan * 0.6,
            );
          }
        } else {
          // Kalyani shimmer: soft flute swell + occasional upper octave crystal chime
          playFluteSwara(graph, bed.input, hz, time, pan);
          if (Math.random() < 0.45) {
            const voice = createVoice(graph, graph.ambientVoices, {
              destination: bed.input,
              pan: -pan,
            });
            if (voice) {
              strikeBell(voice, {
                frequency: hz * 2,
                time: time + rand(0.8, 1.5),
                decay: rand(1.6, 2.6),
                level: rand(0.018, 0.028),
                brightness: 0.72,
              });
              voice.seal();
            }
          }
        }
      },
      graph.ctx.currentTime + rand(1.2, 2.4),
    ),
  );

  return bed;
}

export function startMohanam(graph: AudioGraph, fadeIn: number): Bed {
  return startRagaBed(graph, fadeIn, MOHANAM);
}

export function startKalyani(graph: AudioGraph, fadeIn: number): Bed {
  return startRagaBed(graph, fadeIn, KALYANI);
}

export function startHamsadhwani(graph: AudioGraph, fadeIn: number): Bed {
  return startRagaBed(graph, fadeIn, HAMSADHWANI);
}
