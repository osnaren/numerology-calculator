'use client';

import type { GrahaId } from '@naazhi/core';
import { create } from 'zustand';
import { copyRig, createRig, type SceneRig } from './rig';

export interface DirectorState {
  /** True while a cinematic route owns the full-viewport director stage. */
  active: boolean;
  /** Foreground graha displayed by Act II. */
  graha: GrahaId;
  /** Hex colour tint for Act II's dynamic directional light. */
  lightColor: string;
  /** Reduced motion mode snaps rig channels instead of gliding. */
  reducedMotion: boolean;
  /** Mutable rig pair: external timelines mutate `target`; useFrame damps `current`. */
  readonly rig: {
    readonly current: SceneRig;
    readonly target: SceneRig;
  };
  activate: (initial?: Partial<SceneRig>) => void;
  deactivate: () => void;
  setGraha: (graha: GrahaId, lightColor?: string) => void;
  setReducedMotion: (reduced: boolean) => void;
  setTarget: (partial: Partial<SceneRig>) => void;
  snapRig: (partial: Partial<SceneRig>) => void;
}

export const useDirectorStore = create<DirectorState>((set, get) => ({
  active: false,
  graha: 'suriyan',
  lightColor: '#fff4df',
  reducedMotion: false,
  rig: {
    current: createRig(),
    target: createRig(),
  },
  activate: (initial) => {
    if (initial) {
      const { rig } = get();
      copyRig(rig.current, initial);
      copyRig(rig.target, initial);
    }
    set({ active: true });
  },
  deactivate: () => set({ active: false }),
  setGraha: (graha, lightColor) => set((s) => ({ graha, lightColor: lightColor ?? s.lightColor })),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setTarget: (partial) => {
    copyRig(get().rig.target, partial);
  },
  snapRig: (partial) => {
    const { rig } = get();
    copyRig(rig.current, partial);
    copyRig(rig.target, partial);
  },
}));
