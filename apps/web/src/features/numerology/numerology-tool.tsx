'use client';

import { useAmbientScene } from '@naazhi/audio/react';
import { pick } from '@naazhi/i18n';
import {
  analyzeName,
  birthNumber,
  destinyNumber,
  hasTamil,
  isValidDate,
  numerologySystems,
  type DateReading,
  type NameReading,
} from '@naazhi/numerology';
import { Button, cn, Eyebrow, Segmented } from '@naazhi/ui';
import { ArrowRight, PencilLine } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Dial } from '@/components/stage/dial';
import { Planet } from '@/components/stage/planet';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import { Counting } from './counting';
import { LetterTable } from './letter-table';
import { NameHistory } from './name-history';
import { Reading } from './reading';
import { useFormatNumber } from './use-format-number';
import { useNameHistory } from './use-history';

interface Revealed {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  runId: number;
}

function parseDate(value: string) {
  const [y, m, d] = value.split('-').map(Number);
  const date = { year: y ?? NaN, month: m ?? NaN, day: d ?? NaN };
  return isValidDate(date) ? date : null;
}

const capitalize = (s: string) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
const label =
  'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';
const isNarrow = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;

/**
 * Name numerology as one instrument. On wide screens the form and the dial sit side by side:
 * type, and the dial follows you; reveal, and the letters count out while the ruling graha
 * rises inside the ring. On phones the form folds away after a reveal so the result has the
 * whole screen. Everything runs in the browser; names never leave the device.
 */
