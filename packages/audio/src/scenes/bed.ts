/**
 * Bed: the container for one ambient scene.
 *
 * Everything a scene plays goes into `bed.input`. The bed owns a fader (for
 * crossfades) and its own reverb send, and remembers every timer and
 * sustained sound so `stop()` can tear the whole scene down in one call.
 */
import type { AudioGraph } from '../graph/create-graph';
import { glide, SILENT } from '../synth/envelope';
import type { Sustained } from '../synth/sustained';

export interface Bed {
  readonly graph: AudioGraph;
  /** Connect scene sounds here. */
  readonly input: GainNode;
  /** Register a scheduler cancel function. */
  addTimer(cancel: () => void): void;
  /** Register a sustained sound (null is ignored, for convenience). */
  addSustained(sound: Sustained | null): void;
  /** Fade out over `fadeSeconds`, cancel timers, stop sounds, free nodes. */
  stop(fadeSeconds: number): void;
}

export interface BedOptions {
  fadeIn: number;
  /** Reverb send level for the whole bed. */
  send: number;
}

export function createBed(graph: AudioGraph, { fadeIn, send }: BedOptions): Bed {
  const { ctx } = graph;
  const now = ctx.currentTime;

  const input = ctx.createGain();
  const fader = ctx.createGain();
  fader.gain.setValueAtTime(SILENT, now);
  // Equal-power-ish crossfade: exponential in, matched by the glide out below.
  fader.gain.exponentialRampToValueAtTime(1, now + Math.max(0.05, fadeIn));

  const sendGain = ctx.createGain();
  sendGain.gain.value = send;

  input.connect(fader);
  fader.connect(graph.bus);
  fader.connect(sendGain);
  sendGain.connect(graph.reverbSend);

  const timers: Array<() => void> = [];
  const sounds: Sustained[] = [];
  let stopped = false;

  return {
    graph,
    input,
    addTimer(cancel) {
      if (stopped) cancel();
      else timers.push(cancel);
    },
    addSustained(sound) {
      if (!sound) return;
      if (stopped) sound.stop(ctx.currentTime);
      else sounds.push(sound);
    },
    stop(fadeSeconds) {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      const fade = Math.max(0.05, fadeSeconds);

      for (const cancel of timers.splice(0)) cancel();
      glide(fader.gain, 0, t, fade / 5);
      for (const sound of sounds.splice(0)) sound.stop(t + fade + 0.1);

      // Plucks already ringing are silenced by the fader and end on their own;
      // once the fade is done the bed's own nodes can go.
      setTimeout(
        () => {
          for (const node of [input, fader, sendGain]) {
            try {
              node.disconnect();
            } catch {
              // ignore
            }
          }
        },
        (fade + 0.5) * 1000,
      );
    },
  };
}
