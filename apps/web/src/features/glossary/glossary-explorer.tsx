'use client';

import { GLOSSARY_TERMS, type GlossaryCategory, type GlossaryEntry } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Badge, cn, KuduFrame } from '@naazhi/ui';
import { ArrowRight, BookOpen, Search, Shuffle, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

const CATEGORIES: readonly GlossaryCategory[] = ['time', 'sky', 'chart', 'tradition'];

const CATEGORY_DOT: Readonly<Record<GlossaryCategory, string>> = {
  time: 'bg-gold',
  sky: 'bg-sky-400',
  chart: 'bg-kungumam',
  tradition: 'bg-patina',
};

function firstLetter(entry: GlossaryEntry): string {
  const ch = entry.term.en.trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(ch) ? ch : '#';
}

/** Interactive, animated bilingual Tamil astrology Living Lexicon (Agaraadhi). */
export function GlossaryExplorer({ locale }: { locale: Locale }) {
  const t = useTranslations('glossaryPage');
  const isTa = locale === 'ta';
  const feedback = useFeedback();

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GlossaryCategory | 'all'>('all');
  const [letter, setLetter] = useState<string>('ALL');
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const spotlight = GLOSSARY_TERMS[spotlightIdx % GLOSSARY_TERMS.length]!;

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: GLOSSARY_TERMS.length };
    for (const c of CATEGORIES) {
      map[c] = GLOSSARY_TERMS.filter((e) => e.category === c).length;
    }
    return map;
  }, []);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const e of GLOSSARY_TERMS) {
      if (cat === 'all' || e.category === cat) set.add(firstLetter(e));
    }
    return [...set].sort();
  }, [cat]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((entry) => {
      if (cat !== 'all' && entry.category !== cat) return false;
      if (letter !== 'ALL' && firstLetter(entry) !== letter) return false;
      if (!q) return true;
      return (
        entry.term.en.toLowerCase().includes(q) ||
        entry.term.ta.toLowerCase().includes(q) ||
        entry.transliteration.toLowerCase().includes(q) ||
        entry.meaning.en.toLowerCase().includes(q) ||
        entry.meaning.ta.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.term.en.localeCompare(b.term.en));
  }, [query, cat, letter]);

  const shuffleSpotlight = () => {
    feedback.play('veenaPluck', { pitch: (spotlightIdx % 6) * 2 });
    setSpotlightIdx((i) => (i + 7) % GLOSSARY_TERMS.length);
  };

  return (
    <div className="space-y-10">
      {/* Interactive Spotlight Study Card ("Term of the Moment") */}
      <KuduFrame crown className="bg-surface/95 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div
            key={spotlight.id}
            className="max-w-3xl animate-[fade-up_260ms_ease-out] space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
                <BookOpen className="size-3.5" aria-hidden />
                {isTa ? 'சொல் அறிமுகம் · அகராதி' : 'Lexicon Spotlight'}
              </span>
              <Badge tone="gold">{t(`categories.${spotlight.category}`)}</Badge>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-3xl text-ink sm:text-4xl">
                {pick(spotlight.term, locale)}
              </h2>
              <span className="font-tamil-serif text-lg text-gold-bright">
                {isTa ? spotlight.term.en : spotlight.term.ta}
              </span>
              <span className="font-mono text-xs text-muted">· {spotlight.transliteration}</span>
            </div>
            <p className="text-sm leading-relaxed text-ink-soft sm:text-base">
              {pick(spotlight.meaning, locale)}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {spotlight.href && (
              <Link
                href={spotlight.href}
                onClick={() => feedback.play('tap')}
                className="chola-bevel-sm inline-flex items-center gap-2 border border-gold/55 bg-gold/12 px-4 py-2.5 text-xs font-medium text-gold-bright transition-colors hover:border-gold-bright hover:bg-gold/20"
              >
                {isTa ? 'விரிவாகக் காண்க' : 'Explore deeper'}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            )}
            <button
              type="button"
              onClick={shuffleSpotlight}
              className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-line-strong bg-bg/80 px-4 py-2.5 text-xs font-medium text-ink transition-[border-color,color,transform] hover:border-gold hover:text-gold-bright active:scale-[0.97]"
            >
              <Shuffle className="size-3.5" aria-hidden />
              {isTa ? 'மற்றொரு சொல்' : 'Next term'}
            </button>
          </div>
        </div>
      </KuduFrame>

      {/* Search + Category Filter Bar with Live Counts */}
      <div className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="chola-bevel-sm w-full border border-line-strong bg-surface py-2.5 pr-9 pl-10 text-sm text-ink transition-colors outline-none placeholder:text-muted focus:border-gold"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-muted hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCat('all');
                setLetter('ALL');
                feedback.play('tick');
              }}
              className={cn(
                'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                cat === 'all'
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              {t('allCategories')} <span className="ml-1 font-mono opacity-75">({counts.all})</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCat(c);
                  setLetter('ALL');
                  feedback.play('tick');
                }}
                className={cn(
                  'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                  cat === c
                    ? 'border-gold bg-gold/18 text-gold-bright'
                    : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                {t(`categories.${c}`)}{' '}
                <span className="ml-1 font-mono opacity-75">({counts[c]})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Crisp A–Z Quick Index Ribbon */}
        <div
          role="group"
          aria-label={isTa ? 'எழுத்து வடிகட்டி' : 'Alphabet filter'}
          className="flex flex-wrap items-center gap-1 border-y border-line/70 py-3"
        >
          <button
            type="button"
            onClick={() => {
              setLetter('ALL');
              feedback.play('tick');
            }}
            className={cn(
              'cursor-pointer rounded px-2.5 py-1 font-mono text-xs transition-colors',
              letter === 'ALL'
                ? 'bg-gold/20 font-semibold text-gold-bright'
                : 'text-muted hover:text-ink',
            )}
          >
            {isTa ? 'அனைத்தும்' : 'ALL'}
          </button>
          {availableLetters.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => {
                setLetter(ch);
                feedback.play('tick');
              }}
              className={cn(
                'cursor-pointer rounded px-2 py-1 font-mono text-xs transition-colors',
                letter === ch
                  ? 'bg-gold/20 font-semibold text-gold-bright'
                  : 'text-ink-soft hover:bg-surface hover:text-ink',
              )}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Term Grid */}
      {items.length === 0 ? (
        <div className="space-y-3 border border-line bg-surface p-10 text-center">
          <p className="text-ink-soft">{t('noMatch')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCat('all');
              setLetter('ALL');
            }}
            className="cursor-pointer font-mono text-xs text-gold-bright underline underline-offset-4"
          >
            {isTa ? 'அனைத்தையும் காட்டு' : 'Reset filters'}
          </button>
        </div>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((entry, idx) => (
            <div
              key={entry.id}
              style={{
                animation: `fade-up 260ms cubic-bezier(0.23, 1, 0.32, 1) ${Math.min(idx * 22, 220)}ms both`,
              }}
              className="group flex flex-col justify-between gap-4 border border-line bg-surface/90 p-6 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-gold/65 hover:bg-surface"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-display text-2xl leading-tight text-ink transition-colors group-hover:text-gold-bright">
                    {pick(entry.term, locale)}
                  </dt>
                  <Badge tone="gold" className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className={cn('size-1.5 rounded-full', CATEGORY_DOT[entry.category])}
                    />
                    {t(`categories.${entry.category}`)}
                  </Badge>
                </div>
                <p className="font-tamil-serif text-xs text-gold-bright/85">
                  {isTa ? entry.term.en : entry.term.ta}{' '}
                  <span className="font-mono text-muted">· {entry.transliteration}</span>
                </p>
                <dd className="text-sm leading-relaxed text-ink-soft">
                  {pick(entry.meaning, locale)}
                </dd>
              </div>

              {entry.href && (
                <div className="border-t border-line/60 pt-3">
                  <Link
                    href={entry.href}
                    onClick={() => feedback.play('tap')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-bright transition-colors hover:text-gold"
                  >
                    {isTa ? 'இப்பகுதியில் பார்க்க' : 'See in observatory'}
                    <ArrowRight
                      className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden
                    />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
