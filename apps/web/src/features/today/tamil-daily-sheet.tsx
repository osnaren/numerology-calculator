'use client';

import type { DailyPanchangam, GrahaId, RasiId } from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { buttonClasses, cn } from '@naazhi/ui';
import { Check, Download, Share2 } from 'lucide-react';
import { useState } from 'react';
import {
  ChandraPhaseIcon,
  SoolamCompassIcon,
  StarMansionIcon,
  SuryaRadiantIcon,
  TimeWheelIcon,
} from '@/components/icons/tamil-icons';
import { renderDailySheetBlob, triggerBlobDownload } from '@/lib/export/daily-sheet-image';
import { useFeedback } from '@/lib/settings/use-feedback';

function fmtTime(date: Date, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

const GRAHA_SHORT: Readonly<Record<GrahaId, { en: string; ta: string }>> = {
  suriyan: { en: 'Su', ta: 'சூ' },
  chandran: { en: 'Mo', ta: 'சந்' },
  sevvai: { en: 'Ma', ta: 'செ' },
  budhan: { en: 'Me', ta: 'பு' },
  guru: { en: 'Ju', ta: 'கு' },
  sukran: { en: 'Ve', ta: 'சு' },
  sani: { en: 'Sa', ta: 'ச' },
  rahu: { en: 'Ra', ta: 'ரா' },
  kethu: { en: 'Ke', ta: 'கே' },
};

/** Fixed South Indian 4×4 Rasi Kattam perimeter layout (row 0..3, col 0..3). */
const SOUTH_KATTAM_CELLS: readonly { rasi: RasiId; row: number; col: number }[] = [
  { rasi: 'meenam', row: 0, col: 0 },
  { rasi: 'mesham', row: 0, col: 1 },
  { rasi: 'rishabam', row: 0, col: 2 },
  { rasi: 'mithunam', row: 0, col: 3 },
  { rasi: 'kumbam', row: 1, col: 0 },
  { rasi: 'kadagam', row: 1, col: 3 },
  { rasi: 'magaram', row: 2, col: 0 },
  { rasi: 'simmam', row: 2, col: 3 },
  { rasi: 'dhanusu', row: 3, col: 0 },
  { rasi: 'viruchigam', row: 3, col: 1 },
  { rasi: 'thulam', row: 3, col: 2 },
  { rasi: 'kanni', row: 3, col: 3 },
];

/** Bespoke Naazhi Chola Lotus Finial Rule — engraved brass hairline with central Kudu crest. */
function NaazhiBrassRule() {
  return (
    <div aria-hidden className="flex items-center gap-3 px-6 sm:px-10">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#c99642]/55 to-[#c99642]/80" />
      <svg viewBox="0 0 64 16" className="h-3.5 w-14 shrink-0 text-[#b8842f]" fill="none">
        <path
          d="M2 8 H22 Q27 8 32 2 Q37 8 42 8 H62"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M22 8 Q27 8 32 14 Q37 8 42 8"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.6"
        />
        <circle cx="32" cy="8" r="2.2" fill="#b22a22" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#c99642]/55 to-[#c99642]/80" />
    </div>
  );
}

/**
 * Uniquely Naazhi: Sacred Observatory Tamil Daily Broadsheet ("தினசரி நாள்காட்டி").
 *
 * Marries carved temple granite + Chola brass crown (with live engraved lunar-phase arc)
 * above a crisp cotton-rag ivory broadsheet ledger. Zero cloned green chrome, zero left-border
 * SaaS cards — pure typographic hierarchy, hairline ledgers, and 2× Retina PNG/JPG + Share.
 */
export function TamilDailySheet({
  panchangam,
  cityName,
  timeZone,
  locale,
  starName,
  nextStarName,
  rasiNames,
  liveNowMs,
  labels,
}: {
  panchangam: DailyPanchangam;
  cityName: string;
  timeZone: string;
  locale: Locale;
  starName: string;
  nextStarName: string | null;
  rasiNames: Readonly<Record<string, string>>;
  liveNowMs: number;
  labels: {
    download: string;
    saved: string;
    nallaNeram: string;
    rahuKalam: string;
    yamagandam: string;
    gulikai: string;
    soolam: string;
    thithi: string;
    nakshatram: string;
    yogam: string;
    karanam: string;
    chandrashtamam: string;
    chandraBalaTitle: string;
  };
}) {
  const feedback = useFeedback();
  const [status, setStatus] = useState<'idle' | 'png' | 'jpg' | 'shared'>('idle');
  const [busy, setBusy] = useState(false);

  const gregMonthYear = new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(panchangam.date);

  const dd = new Intl.DateTimeFormat('en-GB', { day: '2-digit', timeZone }).format(panchangam.date);
  const mm = new Intl.DateTimeFormat('en-GB', { month: '2-digit', timeZone }).format(
    panchangam.date,
  );
  const yyyy = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone }).format(
    panchangam.date,
  );
  const gregNumeric = `${dd} · ${mm} · ${yyyy}`;

  const rahuText = `${fmtTime(panchangam.kalams.rahuKalam.start, timeZone, locale)} – ${fmtTime(panchangam.kalams.rahuKalam.end, timeZone, locale)}`;
  const yamaText = `${fmtTime(panchangam.kalams.yamagandam.start, timeZone, locale)} – ${fmtTime(panchangam.kalams.yamagandam.end, timeZone, locale)}`;
  const gulikaiText = `${fmtTime(panchangam.kalams.gulikai.start, timeZone, locale)} – ${fmtTime(panchangam.kalams.gulikai.end, timeZone, locale)}`;

  const liveHora =
    panchangam.horas.find((h) => liveNowMs >= h.start.getTime() && liveNowMs < h.end.getTime()) ??
    panchangam.horas[0]!;

  // Group daily planetary placements by Rasi for the 4×4 South Indian Graha Nilai chart
  const byRasi = new Map<RasiId, string[]>();
  for (const t of panchangam.grahaTransits) {
    const list = byRasi.get(t.rasi) ?? [];
    list.push(GRAHA_SHORT[t.graha][locale]);
    byRasi.set(t.rasi, list);
  }
  const lagList = byRasi.get(panchangam.liveLagnam) ?? [];
  lagList.unshift(locale === 'ta' ? 'லக்' : 'Asc');
  byRasi.set(panchangam.liveLagnam, lagList);

  const exportInput = {
    panchangam,
    cityName,
    timeZone,
    locale,
    starName,
    labels: {
      nallaNeram: labels.nallaNeram,
      rahuKalam: labels.rahuKalam,
      yamagandam: labels.yamagandam,
      gulikai: labels.gulikai,
      soolam: labels.soolam,
      thithi: labels.thithi,
      nakshatram: labels.nakshatram,
      yogam: labels.yogam,
      karanam: labels.karanam,
    },
  };

  const handleSave = async (format: 'png' | 'jpg') => {
    if (busy) return;
    setBusy(true);
    feedback.play('kolamDraw');
    try {
      const blob = await renderDailySheetBlob(exportInput, format);
      const iso = panchangam.date.toISOString().slice(0, 10);
      triggerBlobDownload(blob, `naazhi-tamil-calendar-${iso}.${format}`);
      setStatus(format);
      setTimeout(() => setStatus('idle'), 2400);
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    feedback.play('tap');
    try {
      const iso = panchangam.date.toISOString().slice(0, 10);
      const monthName = pick(panchangam.tamilMonth.name, locale);
      const shareText = `${monthName} ${panchangam.tamilDay} (${dd}-${mm}-${yyyy}) · ${pick(panchangam.thithi.name, locale)} · ${starName} — Naazhi`;
      const blob = await renderDailySheetBlob(exportInput, 'png');
      const file = new File([blob], `naazhi-tamil-calendar-${iso}.png`, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Naazhi · ${monthName} ${panchangam.tamilDay}`,
          text: shareText,
          files: [file],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `Naazhi · ${monthName} ${panchangam.tamilDay}`,
          text: shareText,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      }
      setStatus('shared');
      setTimeout(() => setStatus('idle'), 2400);
    } catch {
      // User dismissed native share sheet
    } finally {
      setBusy(false);
    }
  };

  const monthName = pick(panchangam.tamilMonth.name, locale);
  const yearName = pick(panchangam.tamilYear, locale);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Uniquely Naazhi: Carved Granite Crown + Crisp Cotton-Rag Ivory Broadsheet */}
      <article className="overflow-hidden rounded-2xl border border-[#c99642]/70 bg-[#fbf8f1] text-[#181410] shadow-[0_28px_80px_rgb(0_0_0_/_0.52)]">
        {/* 1. Carved Temple Granite Observatory Crown */}
        <header className="relative overflow-hidden bg-[#13100e] px-6 pt-5 pb-7 text-[#f6eee0] sm:px-10">
          {/* Subtle Engraved Celestial Arc behind crown text */}
          <svg
            viewBox="0 0 640 120"
            fill="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-25"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden
          >
            <circle cx="320" cy="148" r="136" stroke="#edc46e" strokeWidth="1" />
            <circle
              cx="320"
              cy="148"
              r="112"
              stroke="#c99642"
              strokeWidth="0.8"
              strokeDasharray="3 6"
            />
            <circle
              cx="320"
              cy="148"
              r="88"
              stroke="#edc46e"
              strokeWidth="0.6"
              strokeOpacity="0.6"
            />
          </svg>

          {/* Top Brass-Grommet Hanging Row */}
          <div className="relative flex items-center justify-between border-b border-[#edc46e]/20 pb-3.5 text-[0.68rem] tracking-[0.18em] text-[#d5b572] uppercase">
            <span className="inline-flex items-center gap-2 font-mono">
              <span className="size-1.5 rounded-full bg-[#edc46e]" aria-hidden />
              NAAZHI · நாழி
            </span>
            <span className="font-sans tracking-normal text-[#c8baa1] normal-case">
              {cityName} · {pick(panchangam.ayanam, locale)}
            </span>
            <span className="hidden font-sans tracking-normal text-[#c8baa1] normal-case sm:inline">
              {pick(panchangam.tamilMonth.season, locale)}
            </span>
          </div>

          {/* Crown Main Row: Gregorian Month + Live Lunar Phase Seal */}
          <div className="relative mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-tamil-serif text-2xl font-semibold tracking-tight text-[#fffaf0] sm:text-3xl">
                {gregMonthYear}
              </h2>
              <p className="mt-1 text-xs text-[#cbb894] sm:text-sm">
                {locale === 'ta'
                  ? `${yearName} வருடம் · ${monthName} மாதம்`
                  : `${yearName} Samvatsara · ${monthName} Month`}
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#edc46e]/35 bg-[#1d1814]/90 px-3.5 py-1.5 text-xs text-[#f2dfb7]">
              <ChandraPhaseIcon phase={panchangam.lunarPhase} className="size-4 text-[#edc46e]" />
              <span>{pick(panchangam.paksham, locale)}</span>
            </div>
          </div>
        </header>

        {/* 2. Monumental Typographic Date Sanctuary (Zero Clutter, Pure Contrast) */}
        <section className="relative px-6 pt-8 pb-7 text-center sm:px-10 sm:pt-10 sm:pb-8">
          {/* Subtle Classical Tamil Numeral Watermark */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-tamil-serif text-[clamp(8rem,24vw,13rem)] leading-none text-[#c99642]/[0.07] select-none"
          >
            {toTamilNumerals(panchangam.tamilDay)}
          </span>

          {/* Crimson Tamil Month */}
          <p className="relative font-tamil-serif text-2xl font-bold tracking-[0.14em] text-[#b22a22] sm:text-3xl">
            {monthName}
          </p>

          {/* Monumental Tamil Day Numeral + Tamil Script Companion */}
          <div className="relative mt-1 flex items-baseline justify-center gap-3">
            <p className="font-display text-[clamp(5.5rem,17vw,8.6rem)] leading-[0.9] font-bold text-[#b22a22] tabular-nums">
              {panchangam.tamilDay}
            </p>
            <span className="font-tamil-serif text-2xl font-medium text-[#9a7128] sm:text-3xl">
              {toTamilNumerals(panchangam.tamilDay)}
            </span>
          </div>

          {/* Crisp Weekday + Bold Charcoal Gregorian Date */}
          <p className="relative mt-2 font-tamil-serif text-xl font-semibold text-[#8c251d] sm:text-2xl">
            {pick(panchangam.kalams.vaaram, locale)}
          </p>
          <p className="relative mt-2 font-sans text-2xl font-bold tracking-[0.06em] text-[#1c2127] tabular-nums sm:text-3xl">
            {gregNumeric}
          </p>

          {/* Multi-Calendar Concordance Line (Clean Editorial Rule — No Plastic Pill!) */}
          <div className="relative mx-auto mt-5 flex max-w-lg flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y border-[#dfd1b5] py-2.5 text-xs font-medium text-[#5a4e3f] sm:text-sm">
            <span>
              {locale === 'ta'
                ? `சக ${panchangam.saka.year} ${panchangam.saka.month.ta} ${panchangam.saka.day}`
                : `Saka ${panchangam.saka.year} ${panchangam.saka.month.en} ${panchangam.saka.day}`}
            </span>
            <span aria-hidden className="text-[#c99642]">
              /
            </span>
            <span>
              {locale === 'ta'
                ? `ஹிஜ்ரி ${panchangam.hijri.year} ${panchangam.hijri.month.ta} ${panchangam.hijri.day}`
                : `Hijri ${panchangam.hijri.year} ${panchangam.hijri.month.en} ${panchangam.hijri.day}`}
            </span>
          </div>

          {/* Temple Seal Badges for Special Observances / Vratham / Kari Naal */}
          {panchangam.observances.length > 0 && (
            <div className="relative mt-4 flex flex-wrap items-center justify-center gap-2">
              {panchangam.observances.map((obs) => (
                <span
                  key={obs.id}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold',
                    obs.kind === 'caution'
                      ? 'border-[#b22a22]/35 bg-[#b22a22]/[0.07] text-[#9b221b]'
                      : 'border-[#1e5445]/35 bg-[#1e5445]/[0.08] text-[#174639]',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'size-1.5 rotate-45',
                      obs.kind === 'caution' ? 'bg-[#b22a22]' : 'bg-[#1e5445]',
                    )}
                  />
                  {pick(obs.name, locale)}
                </span>
              ))}
            </div>
          )}
        </section>

        <NaazhiBrassRule />

        {/* 3. Architectural 2-Column Broadsheet Hairline Ledger (ZERO left-border cards!) */}
        <section className="grid divide-y divide-[#e2d6bc] px-6 py-6 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-10 sm:py-8">
          {/* Left Ledger: Five Limbs (Panchangam) */}
          <dl className="divide-y divide-[#ebe1cc] pb-5 sm:pr-7 sm:pb-0">
            <div className="pb-3.5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#7a643d]">
                <ChandraPhaseIcon
                  phase={panchangam.lunarPhase}
                  className="size-3.5 text-[#9a6e22]"
                />
                {labels.thithi}
              </dt>
              <dd className="mt-1 text-base font-bold text-[#181410]">
                {pick(panchangam.thithi.name, locale)}
                {panchangam.thithi.endsAt && panchangam.thithi.nextName && (
                  <span className="block text-xs font-normal text-[#635849]">
                    → {pick(panchangam.thithi.nextName, locale)} (
                    {fmtTime(panchangam.thithi.endsAt, timeZone, locale)})
                  </span>
                )}
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#7a643d]">
                <StarMansionIcon className="size-3.5 text-[#9a6e22]" />
                {labels.nakshatram}
              </dt>
              <dd className="mt-1 text-base font-bold text-[#181410]">
                {starName}{' '}
                <span className="text-xs font-medium text-[#6e5c42]">
                  · {pick(panchangam.nokkuNaal, locale)}
                </span>
                {panchangam.nakshatram.endsAt && nextStarName && (
                  <span className="block text-xs font-normal text-[#635849]">
                    → {nextStarName} ({fmtTime(panchangam.nakshatram.endsAt, timeZone, locale)})
                  </span>
                )}
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#7a643d]">
                <SuryaRadiantIcon className="size-3.5 text-[#9a6e22]" />
                {labels.yogam} · {labels.karanam}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#181410]">
                {pick(panchangam.yogam.name, locale)} · {pick(panchangam.karanam.name, locale)}
              </dd>
            </div>

            <div className="pt-3.5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#7a643d]">
                <SoolamCompassIcon className="size-3.5 text-[#9a6e22]" />
                {labels.soolam} · {labels.chandrashtamam}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#181410]">
                {pick(panchangam.soolam.direction, locale)} (
                {pick(panchangam.soolam.parigaram, locale)}) ·{' '}
                <span className="text-[#b22a22]">
                  {rasiNames[panchangam.chandrashtamaRasi] ?? panchangam.chandrashtamaRasi}
                </span>
              </dd>
            </div>
          </dl>

          {/* Right Ledger: Sacred Windows & Live Hora */}
          <dl className="divide-y divide-[#ebe1cc] pt-5 sm:pt-0 sm:pl-7">
            <div className="pb-3.5">
              <dt className="flex items-center justify-between text-xs font-semibold text-[#1b5a47]">
                <span className="inline-flex items-center gap-2">
                  <span className="size-2 animate-pulse rounded-full bg-[#16a34a]" aria-hidden />
                  {locale === 'ta' ? 'இப்போதைய ஓரை' : 'Live Planetary Hora'}
                </span>
                <span className="font-mono text-[0.65rem] text-[#1b5a47]/80">LIVE</span>
              </dt>
              <dd className="mt-1 text-base font-bold text-[#14231d]">
                {pick(liveHora.name, locale)}{' '}
                <span className="text-xs font-normal text-[#4b5c55]">
                  ({fmtTime(liveHora.start, timeZone, locale)} –{' '}
                  {fmtTime(liveHora.end, timeZone, locale)})
                </span>
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="flex items-center gap-2 text-xs font-semibold text-[#1b5a47]">
                <TimeWheelIcon className="size-3.5 text-[#1b5a47]" />
                {labels.nallaNeram}
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#132920] tabular-nums">
                {panchangam.traditionalNallaNeram.join('  ·  ')}
              </dd>
            </div>

            <div className="py-3.5">
              <dt className="text-xs font-semibold text-[#b22a22]">{labels.rahuKalam}</dt>
              <dd className="mt-1 text-sm font-bold text-[#2b1010] tabular-nums">{rahuText}</dd>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3.5">
              <div>
                <dt className="text-xs font-semibold text-[#7a643d]">{labels.yamagandam}</dt>
                <dd className="mt-1 text-xs font-semibold text-[#181410] tabular-nums">
                  {yamaText}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[#665c50]">{labels.gulikai}</dt>
                <dd className="mt-1 text-xs font-semibold text-[#181410] tabular-nums">
                  {gulikaiText}
                </dd>
              </div>
            </div>
          </dl>
        </section>

        {/* 4. Live 4×4 South Indian Graha Nilai Chart + 12-Rasi Chandra Bala */}
        <section className="grid gap-8 border-t border-[#e2d6bc] bg-[#f6f1e5]/65 px-6 py-7 sm:grid-cols-12 sm:px-10">
          {/* Left: Crisp 4×4 South Indian Planetary Transit Kattam */}
          <div className="space-y-3 sm:col-span-6">
            <p className="text-xs font-semibold text-[#6b5636]">
              {locale === 'ta'
                ? 'இன்றைய கிரக நிலை (திருக்கணிதம்)'
                : 'Today’s Graha Nilai · South Indian Kattam'}
            </p>
            <div className="grid grid-cols-4 border border-[#b98a38] bg-[#fffdf8] text-xs">
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2, 3].map((col) => {
                  const isCenter = (row === 1 || row === 2) && (col === 1 || col === 2);
                  if (isCenter) {
                    if (row === 1 && col === 1) {
                      return (
                        <div
                          key="center"
                          className="col-span-2 row-span-2 flex flex-col items-center justify-center border border-[#dec89e] bg-[#f8f2e4] p-2 text-center"
                        >
                          <span className="font-tamil-serif text-sm font-bold text-[#181410]">
                            {locale === 'ta' ? 'கிரக நிலை' : 'Graha Nilai'}
                          </span>
                          <span className="mt-0.5 text-[0.66rem] text-[#756246]">
                            {monthName} {panchangam.tamilDay}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }
                  const cell = SOUTH_KATTAM_CELLS.find((c) => c.row === row && c.col === col)!;
                  const glyphs = byRasi.get(cell.rasi) ?? [];
                  const isMoonHouse = cell.rasi === panchangam.moonRasi;
                  return (
                    <div
                      key={cell.rasi}
                      className={cn(
                        'min-h-[3.8rem] border border-[#dec89e] p-1.5',
                        isMoonHouse && 'bg-[#fdf4df]',
                      )}
                    >
                      <p className="truncate text-[0.58rem] font-medium text-[#7b6c57]">
                        {rasiNames[cell.rasi] ?? cell.rasi}
                      </p>
                      {glyphs.length > 0 && (
                        <p className="mt-1 flex flex-wrap gap-1 text-[0.7rem] leading-tight font-bold text-[#b22a22]">
                          {glyphs.map((g, gi) => (
                            <span
                              key={`${g}-${gi}`}
                              className={cn(
                                g === 'லக்' || g === 'Asc'
                                  ? 'rounded bg-[#13100e] px-1 text-[#edc46e]'
                                  : undefined,
                              )}
                            >
                              {g}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                  );
                }),
              )}
            </div>
          </div>

          {/* Right: 12-Rasi Chandra Bala Hairline Grid */}
          <div className="space-y-3 sm:col-span-6">
            <p className="text-xs font-semibold text-[#6b5636]">{labels.chandraBalaTitle}</p>
            <div className="grid grid-cols-3 border-t border-l border-[#dec89e] bg-[#fffdf8] text-xs">
              {panchangam.chandraBala.map((cb) => (
                <div
                  key={cb.rasi}
                  className={cn(
                    'border-r border-b border-[#dec89e] px-2.5 py-2',
                    cb.isChandrashtamam ? 'bg-[#fdf1f0] text-[#9b221b]' : 'text-[#1c1712]',
                  )}
                >
                  <p className="truncate font-semibold">{rasiNames[cb.rasi] ?? cb.rasi}</p>
                  <p className="truncate text-[0.68rem] opacity-80">{pick(cb.theme, locale)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Editorial Daily Thirukkural Colophon */}
        <footer className="border-t border-[#e2d6bc] px-6 py-6 text-center sm:px-10">
          <p className="text-[0.7rem] font-semibold tracking-wide text-[#8a611c]">
            திருக்குறள் #{panchangam.kural.number} · {pick(panchangam.kural.chapter, locale)}
          </p>
          <p className="mt-2 font-tamil-serif text-base leading-relaxed font-semibold text-[#1a140f]">
            {panchangam.kural.line1}
            <br />
            {panchangam.kural.line2}
          </p>
          {locale === 'en' && (
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-[#5c5042] italic">
              {panchangam.kural.meaningEn}
            </p>
          )}
        </footer>
      </article>

      {/* Clean PNG / JPG Save + Share Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => handleSave('png')}
          className={buttonClasses({ variant: 'primary', size: 'md' })}
        >
          {status === 'png' ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Download className="size-4" aria-hidden />
          )}
          <span aria-live="polite">
            {status === 'png' ? labels.saved : locale === 'ta' ? 'PNG படமாகச் சேமி' : 'Save PNG'}
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => handleSave('jpg')}
          className={buttonClasses({ variant: 'outline', size: 'md' })}
        >
          {status === 'jpg' ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Download className="size-4" aria-hidden />
          )}
          <span aria-live="polite">
            {status === 'jpg' ? labels.saved : locale === 'ta' ? 'JPG படமாகச் சேமி' : 'Save JPG'}
          </span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={handleShare}
          className={buttonClasses({ variant: 'ghost', size: 'md' })}
        >
          {status === 'shared' ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Share2 className="size-4" aria-hidden />
          )}
          <span aria-live="polite">
            {status === 'shared'
              ? locale === 'ta'
                ? 'பகிரப்பட்டது'
                : 'Shared'
              : locale === 'ta'
                ? 'பகிர்'
                : 'Share'}
          </span>
        </button>
      </div>
    </div>
  );
}
