'use client';

import { TAMIL_60_YEARS, TAMIL_MONTHS, type GrahaId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { cn, GRAHA_WORLDS, KuduFrame } from '@naazhi/ui';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

type Relation = 'natpu' | 'samam' | 'pagai';

const VISIBLE_GRAHAS: readonly {
  readonly id: GrahaId;
  readonly en: string;
  readonly ta: string;
  readonly nature: { en: string; ta: string };
  readonly friends: readonly GrahaId[];
  readonly neutrals: readonly GrahaId[];
  readonly enemies: readonly GrahaId[];
}[] = [
  {
    id: 'suriyan',
    en: 'Surya',
    ta: 'சூரியன்',
    nature: { en: 'Natural Paabar (Solar Fire)', ta: 'இயற்கை பாபர் (சூரிய ஒளி)' },
    friends: ['chandran', 'sevvai', 'guru'],
    neutrals: ['budhan'],
    enemies: ['sukran', 'sani'],
  },
  {
    id: 'chandran',
    en: 'Chandra',
    ta: 'சந்திரன்',
    nature: { en: 'Natural Subar (Waxing)', ta: 'இயற்கை சுபர் (வளர்பிறை)' },
    friends: ['suriyan', 'budhan'],
    neutrals: ['sevvai', 'guru', 'sukran', 'sani'],
    enemies: [],
  },
  {
    id: 'sevvai',
    en: 'Sevvai',
    ta: 'செவ்வாய்',
    nature: { en: 'Natural Paabar (Courage)', ta: 'இயற்கை பாபர் (வீரம்)' },
    friends: ['suriyan', 'chandran', 'guru'],
    neutrals: ['sukran', 'sani'],
    enemies: ['budhan'],
  },
  {
    id: 'budhan',
    en: 'Budhan',
    ta: 'புதன்',
    nature: { en: 'Adaptable Subar (Intellect)', ta: 'இணக்க சுபர் (நுண்ணறிவு)' },
    friends: ['suriyan', 'sukran'],
    neutrals: ['sevvai', 'guru', 'sani'],
    enemies: ['chandran'],
  },
  {
    id: 'guru',
    en: 'Guru',
    ta: 'குரு',
    nature: { en: 'Chief Subar (Wisdom)', ta: 'முதன்மை சுபர் (ஞானம்)' },
    friends: ['suriyan', 'chandran', 'sevvai'],
    neutrals: ['sani'],
    enemies: ['budhan', 'sukran'],
  },
  {
    id: 'sukran',
    en: 'Sukran',
    ta: 'சுக்கிரன்',
    nature: { en: 'Natural Subar (Art & Grace)', ta: 'இயற்கை சுபர் (கலை)' },
    friends: ['budhan', 'sani'],
    neutrals: ['sevvai', 'guru'],
    enemies: ['suriyan', 'chandran'],
  },
  {
    id: 'sani',
    en: 'Sani',
    ta: 'சனி',
    nature: { en: 'Natural Paabar (Discipline)', ta: 'இயற்கை பாபர் (ஒழுக்கம்)' },
    friends: ['budhan', 'sukran'],
    neutrals: ['guru'],
    enemies: ['suriyan', 'chandran', 'sevvai'],
  },
];

/** Interactive 7×7 Natural Graha Friendship Explorer (Natpu / Samam / Pagai). */
export function GrahaFriendshipMatrix({ locale }: { locale: Locale }) {
  const feedback = useFeedback();
  const [activeId, setActiveId] = useState<GrahaId>('suriyan');
  const active = VISIBLE_GRAHAS.find((g) => g.id === activeId) ?? VISIBLE_GRAHAS[0]!;
  const isTa = locale === 'ta';

  const getRelation = (target: GrahaId): Relation | 'self' => {
    if (target === active.id) return 'self';
    if (active.friends.includes(target)) return 'natpu';
    if (active.enemies.includes(target)) return 'pagai';
    return 'samam';
  };

  return (
    <KuduFrame crown className="space-y-6 bg-surface/95 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
          <Sparkles className="size-3.5" aria-hidden />
          {isTa ? 'நேரடி ஆய்வு · நட்பு, சமம், பகை' : 'Interactive Lab · Natpu · Samam · Pagai'}
        </p>
        <h3 className="font-display text-2xl text-ink sm:text-3xl">
          {isTa
            ? 'ஒரு கிரகத்தைத் தொட்டு அதன் உறவுகளைப் பாருங்கள்'
            : 'Tap any Graha to inspect its classical alliances'}
        </h3>
      </div>

      {/* Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {VISIBLE_GRAHAS.map((g) => {
          const on = g.id === active.id;
          const world = GRAHA_WORLDS[g.id];
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setActiveId(g.id);
                feedback.play('veenaPluck', { pitch: VISIBLE_GRAHAS.indexOf(g) * 2 });
              }}
              className={cn(
                'chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-[border-color,background-color,color,transform] duration-200 active:scale-[0.97]',
                on
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-bg/60 text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ backgroundColor: world.accent, boxShadow: `0 0 8px ${world.accent}` }}
              />
              {isTa ? g.ta : g.en}
            </button>
          );
        })}
      </div>

      {/* Selected Graha Summary + 7-Planet Relation Cards */}
      <div className="space-y-4 border-t border-line pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-xl text-ink">
            {isTa ? `${active.ta} (${active.en})` : `${active.en} · ${active.ta}`}
          </p>
          <span className="font-mono text-xs text-gold">{pick(active.nature, locale)}</span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {VISIBLE_GRAHAS.filter((g) => g.id !== active.id).map((g) => {
            const rel = getRelation(g.id);
            const relStyle =
              rel === 'natpu'
                ? 'border-patina/55 bg-patina/14 text-ink'
                : rel === 'pagai'
                  ? 'border-kungumam/55 bg-kungumam/12 text-ink'
                  : 'border-gold/35 bg-gold/8 text-ink';
            const badgeText =
              rel === 'natpu'
                ? isTa
                  ? 'நட்பு · Friend'
                  : 'Natpu · Friend'
                : rel === 'pagai'
                  ? isTa
                    ? 'பகை · Friction'
                    : 'Pagai · Friction'
                  : isTa
                    ? 'சமம் · Neutral'
                    : 'Samam · Neutral';
            const badgeColor =
              rel === 'natpu'
                ? 'text-emerald-400'
                : rel === 'pagai'
                  ? 'text-rose-400'
                  : 'text-gold-bright';

            return (
              <div
                key={g.id}
                className={cn(
                  'flex items-center justify-between border px-4 py-3 transition-colors',
                  relStyle,
                )}
              >
                <span className="font-medium">{isTa ? g.ta : g.en}</span>
                <span className={cn('font-mono text-[0.68rem] uppercase', badgeColor)}>
                  {badgeText}
                </span>
              </div>
            );
          })}
        </div>
        {active.id === 'chandran' && (
          <p className="text-xs text-gold-bright/90 italic">
            {isTa
              ? 'குறிப்பு: சந்திரன் எந்தக் கிரகத்தையும் இயற்கைப் பகையாகக் கருதுவதில்லை!'
              : 'Notable tradition: Chandra (Moon) holds zero natural enemies in the classical Tamil court!'}
          </p>
        )}
      </div>
    </KuduFrame>
  );
}

/** Interactive Varga Divisional Microscope: scrub 0°–30° inside a Rasi to see D-1, D-3, D-9, D-10. */
export function VargaLensWidget({ locale }: { locale: Locale }) {
  const [deg, setDeg] = useState(14.5);
  const isTa = locale === 'ta';

  const d3Slice = Math.min(3, Math.floor(deg / 10) + 1);
  const d9Slice = Math.min(9, Math.floor(deg / (30 / 9)) + 1);
  const d10Slice = Math.min(10, Math.floor(deg / 3) + 1);

  const wholeDeg = Math.floor(deg);
  const arcMin = Math.round((deg - wholeDeg) * 60);

  return (
    <KuduFrame crown className="space-y-6 bg-surface/95 p-6 sm:p-8">
      <div className="space-y-1.5">
        <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
          <Sparkles className="size-3.5" aria-hidden />
          {isTa ? 'நேரடி வர்க்க நுண்ணோக்கி' : 'Interactive Varga Microscope'}
        </p>
        <h3 className="font-display text-2xl text-ink sm:text-3xl">
          {isTa
            ? 'ஒரு ராசியின் 30° வில்லை நகர்த்தி வர்க்கப் பிரிவுகளைக் காண்க'
            : 'Slide a planet across 0°–30° inside one Rasi'}
        </h3>
      </div>

      {/* Live Degree Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-muted">0°00′</span>
          <span className="font-mono text-base font-semibold text-gold-bright tabular-nums">
            {wholeDeg}°{String(arcMin).padStart(2, '0')}′
          </span>
          <span className="font-mono text-muted">30°00′</span>
        </div>
        <input
          type="range"
          min={0}
          max={29.9}
          step={0.1}
          value={deg}
          onChange={(e) => setDeg(Number(e.target.value))}
          aria-label={isTa ? 'ராசி பாகை' : 'Degrees inside Rasi'}
          className="w-full cursor-pointer accent-[var(--nz-gold)]"
        />
      </div>

      {/* Visual Harmonic Bars */}
      <div className="space-y-4">
        {[
          {
            code: 'D-1',
            name: isTa ? 'ராசி (முழு மரம் · 30°)' : 'Rasi (Whole Tree · 30°)',
            count: 1,
            active: 1,
            note: isTa ? 'பிரிவு 1 / 1' : 'Whole 30° Rasi',
          },
          {
            code: 'D-3',
            name: isTa ? 'திரேக்காணம் (முயற்சி · 10°)' : 'Drekkana (Courage & Craft · 10°)',
            count: 3,
            active: d3Slice,
            note: isTa ? `பாகம் ${d3Slice} / 3` : `Decan ${d3Slice} of 3`,
          },
          {
            code: 'D-9',
            name: isTa
              ? 'நவாம்சம் (ஆன்மா & பாதம் · 3°20′)'
              : 'Navamsam (Soul & Nakshatra Padam · 3°20′)',
            count: 9,
            active: d9Slice,
            note: isTa ? `நவாம்சம் ${d9Slice} / 9` : `Navamsa ${d9Slice} of 9`,
          },
          {
            code: 'D-10',
            name: isTa ? 'தசாம்சம் (தொழில் · 3°)' : 'Dasamsam (Vocation · 3°)',
            count: 10,
            active: d10Slice,
            note: isTa ? `பாகம் ${d10Slice} / 10` : `Slice ${d10Slice} of 10`,
          },
        ].map((v) => (
          <div key={v.code} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-ink">
                <span className="mr-2 font-mono text-gold">{v.code}</span>
                {v.name}
              </span>
              <span className="font-mono text-gold-bright">{v.note}</span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: v.count }, (_, idx) => {
                const on = idx + 1 === v.active;
                return (
                  <div
                    key={idx}
                    className={cn(
                      'h-3 flex-1 border transition-colors duration-150',
                      on
                        ? 'border-gold-bright bg-gold/65 shadow-[0_0_12px_rgba(237,196,110,0.45)]'
                        : 'border-line bg-bg/60',
                    )}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </KuduFrame>
  );
}

const SIRUPOZHUDHU = [
  {
    id: 'vaigarai',
    hours: '02:00 – 06:00',
    en: 'Vaigarai (Pre-Dawn)',
    ta: 'வைகறை',
    mood: { en: 'Kolam & Margazhi stillness', ta: 'அதிகாலை கோலம் & தியானம்' },
  },
  {
    id: 'kaalai',
    hours: '06:00 – 10:00',
    en: 'Kaalai (Morning)',
    ta: 'காலை',
    mood: { en: 'Fresh vigour & beginnings', ta: 'புதிய தொடக்கம் & உற்சாகம்' },
  },
  {
    id: 'nanpagal',
    hours: '10:00 – 14:00',
    en: 'Nanpagal (High Noon)',
    ta: 'நண்பகல்',
    mood: { en: 'Solar zenith & peak effort', ta: 'உச்சி வெயில் & செயல்' },
  },
  {
    id: 'erpaadu',
    hours: '14:00 – 18:00',
    en: 'Erpaadu (Afternoon)',
    ta: 'எற்பாடு',
    mood: { en: 'Softening light & reflection', ta: 'தணியும் வெயில் & சிந்தனை' },
  },
  {
    id: 'maalai',
    hours: '18:00 – 22:00',
    en: 'Maalai (Twilight)',
    ta: 'மாலை',
    mood: { en: 'Brass lamps & family hearth', ta: 'விளக்கேற்றம் & குடும்பம்' },
  },
  {
    id: 'yaamam',
    hours: '22:00 – 02:00',
    en: 'Yaamam (Midnight)',
    ta: 'யாமம்',
    mood: { en: 'Deep rest & starry quiet', ta: 'ஆழ்ந்த ஓய்வு & விண்மீன்கள்' },
  },
] as const;

const PERUMPOLUDHU = [
  { en: 'Ila-venil (Spring)', ta: 'இளவேனில்', months: [0, 1] },
  { en: 'Mudhu-venil (High Summer)', ta: 'முதுவேனில்', months: [2, 3] },
  { en: 'Kaar (Monsoon)', ta: 'கார் காலம்', months: [4, 5] },
  { en: 'Koodhir (Cool Autumn)', ta: 'கூதிர் காலம்', months: [6, 7] },
  { en: 'Mun-pani (Early Mist)', ta: 'முன்பனி', months: [8, 9] },
  { en: 'Pin-pani (Late Dew)', ta: 'பின்பனி', months: [10, 11] },
] as const;

/** Interactive Sangam 6-Season, 6-Day-Period & 60-Tamil-Year Explorer. */
export function SangamTimeWheel({ locale }: { locale: Locale }) {
  const feedback = useFeedback();
  const [mode, setMode] = useState<'seasons' | 'day' | 'years'>('seasons');
  const isTa = locale === 'ta';

  return (
    <KuduFrame crown className="space-y-6 bg-surface/95 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            {isTa ? 'சங்கத் தமிழ் காலக் களஞ்சியம்' : 'Interactive Sangam Time Atlas'}
          </p>
          <h3 className="font-display text-2xl text-ink">
            {isTa ? 'அறுபருவம் · சிறுபொழுது · 60 ஆண்டுகள்' : 'Six Seasons · Six Hours · 60 Years'}
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['seasons', isTa ? '6 பெரும்பொழுது' : '6 Seasons'],
              ['day', isTa ? '6 சிறுபொழுது' : '6 Day Hours'],
              ['years', isTa ? '60 ஆண்டுகள்' : '60 Years'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                feedback.play('tick');
              }}
              className={cn(
                'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                mode === id
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-bg/60 text-ink-soft hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'seasons' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PERUMPOLUDHU.map((s) => {
            const m1 = TAMIL_MONTHS[s.months[0]]!;
            const m2 = TAMIL_MONTHS[s.months[1]]!;
            return (
              <div key={s.en} className="space-y-1.5 border border-line bg-bg/55 p-4">
                <p className="font-display text-lg text-gold-bright">{isTa ? s.ta : s.en}</p>
                <p className="font-tamil-serif text-sm text-ink">
                  {pick(m1.name, locale)} · {pick(m2.name, locale)}
                </p>
                <p className="text-xs text-ink-soft">{pick(m1.highlight, locale)}</p>
              </div>
            );
          })}
        </div>
      )}

      {mode === 'day' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SIRUPOZHUDHU.map((p) => (
            <div key={p.id} className="space-y-1.5 border border-line bg-bg/55 p-4">
              <p className="font-mono text-[0.68rem] text-gold">{p.hours}</p>
              <p className="font-display text-lg text-ink">{isTa ? p.ta : p.en}</p>
              <p className="text-xs text-ink-soft">{pick(p.mood, locale)}</p>
            </div>
          ))}
        </div>
      )}

      {mode === 'years' && (
        <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto overscroll-contain pr-1 text-xs sm:grid-cols-3 lg:grid-cols-4">
          {TAMIL_60_YEARS.map((yr, idx) => {
            const is2026 = yr.en === 'Parabhava';
            return (
              <div
                key={yr.en}
                className={cn(
                  'border px-3 py-2',
                  is2026
                    ? 'border-gold bg-gold/18 text-gold-bright'
                    : 'border-line bg-bg/55 text-ink-soft',
                )}
              >
                <span className="mr-1.5 font-mono text-[0.64rem] opacity-70">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-medium text-ink">{pick(yr, locale)}</span>
                {is2026 && (
                  <span className="ml-1.5 font-mono text-[0.6rem] text-gold-bright uppercase">
                    2026
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </KuduFrame>
  );
}

const TEN_PORUTHAMS = [
  {
    n: 1,
    en: 'Dhinam',
    ta: 'தினம்',
    tier: 'key',
    q: { en: 'Daily health, calm rhythm & everyday ease', ta: 'அன்றாட நலன் மற்றும் மன அமைதி' },
  },
  {
    n: 2,
    en: 'Ganam',
    ta: 'கணம்',
    tier: 'key',
    q: { en: 'Temperament harmony (Deva, Manushya, Rakshasa)', ta: 'குண இயல்புகளின் இணக்கம்' },
  },
  {
    n: 3,
    en: 'Mahendram',
    ta: 'மகேந்திரம்',
    tier: 'support',
    q: { en: 'Shared abundance & family flourishing', ta: 'குடும்ப வளம் மற்றும் சந்ததி நலம்' },
  },
  {
    n: 4,
    en: 'Stree Dheergam',
    ta: 'ஸ்திரீ தீர்க்கம்',
    tier: 'support',
    q: { en: 'Sustained prosperity & mutual protection', ta: 'நீடித்த மகிழ்ச்சி மற்றும் செல்வம்' },
  },
  {
    n: 5,
    en: 'Yoni',
    ta: 'யோனி',
    tier: 'key',
    q: { en: 'Instinctual warmth, affection & closeness', ta: 'இயல்பான அன்பும் நெருக்கமும்' },
  },
  {
    n: 6,
    en: 'Rasi',
    ta: 'ராசி',
    tier: 'essential',
    q: { en: 'Emotional wavelength between both Moon signs', ta: 'இரு சந்திர ராசிகளின் மன ஒற்றுமை' },
  },
  {
    n: 7,
    en: 'Rasiyathipathi',
    ta: 'ராசியதிபதி',
    tier: 'essential',
    q: {
      en: 'Whether the two Moon-sign lords are allies (Natpu)',
      ta: 'இரு ராசி அதிபதிகளின் கிரக நட்பு',
    },
  },
  {
    n: 8,
    en: 'Vasyam',
    ta: 'வசியம்',
    tier: 'support',
    q: { en: 'Natural fondness & effortless understanding', ta: 'இயல்பான ஈர்ப்பும் புரிதலும்' },
  },
  {
    n: 9,
    en: 'Rajju',
    ta: 'ரஜ்ஜு',
    tier: 'essential',
    q: {
      en: 'Complementary life-path rhythm across five zones',
      ta: 'வாழ்க்கைப் பயணத்தின் உறுதியும் சமநிலையும்',
    },
  },
  {
    n: 10,
    en: 'Vedhai',
    ta: 'வேதை',
    tier: 'key',
    q: {
      en: 'Checking that the two birth stars do not form a clash pair',
      ta: 'குறிப்பிட்ட நட்சத்திர முரண் இல்லாமை',
    },
  },
] as const;

/** Interactive 10-Porutham Cultural Guide Explorer. */
export function PoruthamGuideWidget({ locale }: { locale: Locale }) {
  const feedback = useFeedback();
  const [tier, setTier] = useState<'all' | 'essential' | 'key'>('all');
  const isTa = locale === 'ta';
  const filtered = TEN_PORUTHAMS.filter((p) => (tier === 'all' ? true : p.tier === tier));

  return (
    <KuduFrame crown className="space-y-6 bg-surface/95 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            {isTa ? 'தசப் பொருத்த வழிகாட்டி' : 'Interactive Dasa Porutham Guide'}
          </p>
          <h3 className="font-display text-2xl text-ink">
            {isTa
              ? 'பத்துப் பொருத்தங்களும் அவற்றின் நோக்கமும்'
              : 'The Ten Pillars & Their Traditional Weight'}
          </h3>
        </div>

        <div className="flex gap-1.5">
          {(
            [
              ['all', isTa ? 'அனைத்தும் (10)' : 'All 10'],
              ['essential', isTa ? 'மிக முக்கியம் (3)' : 'Core 3'],
              ['key', isTa ? 'முக்கியம் (4)' : 'Key 4'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTier(id);
                feedback.play('tick');
              }}
              className={cn(
                'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                tier === id
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-bg/60 text-ink-soft hover:text-ink',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((p) => (
          <div
            key={p.en}
            className={cn(
              'space-y-1.5 border p-4',
              p.tier === 'essential' ? 'border-gold/55 bg-gold/8' : 'border-line bg-bg/55',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-lg text-ink">
                <span className="mr-2 font-mono text-xs text-gold">
                  {String(p.n).padStart(2, '0')}
                </span>
                {isTa ? `${p.ta} (${p.en})` : `${p.en} · ${p.ta}`}
              </p>
              {p.tier === 'essential' && (
                <span className="font-mono text-[0.62rem] tracking-wider text-gold-bright uppercase">
                  {isTa ? 'முதன்மை' : 'Core'}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-ink-soft">{pick(p.q, locale)}</p>
          </div>
        ))}
      </div>
    </KuduFrame>
  );
}

/** Dispatches the matching live interactive lab widget for a given lesson slug (if any). */
export function LessonInteractiveLab({ slug, locale }: { slug: string; locale: Locale }) {
  if (slug === 'graha-friendships') return <GrahaFriendshipMatrix locale={locale} />;
  if (slug === 'varga-divisional-charts') return <VargaLensWidget locale={locale} />;
  if (slug === 'sixty-tamil-years-and-seasons') return <SangamTimeWheel locale={locale} />;
  if (slug === 'thirumana-porutham') return <PoruthamGuideWidget locale={locale} />;
  return null;
}

export const INTERACTIVE_LESSON_SLUGS = new Set([
  'graha-friendships',
  'varga-divisional-charts',
  'sixty-tamil-years-and-seasons',
  'thirumana-porutham',
]);
