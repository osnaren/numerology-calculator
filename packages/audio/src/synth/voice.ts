/**
 * Voices: the unit of polyphony and of cleanup.
 *
 * A voice owns every node a single sound creates. Sources register with
 * `play()`; when the last one fires `onended`, every owned node is
 * disconnected and the pool slot is released. Nothing lingers in the graph.
 */
import type { AudioGraph } from '../graph/create-graph';
import { clamp } from './math';

/** A counter with a ceiling. Cues share one pool, ambient beds another. */
export interface VoicePool {
  active: number;
  readonly limit: number;
}

export function createVoicePool(limit: number): VoicePool {
  return { active: 0, limit };
}

export interface VoiceOptions {
  /** Output level of the voice. */
  gain?: number;
  /** Stereo position -1..1. */
  pan?: number;
  /** Reverb send 0..1 (ignored when `destination` is given). */
  send?: number;
  /**
   * Route the voice here instead of the master bus. Ambient beds use this so
   * their own fader (and send) applies to every pluck inside them.
   */
  destination?: AudioNode;
}

export interface Voice {
  readonly ctx: BaseAudioContext;
  /** Connect the end of your sound chain here. */
  readonly input: GainNode;
  /** Register a node so it is disconnected when the voice ends. Returns it. */
  own<T extends AudioNode>(node: T): T;
  /**
   * Start a source and keep the voice alive until it ends. Omit `stop` for
   * sustained sounds and end them later with `stopAll`. `offset` (buffer
   * sources only) starts playback part-way into the buffer.
   */
  play(source: AudioScheduledSourceNode, start: number, stop?: number, offset?: number): void;
  /** Stop every source still running at `time` (for sustained beds). */
  stopAll(time: number): void;
  /** Call once all sources are scheduled; frees the voice if none were. */
  seal(): void;
}

/**
 * Allocate a voice, or return `null` when the pool is full (the sound is
 * simply dropped: a missed click is better than a pile-up).
 */
export function createVoice(
  graph: AudioGraph,
  pool: VoicePool,
  { gain = 1, pan = 0, send = 0, destination }: VoiceOptions = {},
): Voice | null {
  if (pool.active >= pool.limit) return null;
  pool.active += 1;

  const { ctx } = graph;
  const owned: AudioNode[] = [];
  const held: AudioScheduledSourceNode[] = [];
  let pending = 0;
  let sealed = false;
  let finished = false;

  const input = ctx.createGain();
  input.gain.value = clamp(gain, 0, 4, 1);
  owned.push(input);

  const panner = ctx.createStereoPanner();
  panner.pan.value = clamp(pan, -1, 1, 0);
  owned.push(panner);
  input.connect(panner);

  if (destination) {
    panner.connect(destination);
  } else {
    panner.connect(graph.bus);
    if (send > 0) {
      const sendGain = ctx.createGain();
      sendGain.gain.value = clamp(send, 0, 1, 0);
      owned.push(sendGain);
      panner.connect(sendGain);
      sendGain.connect(graph.reverbSend);
    }
  }

  const finish = (): void => {
    if (finished) return;
    finished = true;
    for (const node of owned) {
      try {
        node.disconnect();
      } catch {
        // Already disconnected: nothing to do.
      }
    }
    owned.length = 0;
    pool.active = Math.max(0, pool.active - 1);
  };

  return {
    ctx,
    input,
    own(node) {
      owned.push(node);
      return node;
    },
    play(source, start, stop, offset) {
      owned.push(source);
      pending += 1;
      source.onended = () => {
        pending -= 1;
        if (pending <= 0 && sealed) finish();
      };
      if (offset !== undefined && 'buffer' in source) {
        (source as AudioBufferSourceNode).start(start, offset);
      } else {
        source.start(start);
      }
      if (stop === undefined) {
        held.push(source);
      } else {
        source.stop(Math.max(start + 0.01, stop));
      }
    },
    stopAll(time) {
      for (const source of held.splice(0)) {
        try {
          source.stop(time);
        } catch {
          // Already stopped.
        }
      }
    },
    seal() {
      sealed = true;
      if (pending <= 0) finish();
    },
  };
}
