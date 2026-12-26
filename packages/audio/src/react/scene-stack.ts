/**
 * Nested ambient-scene requests.
 *
 * Several mounted components may each want a scene (layout → cosmos, a
 * calculator → focus, a temple page → temple). The most recently mounted
 * request wins; when it unmounts the previous one takes over, and when none
 * are left the scene from before the first request is restored.
 *
 * Changes are applied in a microtask so React StrictMode's mount → unmount →
 * mount dance collapses into a single crossfade.
 */
import type { AmbientScene, AudioEngine } from '../types';

export type SceneTarget = Pick<AudioEngine, 'scene' | 'setScene'>;

export interface SceneStack {
  /** Request `scene`; returns a release function. */
  push(scene: AmbientScene, fadeSeconds?: number): () => void;
}

interface Entry {
  readonly scene: AmbientScene;
  readonly fade: number | undefined;
}

export function createSceneStack(target: SceneTarget): SceneStack {
  const entries: Entry[] = [];
  /** Scene to restore once the stack empties; null when nothing is pending. */
  let base: AmbientScene | null = null;
  let scheduled = false;
  let lastFade: number | undefined;

  const apply = (): void => {
    scheduled = false;
    const top = entries.at(-1);
    const desired = top?.scene ?? base;
    if (desired !== null) target.setScene(desired, top?.fade ?? lastFade);
    if (!top) base = null;
  };

  const schedule = (fade: number | undefined): void => {
    lastFade = fade;
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(apply);
  };

  return {
    push(scene, fadeSeconds) {
      if (entries.length === 0 && base === null) base = target.scene;
      const entry: Entry = { scene, fade: fadeSeconds };
      entries.push(entry);
      schedule(fadeSeconds);
      let released = false;
      return () => {
        if (released) return;
        released = true;
        const index = entries.indexOf(entry);
        if (index >= 0) entries.splice(index, 1);
        schedule(fadeSeconds);
      };
    },
  };
}
