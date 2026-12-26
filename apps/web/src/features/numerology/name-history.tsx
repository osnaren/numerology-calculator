'use client';

import { useTranslations } from 'next-intl';
import { useNameHistory, type HistoryEntry } from './use-history';
import { useFormatNumber } from './use-format-number';

export function NameHistory({ onPick }: { onPick: (entry: HistoryEntry) => void }) {
  const t = useTranslations('numerology');
  const entries = useNameHistory((s) => s.entries);
  const clear = useNameHistory((s) => s.clear);
  const fmt = useFormatNumber();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
          {t('history')}
        </h3>
        {entries.length > 0 && (
          <button type="button" onClick={clear} className="text-xs text-muted hover:text-kungumam">
            {t('clearHistory')}
          </button>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-muted">{t('historyEmpty')}</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {entries.map((e) => (
            <li key={`${e.name}-${e.system}`}>
              <button
                type="button"
                onClick={() => onPick(e)}
                className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-ink-soft transition-colors hover:text-ink"
              >
                <span className="truncate font-display text-xl">{e.name}</span>
                <span className="flex items-center gap-2 font-display text-2xl text-gold-bright tabular-nums">
                  <span className="text-xs text-muted">{fmt(e.total)} →</span>
                  {fmt(e.root)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
