'use client';

import { SmoothScroll } from '@naazhi/motion';
import { DEFAULT_THEME, THEME_IDS } from '@naazhi/ui';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { SettingsSync } from './settings-sync';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      themes={THEME_IDS}
      defaultTheme={DEFAULT_THEME}
      enableSystem={false}
    >
      <SettingsSync />
      <SmoothScroll />
      {children}
    </ThemeProvider>
  );
}
