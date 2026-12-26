'use client';

import type { RootNumber } from '@naazhi/core';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface HistoryEntry {
  name: string;
  system: string;
  root: RootNumber;
  total: number;
  at: number;
}

interface HistoryState {
  entries: HistoryEntry[];
  add: (entry: Omit<HistoryEntry, 'at'>) => void;
  clear: () => void;
}

const LIMIT = 10;

/** Recent names, newest first, saved on this device only. */
export const useNameHistory = create<HistoryState>()(
  persist(
    (set) => ({
      entries: [],
      add: (entry) =>
        set((s) => ({
          entries: [
            { ...entry, at: Date.now() },
            ...s.entries.filter(
              (e) =>
                !(e.name.toLowerCase() === entry.name.toLowerCase() && e.system === entry.system),
            ),
          ].slice(0, LIMIT),
        })),
      clear: () => set({ entries: [] }),
    }),
    { name: 'naazhi.numerology.history', version: 1 },
  ),
);
