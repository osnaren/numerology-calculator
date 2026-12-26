/**
 * The master signal graph, built once per AudioContext:
 *
 *   voices ─┬─▶ bus ──────────────────────┐
 *           └─▶ reverbSend ─▶ [hall IR] ──┴─▶ master (volume) ─▶ trim
 *                               ─▶ compressor ─▶ limiter ─▶ speakers
 *
 * `master` carries the user volume and the enable/disable fade; everything
 * else is fixed. The compressor glues layers together gently and the limiter
 * is a safety net that should almost never engage.
 */
import { MASTER_TRIM, MAX_AMBIENT_VOICES, MAX_CUE_VOICES } from '../constants';
import { createVoicePool, type VoicePool } from '../synth/voice';
import { createPinkNoise, createWhiteNoise } from './noise';
import { createReverb } from './reverb';

export interface AudioGraph {
  readonly ctx: AudioContext;
  /** Dry input for every voice and bed. */
  readonly bus: GainNode;
  /** Reverb send input. */
  readonly reverbSend: GainNode;
  /** Volume × enable fade. Starts silent. */
  readonly master: GainNode;
  /** Shared noise buffers. */
  readonly whiteNoise: AudioBuffer;
  readonly pinkNoise: AudioBuffer;
  /** Polyphony accounting. */
  readonly cueVoices: VoicePool;
  readonly ambientVoices: VoicePool;
  /** Disconnect the fixed graph (the context itself is closed by the engine). */
  dispose(): void;
}

export function createGraph(ctx: AudioContext): AudioGraph {
  const bus = ctx.createGain();
  const master = ctx.createGain();
  master.gain.value = 0;

  const trim = ctx.createGain();
  trim.gain.value = MASTER_TRIM;

  // Gentle glue: low ratio, soft knee, slow release.
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 14;
  compressor.ratio.value = 2.5;
  compressor.attack.value = 0.012;
  compressor.release.value = 0.45;

  // Brick-wall-ish safety limiter.
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -3;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.12;

  const reverb = createReverb(ctx);

  bus.connect(master);
  reverb.output.connect(master);
  master.connect(trim);
  trim.connect(compressor);
  compressor.connect(limiter);
  limiter.connect(ctx.destination);

  const fixed: AudioNode[] = [bus, master, trim, compressor, limiter, ...reverb.nodes];

  return {
    ctx,
    bus,
    reverbSend: reverb.input,
    master,
    whiteNoise: createWhiteNoise(ctx),
    pinkNoise: createPinkNoise(ctx),
    cueVoices: createVoicePool(MAX_CUE_VOICES),
    ambientVoices: createVoicePool(MAX_AMBIENT_VOICES),
    dispose() {
      for (const node of fixed) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    },
  };
}
