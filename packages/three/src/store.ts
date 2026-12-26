import { create } from 'zustand';

interface StageState {
  /** True once the shared canvas has drawn its first frame. */
  ready: boolean;
  setReady: (ready: boolean) => void;
}

/** Shared state between the single WebGL canvas and the DOM views that draw into it. */
export const useStage = create<StageState>((set) => ({
  ready: false,
  setReady: (ready) => set({ ready }),
}));
