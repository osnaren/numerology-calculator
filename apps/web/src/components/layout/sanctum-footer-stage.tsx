'use client';

import type { GrahaId } from '@naazhi/core';
import { getLenis, useReducedMotion } from '@naazhi/motion';
import { GRAHA_WORLDS } from '@naazhi/ui';
import { ArrowUp, Pause, Play, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { CORRIDOR_KOLAMS, KolamFloorCanvas } from './kolam-floor-canvas';

const TAMIL_MONTH_MARQUEE = [
  { ta: 'சித்திரை', en: 'Chithirai' },
  { ta: 'வைகாசி', en: 'Vaikasi' },
  { ta: 'ஆனி', en: 'Aani' },
  { ta: 'ஆடி', en: 'Aadi' },
  { ta: 'ஆவணி', en: 'Aavani' },
  { ta: 'புரட்டாசி', en: 'Purattasi' },
  { ta: 'ஐப்பசி', en: 'Aippasi' },
  { ta: 'கார்த்திகை', en: 'Karthigai' },
  { ta: 'மார்கழி', en: 'Margazhi' },
  { ta: 'தை', en: 'Thai' },
  { ta: 'மாசி', en: 'Maasi' },
  { ta: 'பங்குனி', en: 'Panguni' },
] as const;

/**
 * Nine Grahas with distinct elliptical semi-axes (percent of stage width/height), orbital speeds
 * (radians/sec), tilt offsets, and visual sizes. Each genuinely revolves behind (z:1) and in front
 * of (z:4) the monumental `நாழி · Naazhi` wordmark.
 */
const ORBITING_GRAHAS: readonly {
  readonly id: GrahaId;
  readonly en: string;
  readonly ta: string;
  readonly rxPct: number;
  readonly ryPct: number;
  readonly speed: number;
  readonly phase: number;
  readonly size: number;
}[] = [
  {
    id: 'suriyan',
    en: 'Surya',
    ta: 'சூரியன்',
    rxPct: 24,
    ryPct: 20,
    speed: 0.24,
    phase: 0.3,
    size: 12,
  },
  {
    id: 'chandran',
    en: 'Chandra',
    ta: 'சந்திரன்',
    rxPct: 29,
    ryPct: 25,
    speed: 0.31,
    phase: 1.5,
    size: 9.5,
  },
  {
    id: 'sevvai',
    en: 'Sevvai',
    ta: 'செவ்வாய்',
    rxPct: 33,
    ryPct: 30,
    speed: 0.21,
    phase: 2.8,
    size: 9,
  },
  {
    id: 'budhan',
    en: 'Budha',
    ta: 'புதன்',
    rxPct: 36,
    ryPct: 33,
    speed: 0.36,
    phase: 4.1,
    size: 8.5,
  },
  { id: 'guru', en: 'Guru', ta: 'குரு', rxPct: 40, ryPct: 37, speed: 0.16, phase: 5.2, size: 13 },
  {
    id: 'sukran',
    en: 'Sukra',
    ta: 'சுக்கிரன்',
    rxPct: 42,
    ryPct: 40,
    speed: 0.26,
    phase: 0.9,
    size: 10,
  },
  { id: 'sani', en: 'Sani', ta: 'சனி', rxPct: 45, ryPct: 43, speed: 0.13, phase: 3.4, size: 11.5 },
  { id: 'rahu', en: 'Rahu', ta: 'ராகு', rxPct: 47, ryPct: 46, speed: -0.18, phase: 2.1, size: 9 },
  {
    id: 'kethu',
    en: 'Kethu',
    ta: 'கேது',
    rxPct: 47,
    ryPct: 46,
    speed: -0.18,
    phase: 5.24,
    size: 9,
  },
];

export function SanctumFooterStage({
  locale,
  skyLabel,
  backToTopLabel,
  kolamLabel,
  pauseMotionLabel,
  resumeMotionLabel,
}: {
  locale: 'en' | 'ta';
  skyLabel: string;
  backToTopLabel: string;
  kolamLabel: string;
  pauseMotionLabel: string;
  resumeMotionLabel: string;
}) {
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const stageRef = useRef<HTMLDivElement>(null);
  const planetRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const [hoveredGraha, setHoveredGraha] = useState<GrahaId | null>(null);
  const [kolamIdx, setKolamIdx] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);

  const hoveredInfo = ORBITING_GRAHAS.find((g) => g.id === hoveredGraha) ?? null;
  const activeCorridor = CORRIDOR_KOLAMS[kolamIdx % CORRIDOR_KOLAMS.length]!;
  const motionIsPaused = reduced || motionPaused;
  const hoveredRef = useRef<GrahaId | null>(null);
  useEffect(() => {
    hoveredRef.current = hoveredGraha;
  }, [hoveredGraha]);

  const nextKolam = useCallback(() => {
    setKolamIdx((i) => (i + 1) % CORRIDOR_KOLAMS.length);
  }, []);

  // True continuous 3D-projected elliptical orbital revolutions around the wordmark
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(stage);

    let elapsed = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const positionPlanets = (t: number) => {
      const rect = stage.getBoundingClientRect();
      const hw = rect.width * 0.5;
      const hh = rect.height * 0.5;

      for (let i = 0; i < ORBITING_GRAHAS.length; i++) {
        const el = planetRefs.current[i];
        if (!el) continue;
        const g = ORBITING_GRAHAS[i]!;
        const theta = g.phase + t * g.speed;
        const x = Math.cos(theta) * (hw * (g.rxPct / 50));
        const y = Math.sin(theta) * (hh * (g.ryPct / 50));
        // sin(theta) in -1..1 represents depth: -1 = far behind text, +1 = near in front of text
        const depth = Math.sin(theta);
        const isHovered = hoveredRef.current === g.id;
        const scale = isHovered ? 1.55 : 0.76 + (depth + 1) * 0.25;
        const opacity = isHovered ? 1 : 0.45 + (depth + 1) * 0.275;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = depth >= 0 || isHovered ? '4' : '1';
      }
    };

    positionPlanets(0);

    if (motionIsPaused) {
      return () => io.disconnect();
    }

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!inView) return;
      // Gently slow revolution while a visitor hovers a planet to inspect it
      elapsed += hoveredRef.current ? dt * 0.22 : dt;
      positionPlanets(elapsed);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [motionIsPaused]);

  const scrollTop = () => {
    feedback.play('whoosh');
    if (reduced) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.3 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative overflow-hidden border-t border-line bg-bg-deep">
      {/* 1. Continuous Looping 12 Tamil Solar Months Celestial Marquee */}
      <div
        aria-hidden
        className="relative overflow-hidden border-b border-line/70 bg-surface/35 py-3 select-none"
      >
        <div
          className={
            motionIsPaused
              ? 'flex flex-wrap justify-center gap-6 px-4'
              : 'animate-marquee-left flex w-max items-center gap-8'
          }
        >
          {[...TAMIL_MONTH_MARQUEE, ...(motionIsPaused ? [] : TAMIL_MONTH_MARQUEE)].map(
            (m, idx) => (
              <span
                key={`${m.en}-${idx}`}
                className="inline-flex items-center gap-3 text-xs whitespace-nowrap"
              >
                <span className="size-1 rotate-45 bg-kungumam" />
                <span className="font-tamil-serif text-sm text-gold-bright/90">{m.ta}</span>
                <span className="font-mono tracking-[0.18em] text-muted uppercase">{m.en}</span>
              </span>
            ),
          )}
        </div>
      </div>

      {/* 2. Orbital Sanctum Stage: 9 Revolving Grahas + Seamless Sculpted Wordmark */}
      <div
        className="relative flex flex-col items-center justify-between overflow-hidden pt-12 sm:pt-16"
        style={{
          background:
            'radial-gradient(ellipse 74% 62% at 50% 38%, rgb(201 150 66 / 0.14), #060504 72%)',
        }}
      >
        {!reduced && (
          <div className="relative z-[5] mb-3 flex w-full max-w-6xl justify-end px-4 sm:px-6">
            <button
              type="button"
              aria-pressed={motionPaused}
              onClick={() => {
                setMotionPaused((p) => !p);
                feedback.play('toggle');
              }}
              className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-line bg-bg/75 px-3 py-1.5 font-mono text-[0.65rem] tracking-[0.16em] text-ink-soft uppercase backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-bright lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case"
            >
              {motionPaused ? (
                <Play className="size-3" aria-hidden />
              ) : (
                <Pause className="size-3" aria-hidden />
              )}
              {motionPaused ? resumeMotionLabel : pauseMotionLabel}
            </button>
          </div>
        )}

        {/* True 3D Depth-Sorted Elliptical Orbital Stage */}
        <div
          ref={stageRef}
          className="relative flex min-h-[17rem] w-full max-w-6xl items-center justify-center px-4 sm:min-h-[21rem]"
        >
          {/* Delicate Golden Orbital Tracks */}
          <svg
            viewBox="0 0 1200 340"
            fill="none"
            className="pointer-events-none absolute inset-0 m-auto h-full w-full max-w-[74rem] overflow-visible"
            aria-hidden
          >
            <g stroke="var(--nz-gold)" strokeOpacity="0.14" strokeWidth="0.9">
              <ellipse cx="600" cy="170" rx="285" ry="68" />
              <ellipse cx="600" cy="170" rx="395" ry="102" strokeDasharray="3 6" />
              <ellipse cx="600" cy="170" rx="480" ry="126" />
              <ellipse
                cx="600"
                cy="170"
                rx="560"
                ry="152"
                strokeDasharray="2 7"
                strokeOpacity="0.1"
              />
            </g>
          </svg>

          {/* Revolving Interactive 9-Graha Orbs (pass behind z:1 & in front z:4 of wordmark!) */}
          {ORBITING_GRAHAS.map((g, idx) => {
            const world = GRAHA_WORLDS[g.id];
            return (
              <Link
                key={g.id}
                ref={(node) => {
                  planetRefs.current[idx] = node;
                }}
                href={`/grahas/${g.id}`}
                aria-label={locale === 'ta' ? g.ta : g.en}
                onMouseEnter={() => {
                  setHoveredGraha(g.id);
                  feedback.play('veenaPluck', { pitch: (idx % 5) * 2 });
                }}
                onMouseLeave={() => setHoveredGraha(null)}
                onFocus={() => setHoveredGraha(g.id)}
                onBlur={() => setHoveredGraha(null)}
                className="absolute top-1/2 left-1/2 -m-3 rounded-full p-2 will-change-transform focus-visible:outline-2"
              >
                <span
                  className="block rounded-full"
                  style={{
                    width: g.size,
                    height: g.size,
                    background: `radial-gradient(circle at 32% 32%, #fff8eb, ${world.accent} 65%, ${world.bg} 100%)`,
                    boxShadow: `0 0 16px ${world.accent}, 0 0 28px ${world.glow}`,
                  }}
                />
              </Link>
            );
          })}

          {/* 3D Spherical Planetary Alternating Wordmark (நாழி ↔ Naazhi on opposite hemispheres!) */}
          <div
            data-celestial-motion={motionIsPaused ? 'paused' : 'running'}
            className="sanctum-sphere-stage relative z-[2] flex flex-col items-center text-center select-none"
          >
            <p className="mb-3 font-mono text-[0.68rem] tracking-[0.26em] text-gold/85 uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
              {hoveredInfo ? `${hoveredInfo.ta} · ${hoveredInfo.en}` : skyLabel}
            </p>

            <div className="sanctum-sphere-rotor min-h-[5.5rem] min-w-[14rem] sm:min-h-[10.5rem] sm:min-w-[26rem]">
              <span
                lang="ta"
                className="sanctum-sphere-face sanctum-sphere-face-front font-tamil-serif text-[clamp(4.8rem,14vw,11.5rem)] leading-[0.94] font-semibold tracking-normal text-transparent"
              >
                நாழி
              </span>
              <span
                lang="en"
                className="sanctum-sphere-face sanctum-sphere-face-back font-display text-[clamp(4.2rem,12vw,10rem)] leading-[0.94] tracking-[-0.03em] text-transparent"
              >
                Naazhi
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Full-Width Corridor Kolam Switcher + Return to Dawn Crest */}
        <div className="relative z-[5] mt-6 flex flex-wrap items-center justify-center gap-4 px-4">
          <button
            type="button"
            onClick={() => {
              nextKolam();
              feedback.play('kolamDraw');
            }}
            className="group chola-bevel-sm inline-flex cursor-pointer items-center gap-3 border border-line-strong bg-bg/80 px-4 py-2 text-xs text-ink-soft backdrop-blur-sm transition-[border-color,color,transform] duration-200 hover:border-gold hover:text-gold-bright active:scale-[0.97]"
          >
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-bright"
            >
              <Sparkles className="size-3.5" />
            </span>
            <span className="text-left">
              <span className="block font-medium text-ink">
                {locale === 'ta' ? activeCorridor.nameTa : activeCorridor.nameEn}
              </span>
              <span className="block text-[0.68rem] text-muted">{kolamLabel}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={scrollTop}
            className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-gold/55 bg-gold/12 px-4 py-2.5 font-mono text-[0.7rem] tracking-[0.16em] text-gold-bright uppercase transition-[background-color,border-color,transform] duration-200 hover:border-gold-bright hover:bg-gold/22 active:scale-[0.96] lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case"
          >
            <ArrowUp className="size-3.5" aria-hidden />
            {backToTopLabel}
          </button>
        </div>

        {/* 3. Single Continuous Full-Width Living Corridor Kolam Canvas */}
        <KolamFloorCanvas
          corridorIndex={kolamIdx}
          paused={motionIsPaused}
          onCycleComplete={nextKolam}
        />
      </div>
    </div>
  );
}
