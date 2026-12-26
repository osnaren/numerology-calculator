'use client';

import type { Lesson } from '@naazhi/content';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { cn, KuduFrame } from '@naazhi/ui';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { INTERACTIVE_LESSON_SLUGS } from './lesson-widgets';

const STORAGE_KEY = 'naazhi:completed-lessons:v1';

type TrackId = 'all' | 'foundations' | 'chart' | 'time' | 'craft';

const LESSON_TRACK: Readonly<Record<string, Exclude<TrackId, 'all'>>> = {
  'what-is-josiyam': 'foundations',
  'history-of-tamil-astrology': 'foundations',
  'nine-grahas': 'foundations',
  'rasi-and-nakshatra': 'chart',
  'the-twelve-bhavas': 'chart',
  'graha-friendships': 'chart',
  'varga-divisional-charts': 'chart',
  'five-limbs-of-panchangam': 'time',
  'dasa-and-peyarchi': 'time',
  'sixty-tamil-years-and-seasons': 'time',
  'how-name-numerology-works': 'craft',
  'thirumana-porutham': 'craft',
};

const TRACK_LABELS: Readonly<Record<TrackId, { en: string; ta: string }>> = {
  all: { en: 'All 12 Lessons', ta: 'அனைத்து 12 பாடங்கள்' },
  foundations: { en: 'I · Foundations', ta: '௧ · அடிப்படை' },
  chart: { en: 'II · Reading the Chart', ta: '௨ · ஜாதகக் கட்டம்' },
  time: { en: 'III · Sacred Time', ta: '௩ · காலக்கணிப்பு' },
  craft: { en: 'IV · Living Traditions', ta: '௪ · வாழ்வியல் மரபு' },
};

const progressListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedList: readonly string[] = [];

function subscribeCompleted(cb: () => void) {
  progressListeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    progressListeners.delete(cb);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

function getCompletedSnapshot(): readonly string[] {
  if (typeof window === 'undefined') return cachedList;
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? '[]';
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = JSON.parse(raw);
      cachedList = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      cachedList = [];
    }
  }
  return cachedList;
}
const EMPTY: readonly string[] = [];
const getServerCompleted = () => EMPTY;

export function toggleLessonCompleted(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  const current = new Set(getCompletedSnapshot());
  const nextDone = !current.has(slug);
  if (nextDone) current.add(slug);
  else current.delete(slug);
  const serialized = JSON.stringify([...current]);
  window.localStorage.setItem(STORAGE_KEY, serialized);
  cachedRaw = null;
  progressListeners.forEach((l) => l());
  return nextDone;
}

export function useCompletedLessons(): readonly string[] {
  return useSyncExternalStore(subscribeCompleted, getCompletedSnapshot, getServerCompleted);
}

/** Interactive Cultural Academy hub for `/[locale]/learn`. */
export function LearnAcademy({ lessons, locale }: { lessons: readonly Lesson[]; locale: Locale }) {
  const t = useTranslations('learn');
  const isTa = locale === 'ta';
  const feedback = useFeedback();
  const [track, setTrack] = useState<TrackId>('all');
  const completed = useCompletedLessons();

  const completedSet = new Set(completed);
  const totalCount = lessons.length;
  const doneCount = lessons.filter((l) => completedSet.has(l.slug)).length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const visible = lessons.filter((l) =>
    track === 'all' ? true : (LESSON_TRACK[l.slug] ?? 'foundations') === track,
  );

  return (
    <div className="space-y-10">
      {/* Personal Journey Progress Banner */}
      <KuduFrame className="flex flex-col justify-between gap-6 bg-surface/90 p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="space-y-2">
          <p className="font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
            {isTa ? 'உங்கள் கற்றல் பயணம்' : 'Your Observatory Study Path'}
          </p>
          <p className="font-display text-2xl text-ink sm:text-3xl">
            {isTa
              ? `${toTamilNumerals(doneCount)} / ${toTamilNumerals(totalCount)} பாடங்கள் நிறைவு`
              : `${doneCount} of ${totalCount} lessons completed`}
          </p>
          <p className="text-xs text-ink-soft">
            {isTa
              ? 'உங்கள் முன்னேற்றம் இந்தக் கருவியில் மட்டுமே பாதுகாப்பாகச் சேமிக்கப்படும்.'
              : 'Progress stays privately on this device. Start at Lesson 01 or jump straight into any interactive lab.'}
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between font-mono text-xs text-gold-bright">
            <span>{pct}%</span>
            <span>
              {doneCount}/{totalCount}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full border border-line bg-bg-deep">
            <div
              className="h-full bg-gradient-to-r from-gold to-gold-bright transition-[width] duration-500 ease-out"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
        </div>
      </KuduFrame>

      {/* Progressive Track Tabs (Radix Tabs) */}
      <Tabs
        value={track}
        onValueChange={(v) => {
          setTrack(v as TrackId);
          feedback.play('tick');
        }}
      >
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          {(['all', 'foundations', 'chart', 'time', 'craft'] as const).map((id) => (
            <TabsTrigger key={id} value={id}>
              {pick(TRACK_LABELS[id], locale)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Rich Illustrated Lesson Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((lesson, idx) => {
          const isDone = completedSet.has(lesson.slug);
          const hasLab = INTERACTIVE_LESSON_SLUGS.has(lesson.slug);
          const lessonTrack = LESSON_TRACK[lesson.slug] ?? 'foundations';

          return (
            <Link
              key={lesson.slug}
              href={`/learn/${lesson.slug}`}
              onClick={() => feedback.play('tap')}
              style={{
                animation: `fade-up 340ms cubic-bezier(0.23, 1, 0.32, 1) ${Math.min(idx * 35, 280)}ms both`,
              }}
              className={cn(
                'group chola-bevel-sm relative flex flex-col justify-between gap-6 border p-6 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-gold',
                isDone
                  ? 'border-patina/55 bg-patina/8'
                  : 'border-line bg-surface/90 hover:bg-surface',
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs text-gold">
                    <span className="font-tamil-serif text-base text-gold-bright">
                      {toTamilNumerals(lesson.order)}
                    </span>
                    <span>· {String(lesson.order).padStart(2, '0')}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {hasLab && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-gold/12 px-2.5 py-0.5 font-mono text-[0.6rem] tracking-wider text-gold-bright uppercase">
                        <Sparkles className="size-2.5" aria-hidden />
                        {isTa ? 'நேரடி ஆய்வு' : 'Interactive'}
                      </span>
                    )}
                    {isDone && (
                      <CheckCircle2
                        className="size-4.5 text-emerald-400"
                        aria-label={isTa ? 'படித்தாயிற்று' : 'Completed'}
                      />
                    )}
                  </div>
                </div>

                <p className="font-mono text-[0.64rem] tracking-[0.16em] text-muted uppercase">
                  {pick(TRACK_LABELS[lessonTrack], locale)}
                </p>

                <h3 className="font-display text-2xl leading-snug text-ink transition-colors group-hover:text-gold-bright lang-ta:text-xl">
                  {pick(lesson.title, locale)}
                </h3>

                <p className="text-sm leading-relaxed text-ink-soft">
                  {pick(lesson.description, locale)}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-line/70 pt-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <Clock className="size-3.5" aria-hidden />
                  {t('minutes', { n: lesson.minutes })}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-gold-bright">
                  {isTa ? 'படி' : 'Read'}
                  <ArrowRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
