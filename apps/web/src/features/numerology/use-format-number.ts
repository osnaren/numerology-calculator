'use client';

import { formatNumber } from '@naazhi/i18n';
import { useCallback } from 'react';
import { useSettings } from '@/lib/settings/store';

/** Formats digits in the reader's chosen numerals (1 2 3 or ௧ ௨ ௩). */
export function useFormatNumber() {
  const script = useSettings((s) => s.numerals);
  return useCallback((n: number) => formatNumber(n, script), [script]);
}
