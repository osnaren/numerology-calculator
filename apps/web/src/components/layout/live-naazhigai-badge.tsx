'use client';

import { computeNaazhigai, type NaazhigaiReading } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';

/** Compact live Tamil Naazhigai time badge in the header. */
export function LiveNaazhigaiBadge() {
  const locale = useLocale();
  const t = useTranslations('naazhigai');
  const [reading, setReading] = useState<NaazhigaiReading | null>(null);

  useEffect(() => {
    const tick = () => setReading(computeNaazhigai(new Date()));
    tick();
    const id = window.setInterval(tick, 12_000);
    return () => window.clearInterval(id);
  }, []);

  if (!reading) return null;

  const nStr = locale === 'ta' ? toTamilNumerals(reading.naazhigai) : String(reading.naazhigai);
  const vStr = locale === 'ta' ? toTamilNumerals(reading.vinaadi) : String(reading.vinaadi);

  return (
    <Link
      href="/today"
      title={`${t('live')} · ${t(`sirupozhudhu.${reading.sirupozhudhu}`)}`}
      className="chola-bevel-sm hidden items-center gap-2 border border-line bg-surface/80 px-2.5 py-1 text-[0.72rem] text-ink-soft transition-colors hover:border-gold hover:text-gold-bright xl:inline-flex"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-kungumam" />
      <span className="font-mono text-gold-bright lang-ta:font-sans">
        {t('short', { n: nStr, v: vStr })}
      </span>
    </Link>
  );
}
