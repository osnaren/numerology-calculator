import { useEffect } from 'react';
import { getAudioEngine } from '../engine/get-audio-engine';
import type { AmbientScene, AudioEngine } from '../types';
import { createSceneStack, type SceneStack } from './scene-stack';

const stacks = new WeakMap<AudioEngine, SceneStack>();

function stackFor(engine: AudioEngine): SceneStack {
  let stack = stacks.get(engine);
  if (!stack) {
    stack = createSceneStack(engine);
    stacks.set(engine, stack);
  }
  return stack;
}

/**
 * Play `scene` while the calling component is mounted, restoring whatever was
 * playing before on unmount. Nested calls stack: the innermost wins.
 * Works whether or not sound is enabled (the choice is remembered).
 */
export function useAmbientScene(scene: AmbientScene, fadeSeconds?: number): void {
  useEffect(() => stackFor(getAudioEngine()).push(scene, fadeSeconds), [scene, fadeSeconds]);
}
