'use client';

import type { NumeralScript } from '@naazhi/i18n';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MotionPreference = 'system' | 'full' | 'reduced';

interface SettingsState {
  sound: boolean;
  volume: number;
  haptics: boolean;
  motion: MotionPreference;
  numerals: NumeralScript;
  setSound: (sound: boolean) => void;
  setVolume: (volume: number) => void;
  setHaptics: (haptics: boolean) => void;
  setMotion: (motion: MotionPreference) => void;
  setNumerals: (numerals: NumeralScript) => void;
}

/** Personal preferences, kept in localStorage on this device only. Theme lives in next-themes. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      sound: false,
      volume: 0.7,
      haptics: true,
      motion: 'system',
      numerals: 'latin',
      setSound: (sound) => set({ sound }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setHaptics: (haptics) => set({ haptics }),
      setMotion: (motion) => set({ motion }),
      setNumerals: (numerals) => set({ numerals }),
    }),
    { name: 'naazhi.settings', version: 1 },
  ),
);
