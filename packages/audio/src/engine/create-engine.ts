/**
 * The engine: state, lifecycle and routing. Sound design lives elsewhere
 * (`cues/`, `scenes/`, `synth/`); this module only decides *when* things play.
 *
 * Lifecycle rules:
 * - Nothing is created until `enable()` (which must run inside a user gesture).
 * - `disable()` fades out, stops the scene and suspends the context.
 * - Hidden tabs stop the scene and suspend; visible tabs resume if enabled.
 * - Every async continuation checks a generation token, so rapid toggling
 *   can never leave a stale scene playing.
 */
import {
  CUE_MIN_INTERVAL,
  DEFAULT_SCENE,
  DEFAULT_VOLUME,
  MASTER_FADE_IN,
  MASTER_FADE_OUT,
  SCENE_FADE,
} from '../constants';
import { CUES, renderCue } from '../cues';
import { createGraph, type AudioGraph } from '../graph/create-graph';
import { isAmbientScene, startScene, type Bed } from '../scenes';
import { glide } from '../synth/envelope';
import { clamp } from '../synth/math';
import type { AmbientScene, AudioEngine, PlayOptions, SoundCue } from '../types';
import { createThrottle } from './throttle';
import { isHidden, onVisibilityChange, type VisibilitySource } from './visibility';

/** Creates the AudioContext. Called at most once, inside `enable()`. */
export type AudioContextFactory = () => AudioContext;

export interface EngineEnvironment {
  /** Used to pause ambience in background tabs. Omit on the server/in tests. */
  document?: VisibilitySource;
  /** Called after `dispose()` (lets the singleton forget the instance). */
  onDispose?: () => void;
  /** Initial volume, e.g. restored from storage. */
  volume?: number;
  /** Initial scene. */
  scene?: AmbientScene;
}

const noop = (): void => {};

/**
 * Create an engine. Pass `null` as the factory for an inert engine (server,
 * unsupported browsers): state and subscriptions work, but no sound is made
 * and `enabled` never becomes true.
 */
export function createEngine(
  createContext: AudioContextFactory | null,
  env: EngineEnvironment = {},
): AudioEngine {
  const doc = env.document;
  const listeners = new Set<() => void>();
  const throttle = createThrottle(CUE_MIN_INTERVAL);

  let enabled = false;
  let volume = clamp(env.volume ?? DEFAULT_VOLUME, 0, 1, DEFAULT_VOLUME);
  let scene: AmbientScene = env.scene ?? DEFAULT_SCENE;
  let ctx: AudioContext | null = null;
  let graph: AudioGraph | null = null;
  let bed: Bed | null = null;
  let generation = 0;
  let suspendTimer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const notify = (): void => {
    for (const listener of [...listeners]) listener();
  };

  /** True when sound should actually be coming out of the speakers. */
  const isLive = (): boolean =>
    enabled && !disposed && !isHidden(doc) && ctx !== null && ctx.state === 'running';

  const fadeMaster = (target: number, seconds: number): void => {
    if (!ctx || !graph) return;
    // Five time constants ≈ fully there.
    glide(graph.master.gain, target, ctx.currentTime, seconds / 5);
  };

  const stopBed = (fade: number): void => {
    bed?.stop(fade);
    bed = null;
  };

  const startBed = (fade: number): void => {
    if (!graph) return;
    stopBed(fade);
    bed = startScene(graph, scene, fade);
  };

  const clearSuspend = (): void => {
    if (suspendTimer !== undefined) clearTimeout(suspendTimer);
    suspendTimer = undefined;
  };

  /** Suspend once the fade-out has finished, unless something changed meanwhile. */
  const scheduleSuspend = (delaySeconds: number): void => {
    clearSuspend();
    const token = generation;
    suspendTimer = setTimeout(() => {
      suspendTimer = undefined;
      if (token !== generation || !ctx || ctx.state !== 'running') return;
      ctx.suspend().catch(noop);
    }, delaySeconds * 1000);
  };

  const resume = async (): Promise<void> => {
    if (!ctx || ctx.state === 'running') return;
    try {
      await ctx.resume();
    } catch {
      // Browsers reject resume() outside a gesture; the next enable() retries.
    }
  };

  /** Resume, then fade in and (re)start the scene if still wanted. */
  const wake = async (sceneFade: number): Promise<void> => {
    const token = ++generation;
    clearSuspend();
    await resume();
    if (token !== generation || !isLive()) {
      // Switched off (or hidden) while resume() was pending: don't leave a
      // silent context running.
      if ((!enabled || isHidden(doc)) && ctx?.state === 'running') ctx.suspend().catch(noop);
      return;
    }
    fadeMaster(volume, MASTER_FADE_IN);
    if (!bed) startBed(sceneFade);
  };

  /** Fade out, stop the scene, then suspend. */
  const sleep = (fade: number): void => {
    generation++;
    if (!ctx || !graph) return;
    fadeMaster(0, fade);
    stopBed(fade * 1.5);
    scheduleSuspend(fade * 2 + 0.2);
  };

  const unsubscribeVisibility = onVisibilityChange(doc, () => {
    if (!enabled || disposed || !ctx) return;
    if (isHidden(doc)) sleep(0.3);
    else void wake(SCENE_FADE / 2);
  });

  const engine: AudioEngine = {
    get enabled() {
      return enabled;
    },
    get volume() {
      return volume;
    },
    get scene() {
      return scene;
    },

    async enable() {
      if (disposed || !createContext) return;
      if (!ctx) {
        try {
          // Created synchronously, inside the caller's gesture.
          ctx = createContext();
          graph = createGraph(ctx);
        } catch (error) {
          console.warn('[naazhi/audio] Web Audio unavailable:', error);
          ctx = null;
          graph = null;
          return;
        }
      }
      if (!enabled) {
        enabled = true;
        notify();
      }
      if (isHidden(doc)) return; // The visibility handler will wake us.
      await wake(SCENE_FADE);
    },

    disable() {
      if (!enabled) return;
      enabled = false;
      notify();
      sleep(MASTER_FADE_OUT);
    },

    setVolume(v) {
      const next = clamp(v, 0, 1, volume);
      if (next === volume) return;
      volume = next;
      if (isLive()) fadeMaster(volume, 0.3);
      notify();
    },

    play(cue: SoundCue, opts?: PlayOptions) {
      if (!graph || !ctx || !isLive()) return;
      if (!Object.hasOwn(CUES, cue)) return; // Guard untyped callers.
      if (!throttle.allow(cue, ctx.currentTime)) return;
      try {
        renderCue(graph, cue, opts);
      } catch (error) {
        // Sound must never break the interface.
        console.warn('[naazhi/audio] cue failed:', cue, error);
      }
    },

    setScene(next, fadeSeconds = SCENE_FADE) {
      if (!isAmbientScene(next) || next === scene) return;
      scene = next;
      notify();
      // If not live yet, `wake()` will start the new scene when it is.
      if (isLive()) startBed(Math.max(0.1, fadeSeconds));
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      generation++;
      enabled = false;
      unsubscribeVisibility();
      clearSuspend();
      stopBed(0.05);
      graph?.dispose();
      ctx?.close().catch(noop);
      ctx = null;
      graph = null;
      notify();
      listeners.clear();
      env.onDispose?.();
    },
  };

  return engine;
}
