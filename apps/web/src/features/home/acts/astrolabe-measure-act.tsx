'use client';

import { sirupozhudhuFromNaazhigai } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import { AdhishthanaRule, buttonClasses, Container, KuduFrame } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

const RING_60 = Array.from({ length: 60 }, (_, i) => i);
const STARS_27 = Array.from({ length: 27 }, (_, i) => i);
const HOUSE_NUMS = ['௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯', '௧௦', '௧௧', '௧௨'] as const;

/**
 * Act III — Measure the Sky (Madras, 1869 · Thirukanitham).
 * Interactive 60-Naazhigai × 27-Nakshatra × 12-Rasi Nachiarkoil Brass Astrolabe.
 * Dragging the Naazhigai slider turns the brass rings, shifts the sunlight angle, and plays
 * soft copper water-drop ticks on each Sangam Sirupozhudhu transition.
 */
export function AstrolabeMeasureAct() {
  const t = useTranslations('home.acts.act3');
  const nt = useTranslations('naazhigai');
  const feedback = useFeedback();
  const [naazhigai, setNaazhigai] = useState(14);
  const lastBucket = useRef(Math.floor(14 / 5));

  const period = sirupozhudhuFromNaazhigai(naazhigai);
  const angleDeg = ((naazhigai - 1) / 60) * 360;
  // Sunlight warms around midday (naazhigai 12..24) and cools into indigo at night
  const daylight = Math.max(0, Math.sin((naazhigai / 60) * Math.PI * 1.15));

  const handleScrub = (val: number) => {
    setNaazhigai(val);
    const bucket = Math.floor(val / 5);
    if (bucket !== lastBucket.current) {
      lastBucket.current = bucket;
      feedback.play('waterDrop', { pitch: (bucket % 5) * 2 });
    }
  };

  return (
    <section
      className="relative overflow-hidden border-b border-line py-20 sm:py-28"
      style={{
        background: `radial-gradient(ellipse 66% 62% at ${(35 + daylight * 30).toFixed(0)}% 48%, rgb(201 150 66 / ${(0.08 + daylight * 0.14).toFixed(2)}), var(--nz-bg-deep) 74%)`,
      }}
    >
      <Container size="wide" className="relative z-[2] space-y-12">
        <AdhishthanaRule numeral={t('numeral')} label={t('eyebrow')} />

        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Gleaming Brass Astrolabe & Copper Naazhi Vattil */}
          <div className="mx-auto w-full max-w-[min(90vw,29rem)] lg:col-span-6 lg:max-w-[32rem]">
            <KuduFrame crown className="bg-surface/70 p-5 sm:p-8">
              <svg
                viewBox="0 0 400 400"
                fill="none"
                role="img"
                aria-label={t('scrubLabel')}
                className="h-auto w-full select-none"
              >
                <defs>
                  <linearGradient id="brassRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff3d4" />
                    <stop offset="38%" stopColor="#edc46e" />
                    <stop offset="72%" stopColor="#c99642" />
                    <stop offset="100%" stopColor="#5e3914" />
                  </linearGradient>
                  <radialGradient id="copperBowlGrad" cx="40%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#e59a6a" />
                    <stop offset="55%" stopColor="#9f4e2a" />
                    <stop offset="100%" stopColor="#2c130a" />
                  </radialGradient>
                </defs>

                {/* Outer 60-Naazhigai Brass Ring (rotates with user scrub!) */}
                <g
                  style={{
                    transformOrigin: '200px 200px',
                    transform: `rotate(${-angleDeg}deg)`,
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <circle cx="200" cy="200" r="184" stroke="url(#brassRingGrad)" strokeWidth="4" />
                  <circle
                    cx="200"
                    cy="200"
                    r="168"
                    stroke="url(#brassRingGrad)"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  {RING_60.map((i) => {
                    const major = i % 5 === 0;
                    return (
                      <line
                        key={i}
                        x1="200"
                        y1="18"
                        x2="200"
                        y2={major ? 34 : 26}
                        stroke={major ? '#edc46e' : '#c99642'}
                        strokeOpacity={major ? 0.95 : 0.45}
                        strokeWidth={major ? 1.8 : 0.9}
                        transform={`rotate(${i * 6} 200 200)`}
                      />
                    );
                  })}
                  {/* 12 Tamil numerals along the 12 Rasi segments */}
                  {HOUSE_NUMS.map((num, i) => {
                    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <text
                        key={num}
                        x={200 + Math.cos(a) * 146}
                        y={200 + Math.sin(a) * 146}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="11"
                        fill="#edc46e"
                        className="font-tamil-serif"
                      >
                        {num}
                      </text>
                    );
                  })}
                </g>

                {/* Middle 27-Nakshatra Star Ring (slow counter-rotation) */}
                <g
                  style={{
                    transformOrigin: '200px 200px',
                    transform: `rotate(${(angleDeg * 0.28).toFixed(1)}deg)`,
                    transition: 'transform 220ms ease-out',
                  }}
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="118"
                    stroke="#c99642"
                    strokeOpacity="0.42"
                    strokeWidth="1.1"
                  />
                  {STARS_27.map((i) => {
                    const a = (i / 27) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <circle
                        key={i}
                        cx={200 + Math.cos(a) * 118}
                        cy={200 + Math.sin(a) * 118}
                        r={i % 3 === 0 ? 2.4 : 1.5}
                        fill="#f5d58c"
                      />
                    );
                  })}
                </g>

                {/* Fixed zenith pointer triangle */}
                <path d="M200 4 L206 16 L194 16 Z" fill="var(--nz-kungumam)" />

                {/* Center: Perforated Copper Naazhi Vattil Water Bowl */}
                <circle
                  cx="200"
                  cy="200"
                  r="64"
                  fill="url(#copperBowlGrad)"
                  stroke="#edc46e"
                  strokeWidth="1.4"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="52"
                  fill="none"
                  stroke="#487366"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                <text
                  x="200"
                  y="194"
                  textAnchor="middle"
                  fill="#fff7e2"
                  fontSize="30"
                  className="font-tamil-serif"
                >
                  {toTamilNumerals(naazhigai)}
                </text>
                <text
                  x="200"
                  y="218"
                  textAnchor="middle"
                  fill="#edc46e"
                  fontSize="10.5"
                  className="font-mono uppercase"
                >
                  {naazhigai} / 60
                </text>
              </svg>

              {/* Interactive Naazhigai Scrub Slider */}
              <div className="mt-5 space-y-2 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
                  <span className="font-mono tracking-[0.14em] uppercase lang-ta:font-sans lang-ta:normal-case">
                    {t('dialHint', {
                      n: naazhigai,
                      period: nt(`sirupozhudhu.${period}`),
                    })}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={naazhigai}
                  aria-label={t('scrubLabel')}
                  onChange={(e) => handleScrub(Number(e.target.value))}
                  className="h-1.5 w-full cursor-ew-resize accent-gold"
                />
              </div>
            </KuduFrame>
          </div>

          {/* Right: 1869 Madras Thirukanitham Story */}
          <div className="space-y-7 lg:col-span-6">
            <h2 className="font-display text-[clamp(2.3rem,5vw,4.6rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.2rem)] lang-ta:leading-[1.22]">
              {t('title')}
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-pretty text-ink-soft sm:text-lg">
              {t('body')}
            </p>

            {/* Quick 3-metric craft ledger */}
            <dl className="grid grid-cols-3 border-y border-line py-5">
              <div className="space-y-1 pr-3">
                <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                  1 Naazhigai
                </dt>
                <dd className="font-display text-2xl text-gold-bright sm:text-3xl">24 min</dd>
              </div>
              <div className="space-y-1 border-x border-line px-3">
                <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                  1 Day
                </dt>
                <dd className="font-display text-2xl text-ink sm:text-3xl">60 · ௬௦</dd>
              </div>
              <div className="space-y-1 pl-3">
                <dt className="font-mono text-[0.65rem] tracking-[0.16em] text-muted uppercase">
                  Madras
                </dt>
                <dd className="font-display text-2xl text-ink sm:text-3xl">1869</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3.5">
              <Link
                href="/learn/history-of-tamil-astrology"
                className={buttonClasses({ variant: 'kolam', size: 'md' })}
                onClick={() => feedback.play('tap')}
              >
                {t('historyCta')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
