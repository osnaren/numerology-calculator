/**
 * Bell: additive synthesis with inharmonic partials.
 *
 * Real bells are not harmonic. Their character comes from a hum note below
 * the strike, a minor-third "tierce", and upper partials that die quickly
 * while the low ones ring on. Pairs of slightly detuned partials beat against
 * each other, giving the slow "waah-waah" shimmer of a temple bell.
 */
import { pluck, decayTail } from './envelope';
import { amp, filter, noise, osc, playNoise } from './nodes';
import type { Voice } from './voice';

interface Partial {
  /** Frequency ratio to the strike note. */
  ratio: number;
  /** Relative amplitude. */
  level: number;
  /** Multiplier on the bell's decay time (upper partials die faster). */
  decay: number;
  /** Hz offset of a twin partial that beats against this one (0 = none). */
  beat: number;
}

const PARTIALS: readonly Partial[] = [
  { ratio: 0.5, level: 0.35, decay: 1.0, beat: 0 }, // hum
  { ratio: 1.0, level: 0.6, decay: 0.8, beat: 0.9 }, // prime / strike
  { ratio: 1.19, level: 0.38, decay: 0.6, beat: 1.4 }, // tierce (minor third)
  { ratio: 1.5, level: 0.2, decay: 0.5, beat: 0 }, // quint
  { ratio: 2.0, level: 0.45, decay: 0.42, beat: 1.8 }, // nominal
  { ratio: 2.74, level: 0.22, decay: 0.3, beat: 0 },
  { ratio: 3.76, level: 0.14, decay: 0.22, beat: 2.3 },
  { ratio: 5.43, level: 0.07, decay: 0.14, beat: 0 },
  { ratio: 6.8, level: 0.04, decay: 0.1, beat: 0 },
];

/** Partials above this are skipped: inaudible shimmer that only costs CPU. */
const MAX_PARTIAL_HZ = 12_000;

export interface BellStrike {
  /** Strike-note frequency in Hz. */
  frequency: number;
  /** Audio-context time of the strike. */
  time: number;
  /** Decay time constant of the lowest partials, in seconds. */
  decay: number;
  /** Overall level. */
  level: number;
  /** 0 = distant, muffled; 1 = close, bright. */
  brightness: number;
}

/** Strike a bell into `voice`. The voice ends when the last partial fades. */
export function strikeBell(
  voice: Voice,
  { frequency, time, decay, level, brightness }: BellStrike,
): void {
  const tone = filter(voice, 'lowpass', 900 + brightness * 7500, 0.5);
  tone.connect(voice.input);

  for (const partial of PARTIALS) {
    const hz = frequency * partial.ratio;
    if (hz > MAX_PARTIAL_HZ) continue;
    // Brightness thins out the upper partials rather than just filtering them.
    const weight = partial.ratio > 2 ? 0.35 + 0.65 * brightness : 1;
    const tau = decay * partial.decay;
    const stop = time + decayTail(tau);

    const twins = partial.beat > 0 ? [hz, hz + partial.beat] : [hz];
    for (const twinHz of twins) {
      const env = amp(voice);
      env.connect(tone);
      pluck(env.gain, time, {
        attack: 0.002 + (1 - brightness) * 0.01,
        peak: (partial.level * weight * level) / twins.length,
        decay: tau,
      });
      const source = osc(voice, 'sine', twinHz);
      source.connect(env);
      voice.play(source, time, stop);
    }
  }
}

/** Strike transient: a short, band-limited noise "tink" for close bells. */
export function strikeTransient(
  voice: Voice,
  buffer: AudioBuffer,
  { frequency, time, level }: { frequency: number; time: number; level: number },
): void {
  const band = filter(voice, 'bandpass', Math.min(9000, frequency * 4), 1.4);
  const env = amp(voice);
  band.connect(env);
  env.connect(voice.input);
  pluck(env.gain, time, { attack: 0.001, peak: level, decay: 0.012 });
  const source = noise(voice, buffer);
  source.connect(band);
  playNoise(voice, source, time, time + 0.15);
}
