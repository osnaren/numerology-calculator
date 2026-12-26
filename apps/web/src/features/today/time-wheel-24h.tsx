'use client';

import type { DailyPanchangam } from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { cn } from '@naazhi/ui';
import { useMemo, useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

interface WheelSlice {
  readonly id: string;
  readonly label: string;
  readonly startMin: number;
  readonly endMin: number;
  readonly color: string;
  readonly rangeText: string;
  readonly radius: number;
}

function minutesInZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).formatToParts(date);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}

function fmtTime(date: Date, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
}

/** SVG arc path on a 24-hour clock (00:00 at top, 06:00 right, 12:00 bottom, 18:00 left). */
function describeArc(cx: number, cy: number, r: number, startMin: number, endMin: number): string {
  const a0 = (startMin / 1440) * Math.PI * 2 - Math.PI / 2;
  const a1 = (endMin / 1440) * Math.PI * 2 - Math.PI / 2;
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const largeArc = endMin - startMin > 720 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/**
 * Interactive 24-Hour Engraved Brass Time Wheel for /today.
 * Plots Daylight, Rahu Kalam, Yamagandam, Gulikai, Nalla Neram, Abhijit Muhurtham, and a live
 * "NOW" golden needle. Tapping any arc inspects its exact time window cleanly inside the wheel
 * centre with 0.00px layout shift!
 */
export function TimeWheel24h({
  panchangam,
  timeZone,
  locale,
  now,
  labels,
}: {
  panchangam: DailyPanchangam;
  timeZone: string;
  locale: Locale;
  now: Date;
  labels: {
    rahuKalam: string;
    yamagandam: string;
    gulikai: string;
    nallaNeram: string;
    abhijit: string;
    tapHint: string;
  };
}) {
  const feedback = useFeedback();
  const [selectedId, setSelectedId] = useState<string>('rahu');

  const sunriseMin = minutesInZone(panchangam.kalams.sunrise, timeZone);
  const sunsetMin = minutesInZone(panchangam.kalams.sunset, timeZone);
  const nowMin = minutesInZone(now, timeZone);

  const slices = useMemo<WheelSlice[]>(() => {
    const k = panchangam.kalams;
    const list: WheelSlice[] = [
      {
        id: 'rahu',
        label: labels.rahuKalam,
        startMin: minutesInZone(k.rahuKalam.start, timeZone),
        endMin: minutesInZone(k.rahuKalam.end, timeZone),
        color: '#df4530',
        rangeText: `${fmtTime(k.rahuKalam.start, timeZone, locale)} – ${fmtTime(k.rahuKalam.end, timeZone, locale)}`,
        radius: 148,
      },
      {
        id: 'yama',
        label: labels.yamagandam,
        startMin: minutesInZone(k.yamagandam.start, timeZone),
        endMin: minutesInZone(k.yamagandam.end, timeZone),
        color: '#e6a83e',
        rangeText: `${fmtTime(k.yamagandam.start, timeZone, locale)} – ${fmtTime(k.yamagandam.end, timeZone, locale)}`,
        radius: 148,
      },
      {
        id: 'gulikai',
        label: labels.gulikai,
        startMin: minutesInZone(k.gulikai.start, timeZone),
        endMin: minutesInZone(k.gulikai.end, timeZone),
        color: '#8e84e8',
        rangeText: `${fmtTime(k.gulikai.start, timeZone, locale)} – ${fmtTime(k.gulikai.end, timeZone, locale)}`,
        radius: 148,
      },
      {
        id: 'abhijit',
        label: labels.abhijit,
        startMin: minutesInZone(panchangam.abhijitMuhurtham.start, timeZone),
        endMin: minutesInZone(panchangam.abhijitMuhurtham.end, timeZone),
        color: '#f5d684',
        rangeText: `${fmtTime(panchangam.abhijitMuhurtham.start, timeZone, locale)} – ${fmtTime(panchangam.abhijitMuhurtham.end, timeZone, locale)}`,
        radius: 126,
      },
      ...k.nallaNeram.map((w, idx) => ({
        id: `nalla-${idx}`,
        label: labels.nallaNeram,
        startMin: minutesInZone(w.start, timeZone),
        endMin: minutesInZone(w.end, timeZone),
        color: '#4ea387',
        rangeText: `${fmtTime(w.start, timeZone, locale)} – ${fmtTime(w.end, timeZone, locale)}`,
        radius: 126,
      })),
    ];
    return list;
  }, [panchangam, timeZone, locale, labels]);

  const active = slices.find((s) => s.id === selectedId) ?? slices[0]!;
  const nowAngle = (nowMin / 1440) * Math.PI * 2 - Math.PI / 2;
  const nowX = 200 + Math.cos(nowAngle) * 164;
  const nowY = 200 + Math.sin(nowAngle) * 164;

  const hours = [0, 3, 6, 9, 12, 15, 18, 21];

  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-square w-full max-w-[23rem]">
        <svg viewBox="0 0 400 400" fill="none" className="size-full select-none">
          {/* Outer brass dial & hour ticks */}
          <circle
            cx="200"
            cy="200"
            r="184"
            stroke="var(--nz-gold)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          <circle
            cx="200"
            cy="200"
            r="164"
            stroke="var(--nz-gold)"
            strokeOpacity="0.16"
            strokeWidth="0.9"
          />
          <circle
            cx="200"
            cy="200"
            r="106"
            stroke="var(--nz-gold)"
            strokeOpacity="0.22"
            strokeWidth="0.9"
          />

          {/* Warm daylight arc from local Sunrise -> Sunset */}
          <path
            d={describeArc(200, 200, 164, sunriseMin, sunsetMin)}
            stroke="#edc46e"
            strokeOpacity="0.24"
            strokeWidth="12"
            strokeLinecap="butt"
          />

          {/* 24-hour markers */}
          {Array.from({ length: 24 }, (_, h) => {
            const major = h % 3 === 0;
            return (
              <line
                key={h}
                x1="200"
                y1="16"
                x2="200"
                y2={major ? '28' : '22'}
                stroke="var(--nz-gold)"
                strokeOpacity={major ? 0.65 : 0.28}
                strokeWidth={major ? 1.4 : 0.8}
                transform={`rotate(${h * 15} 200 200)`}
              />
            );
          })}

          {hours.map((h) => {
            const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
            return (
              <text
                key={h}
                x={(200 + Math.cos(a) * 192).toFixed(1)}
                y={(200 + Math.sin(a) * 192).toFixed(1)}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.5"
                fill="var(--nz-muted)"
                className="font-mono"
              >
                {String(h).padStart(2, '0')}
              </text>
            );
          })}

          {/* Interactive coloured Kalam & Nalla Neram arcs */}
          {slices.map((s) => {
            const isOn = s.id === active.id;
            return (
              <path
                key={s.id}
                d={describeArc(200, 200, s.radius, s.startMin, s.endMin)}
                stroke={s.color}
                strokeOpacity={isOn ? 1 : 0.72}
                strokeWidth={isOn ? 17 : 12}
                strokeLinecap="round"
                className="cursor-pointer transition-[stroke-width,stroke-opacity] duration-200"
                onClick={() => {
                  setSelectedId(s.id);
                  feedback.play('tick');
                }}
              />
            );
          })}

          {/* Live "NOW" golden needle */}
          <line
            x1="200"
            y1="200"
            x2={nowX.toFixed(1)}
            y2={nowY.toFixed(1)}
            stroke="#fff7e2"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <circle cx={nowX.toFixed(1)} cy={nowY.toFixed(1)} r="4" fill="#fff7e2" />
          <circle
            cx="200"
            cy="200"
            r="88"
            fill="var(--nz-bg-deep)"
            stroke="var(--nz-line-strong)"
          />
        </svg>

        {/* Locked-height central readout inside the brass dial */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-14 text-center">
          <span
            className="mb-1 inline-block size-2 rounded-full"
            style={{ backgroundColor: active.color }}
          />
          <p className="font-mono text-[0.64rem] tracking-[0.16em] text-gold-bright uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
            {active.label}
          </p>
          <p className="mt-1 font-display text-lg leading-tight text-ink sm:text-xl">
            {active.rangeText}
          </p>
          <p className="mt-1.5 text-[0.65rem] text-muted">{labels.tapHint}</p>
        </div>
      </div>

      {/* Clickable Legend Pills */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {slices.slice(0, 5).map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSelectedId(s.id);
              feedback.play('tick');
            }}
            className={cn(
              'chola-bevel-sm inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[0.72rem] transition-colors',
              active.id === s.id
                ? 'border-gold bg-surface-strong text-ink'
                : 'border-line bg-surface/70 text-ink-soft hover:border-line-strong',
            )}
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
