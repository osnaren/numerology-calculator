import { useMemo, useSyncExternalStore } from 'react';
import { DEFAULT_VOLUME } from '../constants';
import { getAudioEngine } from '../engine/get-audio-engine';
import type { AmbientScene, PlayOptions, SoundCue } from '../types';

export interface UseAudio {
  enabled: boolean;
  volume: number;
  /** Call from a user gesture. */
  enable(): Promise<void>;
  disable(): void;
  /** Enable if off, disable if on. Call from a user gesture. */
  toggle(): Promise<void>;
  setVolume(v: number): void;
  play(cue: SoundCue, opts?: PlayOptions): void;
  setScene(scene: AmbientScene, fadeSeconds?: number): void;
}

/** Reactive access to the shared audio engine. All functions are stable. */
export function useAudio(): UseAudio {
  const engine = getAudioEngine();
  // Server snapshots match the inert server engine, so hydration never mismatches.
  const enabled = useSyncExternalStore(
    engine.subscribe,
    () => engine.enabled,
    () => false,
  );
  const volume = useSyncExternalStore(
    engine.subscribe,
    () => engine.volume,
    () => DEFAULT_VOLUME,
  );

  const actions = useMemo(
    () => ({
      enable: engine.enable,
      disable: engine.disable,
      toggle: async () => {
        if (engine.enabled) engine.disable();
        else await engine.enable();
      },
      setVolume: engine.setVolume,
      play: engine.play,
      setScene: engine.setScene,
    }),
    [engine],
  );

  return useMemo(() => ({ enabled, volume, ...actions }), [enabled, volume, actions]);
}