export function NumerologyTool({
  grahas,
  numbers,
}: {
  grahas: GrahaCard[];
  numbers: NumberCard[];
}) {
  const t = useTranslations('numerology');
  const locale = useLocale();
  const feedback = useFeedback();
  const fmt = useFormatNumber();
  const addHistory = useNameHistory((s) => s.add);
  useAmbientScene('focus');

  const [name, setName] = useState('');
  const [spelling, setSpelling] = useState('');
  const [date, setDate] = useState('');
  const [systemId, setSystemId] = useState<string>(numerologySystems.defaultItem.id);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Revealed | null>(null);
  const [done, setDone] = useState(false);
  const [folded, setFolded] = useState(false);
  const runCounter = useRef(0);
  const toolRef = useRef<HTMLDivElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);

  const system = numerologySystems.get(systemId);
  const isTamil = hasTamil(name);

  // A live preview while typing, so the dial answers every keystroke.
  const live = useMemo(() => {
    const source = spelling && isTamil ? spelling : name;
    if (!source.trim()) return null;
    const r = analyzeName(source, { system: systemId });
    return r.root === null ? null : r;
  }, [name, spelling, isTamil, systemId]);

  const changeName = (value: string) => {
    setName(value);
    if (hasTamil(value)) setSpelling(capitalize(analyzeName(value).normalized.toLowerCase()));
  };

  const reveal = useCallback(
    (input: { name: string; spelling?: string; date: string; system: string }) => {
      const source = input.spelling && hasTamil(input.name) ? input.spelling : input.name;
      const reading = analyzeName(source, { system: input.system });
      if (reading.root === null) {
        setError(t('emptyName'));
        feedback.play('error');
        return;
      }
      let birth: DateReading | null = null;
      let destiny: DateReading | null = null;
      if (input.date) {
        const parsed = parseDate(input.date);
        if (!parsed) {
          setError(t('invalidDate'));
          feedback.play('error');
          return;
        }
        birth = birthNumber(parsed);
        destiny = destinyNumber(parsed, { system: input.system });
      }
      setError(null);
      setDone(false);
      runCounter.current += 1;
      const displayName = input.name.trim();
      setRevealed({ reading, displayName, birth, destiny, runId: runCounter.current });
      addHistory({
        name: displayName,
        system: input.system,
        root: reading.root,
        total: reading.total,
      });
      feedback.play('reveal');

      const params = new URLSearchParams({ name: displayName, system: input.system });
      if (input.spelling && hasTamil(input.name)) params.set('as', input.spelling);
      window.history.replaceState(null, '', `${window.location.pathname}?${params}`);

      if (isNarrow()) {
        setFolded(true);
        requestAnimationFrame(() =>
          toolRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        );
      }
    },
    [addHistory, feedback, t],
  );

  // Open a shared link: /numerology?name=Murugan&system=chaldean
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('name');
    if (!shared) return;
    const sys = params.get('system');
    const nextSystem = sys && numerologySystems.has(sys) ? sys : numerologySystems.defaultItem.id;
    const as = params.get('as') ?? undefined;
    // Syncing from the URL, an external source, once on load.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(shared);
    setSystemId(nextSystem);
    if (as) setSpelling(as);
    else if (hasTamil(shared))
      setSpelling(capitalize(analyzeName(shared).normalized.toLowerCase()));
    reveal({ name: shared, spelling: as, date: '', system: nextSystem });
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onComplete = useCallback(() => {
    setDone(true);
    feedback.play('success');
  }, [feedback]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    reveal({ name, spelling, date, system: systemId });
  };

  const usedLetters = useMemo(
    () =>
      new Set(revealed?.reading.letters.filter((l) => l.value !== null).map((l) => l.char) ?? []),
    [revealed],
  );
  const shareUrl =
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${window.location.pathname}${window.location.search}`;

  const shownRoot = done && revealed ? revealed.reading.root : (live?.root ?? null);
  const resultGraha =
    done && revealed?.reading.graha ? grahas.find((g) => g.id === revealed.reading.graha) : null;

  const stage = (
    <div className="relative mx-auto aspect-square w-full max-w-[42rem]">
      <div
        className={cn(
          'planet-wash absolute inset-[6%] rounded-full transition-opacity duration-1000',
          resultGraha ? 'opacity-100' : 'opacity-0',
        )}
        style={{ ['--graha' as string]: resultGraha?.color }}
      />
      <Dial
        className="absolute inset-0 size-full"
        numerals={['1', '2', '3', '4', '5', '6', '7', '8', '9']}
        active={shownRoot ? shownRoot - 1 : null}
      />
      {resultGraha ? (
        <Planet
          key={revealed!.runId}
          graha={resultGraha.id}
          label={resultGraha.english}
          revealKey={revealed!.runId}
          fill={0.84}
          stars
          interactive
          className="absolute inset-[12%] animate-[fade-up_1200ms_var(--ease-out-expo)_both]"
        />
      ) : (
        <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full border border-dashed border-line-strong text-center">
          <p className={label}>{live ? t('liveTotal') : t('stageIdle')}</p>
          {live && (
            <p className="mt-2 font-display text-[clamp(4rem,10vw,8rem)] leading-none text-ink tabular-nums">
              {fmt(live.root!)}
            </p>
          )}
          {live && (
            <p className="mt-2 font-mono text-sm text-muted tabular-nums">
              {live.steps.map((s) => fmt(s)).join(' → ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
  const caption = resultGraha && (
    <p className="mt-4 animate-[fade-up_1200ms_var(--ease-out-expo)_600ms_both] text-center font-display text-3xl text-ink">
      {resultGraha.name} <span className="text-ink-soft">· {resultGraha.alt}</span>
    </p>
  );

  return (
    <div className="space-y-24 pb-10 sm:space-y-32">
      <div
        ref={toolRef}
        className="grid scroll-mt-20 gap-10 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-12 lg:items-center"
      >
        <div className="space-y-10 lg:col-span-5">
          {folded ? (
            <button
              type="button"
              onClick={() => setFolded(false)}
              className="flex w-full items-center justify-between gap-4 rounded-full border border-line px-5 py-3 text-left"
            >
              <span className="truncate font-display text-2xl text-ink">
                {revealed?.displayName}
              </span>
              <span className="flex items-center gap-2 text-sm text-ink-soft">
                <PencilLine className="size-4" aria-hidden /> {t('edit')}
              </span>
            </button>
          ) : (
            <>
              <div className="space-y-6">
                <Eyebrow>{t('eyebrow')}</Eyebrow>
                <h1 className="font-display text-[clamp(2.8rem,5.6vw,5.4rem)] leading-[0.95] tracking-[-0.02em] text-balance text-ink lang-ta:text-[clamp(2rem,3.6vw,3.3rem)] lang-ta:leading-[1.25]">
                  {t('title')}
                </h1>
                {!revealed && (
                  <p className="max-w-md text-[1.05rem] leading-relaxed text-ink-soft">
                    {t('lead')}
                  </p>
                )}
              </div>
              <form onSubmit={onSubmit} noValidate className="space-y-7">
                <label className="block space-y-3">
                  <span className={label}>{t('nameLabel')}</span>
                  <input
                    value={name}
                    onChange={(e) => changeName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    autoComplete="name"
                    autoCapitalize="words"
                    spellCheck={false}
                    maxLength={80}
                    aria-invalid={error === t('emptyName')}
                    className="w-full border-b border-line-strong bg-transparent pb-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-tight text-ink placeholder:text-muted/50 focus:border-gold focus:outline-none lang-ta:text-[clamp(1.7rem,3vw,2.4rem)]"
                  />
                </label>

                {isTamil && (
                  <label className="block space-y-2 border-t border-line pt-4">
                    <span className="block text-sm text-ink">{t('readAs')}</span>
                    <input
                      value={spelling}
                      onChange={(e) => setSpelling(e.target.value)}
                      lang="en"
                      className="w-full border-b border-line bg-transparent py-1.5 font-display text-2xl text-gold-bright focus:border-gold focus:outline-none"
                    />
                    <span className="block text-xs leading-relaxed text-muted">
                      {t('readAsHint')}
                    </span>
                  </label>
                )}

                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block space-y-2">
                    <span className={label}>{t('dateLabel')}</span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full border-b border-line bg-transparent py-2 text-ink [color-scheme:inherit] focus:border-gold focus:outline-none"
                    />
                  </label>
                  <div className="space-y-2">
                    <span className={label}>{t('systemLabel')}</span>
                    <Segmented
                      label={t('systemLabel')}
                      value={systemId}
                      options={numerologySystems.all.map((s) => ({
                        value: s.id,
                        label: pick(s.name, locale),
                        description: pick(s.description, locale),
                      }))}
                      onChange={(v) => {
                        feedback.play('toggle');
                        setSystemId(v);
                        if (revealed) reveal({ name, spelling, date, system: v });
                      }}
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-kungumam">
                    {error}
                  </p>
                )}

                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  {t('submit')} <ArrowRight className="size-4" aria-hidden />
                </Button>
              </form>
            </>
          )}

          {revealed && (
            <div className="hidden lg:block" aria-live="polite">
              <Counting reading={revealed.reading} runId={revealed.runId} onComplete={onComplete} />
            </div>
          )}
        </div>

        <div className={cn('lg:col-span-7', !revealed && 'hidden lg:block')}>
          {stage}
          {caption}
          {revealed && (
            <div className="mt-10 lg:hidden" aria-live="polite">
              <Counting reading={revealed.reading} runId={revealed.runId} onComplete={onComplete} />
            </div>
          )}
        </div>
      </div>

      {revealed && done && (
        <div ref={readingRef} className="animate-[fade-up_1000ms_var(--ease-out-expo)_both]">
          <Reading
            reading={revealed.reading}
            displayName={revealed.displayName}
            birth={revealed.birth}
            destiny={revealed.destiny}
            shareUrl={shareUrl}
            numbers={numbers}
            grahas={grahas}
          />
        </div>
      )}

      <section className="grid gap-12 border-t border-line pt-16 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <p className={label}>{t('systemsTitle')}</p>
          <LetterTable system={system} used={usedLetters} />
        </div>
        <div className="lg:col-span-4">
          <NameHistory
            onPick={(e) => {
              setName(e.name);
              setSystemId(e.system);
              reveal({ name: e.name, date: '', system: e.system });
            }}
          />
        </div>
      </section>
      <p className="max-w-xl text-sm leading-relaxed text-muted">{t('note')}</p>
    </div>
  );
}
