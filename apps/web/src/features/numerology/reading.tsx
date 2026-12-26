'use client';

import { toTamilNumerals } from '@naazhi/i18n';
import type { DateReading, NameReading } from '@naazhi/numerology';
import { buttonClasses, cn, SikkuKolam } from '@naazhi/ui';
import { ArrowRight, Check, Download, Share2 } from 'lucide-react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { triggerBlobDownload } from '@/lib/export/daily-sheet-image';
import { renderNumerologyCardBlob } from '@/lib/export/numerology-card-image';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

const label =
  'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';

/** The reading for a name, laid out like a page from a journal with an heirloom Panai Olai card. */
export function Reading({
  reading,
  displayName,
  birth,
  destiny,
  shareUrl,
  numbers,
  grahas,
}: {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  shareUrl: string;
  numbers: NumberCard[];
  grahas: GrahaCard[];
}) {
  const locale = useLocale();
  const t = useTranslations('numerology');
  const n = useTranslations('numbers');
  const fmt = useFormatNumber();
  const feedback = useFeedback();
  const [copied, setCopied] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'png' | 'jpg' | 'shared'>('idle');
  const [busy, setBusy] = useState(false);

  if (reading.root === null || reading.graha === null) return null;
  const meaning = numbers[reading.root - 1]!;
  const graha = grahas.find((g) => g.id === reading.graha)!;
  const grahaOf = (id: string | null) => grahas.find((g) => g.id === id);

  const exportInput = {
    name: displayName,
    root: reading.root,
    total: reading.total,
    compound: reading.compound,
    systemLabel: reading.systemId,
    grahaId: graha.id,
    grahaName: graha.name,
    grahaAlt: graha.alt,
    grahaColor: graha.color,
    title: meaning.title,
    keywords: meaning.keywords,
    letters: reading.letters,
  };

  const slugName = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'olai';

  const downloadOlaiImage = async (format: 'png' | 'jpg') => {
    if (busy) return;
    setBusy(true);
    feedback.play('kolamDraw');
    try {
      const blob = await renderNumerologyCardBlob(exportInput, format);
      triggerBlobDownload(blob, `naazhi-${slugName}-olai.${format}`);
      setSaveState(format);
      setTimeout(() => setSaveState('idle'), 2400);
    } finally {
      setBusy(false);
    }
  };

  const shareCardImage = async () => {
    if (busy) return;
    setBusy(true);
    feedback.play('tap');
    try {
      const text = t('shareText', { name: displayName, n: reading.root!, graha: graha.name });
      const blob = await renderNumerologyCardBlob(exportInput, 'png');
      const file = new File([blob], `naazhi-${slugName}-olai.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: displayName, text, files: [file] });
      } else if (navigator.share) {
        await navigator.share({ title: displayName, text, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      }
      setSaveState('shared');
      setTimeout(() => setSaveState('idle'), 2400);
    } catch {
      // User dismissed share sheet
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    feedback.play('tap');
    const text = t('shareText', { name: displayName, n: reading.root!, graha: graha.name });
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, text, url: shareUrl });
        return;
      } catch {
        // Share sheet dismissed; fall back to copying.
      }
    }
    await navigator.clipboard.writeText(`${text} ${shareUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const stats = [
    reading.compound !== null && { k: t('compound'), v: reading.compound, hint: t('compoundHint') },
    reading.master !== null && { k: t('master'), v: reading.master },
    birth?.root && {
      k: t('birthNumber'),
      v: birth.root,
      hint: t('birthHint'),
      g: grahaOf(birth.graha),
    },
    destiny?.root && {
      k: t('destinyNumber'),
      v: destiny.root,
      hint: t('destinyHint'),
      g: grahaOf(destiny.graha),
    },
  ].filter(Boolean) as { k: string; v: number; hint?: string; g?: GrahaCard }[];

  return (
    <article className="space-y-16" style={{ ['--graha' as string]: graha.color }}>
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <p className="font-display text-[clamp(8rem,22vw,17rem)] leading-[0.75] text-gold-bright tabular-nums lg:col-span-4">
          {fmt(reading.root)}
        </p>
        <div className="space-y-5 lg:col-span-8">
          <p className={label}>
            {t('nameNumber')} · {displayName}
          </p>
          <h2 className="font-display text-[clamp(2.6rem,5.5vw,5rem)] leading-[0.95] text-ink lang-ta:text-[clamp(2rem,4vw,3.4rem)] lang-ta:leading-[1.2]">
            {meaning.title}
          </h2>
          <p className="text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]">
            {t('ruledBy')}{' '}
            <Link
              href={`/grahas/${graha.id}`}
              className="text-ink underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
            >
              {graha.name}
            </Link>{' '}
            <span className="text-muted">· {graha.alt}</span>. {meaning.summary}
          </p>
        </div>
      </header>

      <div className="grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        {[
          { k: n('keywords'), items: meaning.keywords },
          { k: n('strengths'), items: meaning.strengths },
          { k: n('challenges'), items: meaning.challenges },
        ].map((col) => (
          <div key={col.k} className="space-y-4">
            <p className={label}>{col.k}</p>
            <ul className="space-y-2">
              {col.items.map((x) => (
                <li key={x} className="font-display text-2xl leading-snug text-ink lang-ta:text-lg">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <p className={cn(label, 'lg:col-span-4')}>{n('reading')}</p>
        <div className="space-y-5 lg:col-span-8">
          {meaning.reading.map((p, i) => (
            <p key={i} className="text-[1.1rem] leading-[1.75] text-pretty text-ink-soft">
              {p}
            </p>
          ))}
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.k}
              className="space-y-2 border-b border-line py-6 sm:pr-6 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className={label}>{s.k}</dt>
              <dd className="flex items-baseline gap-3">
                <span className="font-display text-5xl text-ink tabular-nums">{fmt(s.v)}</span>
                {s.g && <span className="text-ink-soft">{s.g.name}</span>}
              </dd>
              {s.hint && <p className="text-sm leading-relaxed text-muted">{s.hint}</p>}
            </div>
          ))}
        </dl>
      )}

      {/* Heirloom Panai Olai Personal Numerology Portrait Card + PNG/JPG Export */}
      <section className="space-y-4">
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#c4933f] bg-gradient-to-b from-[#fffef8] via-[#faf3e2] to-[#f2e6cb] text-[#1a140f] shadow-[0_28px_72px_rgb(0_0_0_/_0.48)]">
          {/* Top & Bottom Dark Ebony Sattam Binding Slats */}
          <div aria-hidden className="h-4 w-full bg-[#181411]" />

          <div className="relative px-5 py-7 sm:px-9 sm:py-9">
            {/* Inner Engraved Brass Double-Frame & Traditional Cord Eyelets */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-3 rounded-xl border border-[#c4933f]/45"
            />
            <span
              aria-hidden
              className="absolute top-7 left-7 hidden size-3.5 rounded-full border border-[#c4933f] bg-[#181411] sm:block"
            />
            <span
              aria-hidden
              className="absolute top-7 right-7 hidden size-3.5 rounded-full border border-[#c4933f] bg-[#181411] sm:block"
            />

            {/* Header Epigraph + Name */}
            <div className="relative text-center">
              <p className="font-mono text-[0.66rem] font-bold tracking-[0.22em] text-[#9a6918] uppercase">
                NAAZHI · நாழி · {t('personalKolam')}
              </p>
              <h3 className="mt-2 font-display text-4xl font-semibold text-[#18120c] sm:text-5xl">
                {displayName}
              </h3>
              <p className="mt-1 font-display text-lg text-[#6b5336] italic sm:text-xl">
                {meaning.title}
              </p>
            </div>

            {/* Obsidian Sanctum Hero Chamber: Giant Root Numeral + Baked 3D Graha Portrait */}
            <div className="relative mt-6 grid items-center gap-6 overflow-hidden rounded-2xl border border-[#edc46e]/40 bg-[#15110e] p-6 text-[#f6eee0] sm:grid-cols-12 sm:p-7">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 80% 50%, ${graha.color}38, transparent 58%)`,
                }}
              />
              <div className="relative space-y-2 sm:col-span-7">
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-7xl leading-none font-bold text-[#edc46e] tabular-nums sm:text-8xl">
                    {fmt(reading.root)}
                  </span>
                  <span className="font-tamil-serif text-4xl font-semibold text-[#c99642] sm:text-5xl">
                    {toTamilNumerals(reading.root)}
                  </span>
                </div>
                <p className="text-base font-semibold text-[#fff7e5]">
                  {t('ruledBy')} {graha.name}{' '}
                  <span className="font-normal text-[#c8b594]">· {graha.alt}</span>
                </p>
                <p className="font-mono text-[0.7rem] tracking-[0.18em] text-[#bda884] uppercase">
                  {reading.compound !== null
                    ? `${t('compound')} ${fmt(reading.compound)} → ${fmt(reading.root)}`
                    : `${t('total')} ${fmt(reading.total)}`}
                </p>
              </div>

              <div className="relative flex justify-center sm:col-span-5 sm:justify-end">
                <div className="relative size-36 overflow-hidden rounded-full bg-[#0c0a09] shadow-[0_14px_40px_rgba(0,0,0,0.6)] outline outline-1 -outline-offset-1 outline-white/15 sm:size-44">
                  <Image
                    src={`/portraits/${graha.id}.webp`}
                    alt={`${graha.name} (${graha.alt})`}
                    fill
                    sizes="176px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Crisp Letter-Value Breakdown Tiles */}
            <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
              {reading.letters
                .filter((l) => l.value !== null)
                .map((l, idx) => (
                  <div
                    key={`${l.char}-${idx}`}
                    className="flex min-w-[2.6rem] flex-col items-center rounded-lg border border-[#c4933f]/40 bg-[#fffef9] px-2.5 py-1.5 shadow-xs"
                  >
                    <span className="font-display text-base font-bold text-[#18120c]">
                      {l.char}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#b92b27]">{l.value}</span>
                  </div>
                ))}
            </div>

            {/* Bottom Chamber: Personal Algorithmic Sikku Kolam + Key Qualities */}
            <div className="relative mt-6 grid items-center gap-6 border-t border-[#d8c49b] pt-6 sm:grid-cols-12">
              <div className="flex justify-center sm:col-span-5">
                <div className="rounded-xl border border-[#d6be91] bg-[#fffef9] p-4 shadow-xs">
                  <SikkuKolam
                    name={displayName}
                    rootNumber={reading.root}
                    kaaviAccent
                    strokeWidth={1.65}
                    className="size-36 text-[#bc3423] sm:size-40"
                  />
                </div>
              </div>

              <div className="space-y-3 sm:col-span-7">
                <p className="font-mono text-[0.65rem] font-bold tracking-[0.18em] text-[#9a6918] uppercase">
                  {n('keywords')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {meaning.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-[#d3be94] bg-[#fffef9] px-3 py-1 text-xs font-semibold text-[#33271b]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-[#5c4e3c]">{meaning.summary}</p>
              </div>
            </div>
          </div>

          <div aria-hidden className="h-4 w-full bg-[#181411]" />
        </div>

        {/* High-Res PNG / JPG Save + Share Action Bar (Zero SVG!) */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => downloadOlaiImage('png')}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            {saveState === 'png' ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Download className="size-3.5" aria-hidden />
            )}
            <span aria-live="polite">
              {saveState === 'png' ? t('cardSaved') : locale === 'ta' ? 'PNG சேமி' : 'Save PNG'}
            </span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => downloadOlaiImage('jpg')}
            className={buttonClasses({ variant: 'outline', size: 'sm' })}
          >
            {saveState === 'jpg' ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Download className="size-3.5" aria-hidden />
            )}
            <span aria-live="polite">
              {saveState === 'jpg' ? t('cardSaved') : locale === 'ta' ? 'JPG சேமி' : 'Save JPG'}
            </span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={shareCardImage}
            className={buttonClasses({ variant: 'ghost', size: 'sm' })}
          >
            {saveState === 'shared' ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Share2 className="size-3.5" aria-hidden />
            )}
            <span aria-live="polite">{saveState === 'shared' ? t('copied') : t('share')}</span>
          </button>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link href={`/numbers/${reading.root}`} className={buttonClasses()}>
          {t('readMore', { n: reading.root })} <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href={`/grahas/${graha.id}`} className={buttonClasses({ variant: 'outline' })}>
          {t('meetGraha', { graha: graha.name })}
        </Link>
        <button type="button" onClick={share} className={buttonClasses({ variant: 'ghost' })}>
          {copied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Share2 className="size-4" aria-hidden />
          )}
          <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
        </button>
      </div>
    </article>
  );
}
