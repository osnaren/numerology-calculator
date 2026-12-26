'use client';

import { useAudio } from '@naazhi/audio/react';
import { computeNaazhigai, sirupozhudhuFromNaazhigai, type NaazhigaiReading } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import {
  getLenis,
  gsap,
  Magnetic,
  ScrollTrigger,
  SplitText,
  useGSAP,
  useReducedMotion,
} from '@naazhi/motion';
import {
  detectViewportProfile,
  resolvePose,
  supportsWebGL,
  useDirectorStore,
  useStage,
} from '@naazhi/three';
import {
  AdhishthanaRule,
  buttonClasses,
  cn,
  Container,
  GRAHA_WORLDS,
  KOLAM_PRESETS,
  KuduFrame,
  SikkuKolam,
} from '@naazhi/ui';
import { ArrowRight, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

const DirectorView = dynamic(() => import('@naazhi/three/director'), { ssr: false });
const noopSubscribe = () => () => {};
const TICKS_60 = Array.from({ length: 60 }, (_, i) => i);
const STARS_27 = Array.from({ length: 27 }, (_, i) => i);
const HOUSE_NUMS = ['௧', '௨', '௩', '௪', '௫', '௬', '௭', '௮', '௯', '௧௦', '௧௧', '௧௨'] as const;

/**
 * Continuous Scroll-Driven 3D Choreography spanning Acts I & II + Contained 2.5D Brass Dial in Act III.
 *
 * - Act I (Radiant Living Surya): Opens directly on our near-photographic 3D GLSL Sun framed
 *   inside a delicate 60-Naazhigai brass ring, with subtle pointer parallax and an interactive
 *   8-pattern Tamil Kolam gallery strip.
 * - Act I → Act II Seamless Glide: Surya NEVER fades out or pops — the exact same persistent
 *   3D Sun glides continuously into Act II, rotating gently and smoothly morphing through all
 *   9 Grahas as you scroll while shifting the sanctum's Per-Graha Colour World.
 * - Clean Sleep Before Act III: The 3D DirectorView fades to 0 and unmounts cleanly as Act II
 *   exits, guaranteeing ZERO 3D bleed onto Act III or Act IV's Panai Olai chart.
 * - Act III (Madras 1869 · Thirukanitham): Contained, Retina-sharp engraved Nachiarkoil brass
 *   60-Naazhigai × 27-Nakshatra × 12-Rasi observatory dial + animated Copper Naazhi Vattil water
 *   bowl turning smoothly with scroll and manual scrub.
 */
export function CelestialScrollJourney({ grahas }: { grahas: readonly GrahaCard[] }) {
  const t = useTranslations('home');
  const a1 = useTranslations('home.acts.act1');
  const a2 = useTranslations('home.acts.act2');
  const a3 = useTranslations('home.acts.act3');
  const nt = useTranslations('naazhigai');
  const locale = useLocale();
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const audio = useAudio();

  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);
  const stageReady = useStage((s) => s.ready);
  const directorCapable = webgl && stageReady && !reduced;

  const containerRef = useRef<HTMLDivElement>(null);
  const act1Ref = useRef<HTMLElement>(null);
  const act2Ref = useRef<HTMLElement>(null);
  const act3Ref = useRef<HTMLElement>(null);
  const act2TriggerRef = useRef<ScrollTrigger | null>(null);

  const [directorInZone, setDirectorInZone] = useState(true);
  const [grahaIdx, setGrahaIdx] = useState(0);
  const [kolamIdx, setKolamIdx] = useState(0);
  const [naazhigai, setNaazhigai] = useState(14);
  const [liveReading, setLiveReading] = useState<NaazhigaiReading | null>(null);

  const lastGrahaIdxRef = useRef(0);
  const lastWaterBucketRef = useRef(2);

  const directorLive = directorCapable && directorInZone;
  const activeGraha = grahas[grahaIdx] ?? grahas[0]!;
  const activeWorld = GRAHA_WORLDS[activeGraha.id];
  const activeKolam = KOLAM_PRESETS[kolamIdx]!;
  const period = sirupozhudhuFromNaazhigai(naazhigai);

  // Live Tamil Naazhigai clock for Act I header badge
  useEffect(() => {
    const refresh = () => setLiveReading(computeNaazhigai(new Date()));
    refresh();
    const id = window.setInterval(refresh, 8000);
    return () => window.clearInterval(id);
  }, []);

  // Gentle pointer parallax on desktop for the persistent 3D Graha
  useEffect(() => {
    if (!directorCapable) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      useDirectorStore.getState().setTarget({ pointerX: x, pointerY: y });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [directorCapable]);

  // Activate/deactivate the shared WebGL DirectorScene cleanly on mount/unmount
  useEffect(() => {
    const store = useDirectorStore.getState();
    store.setReducedMotion(reduced);
    if (!directorCapable) {
      store.deactivate();
      return;
    }

    const profile = detectViewportProfile(window.innerWidth, window.innerHeight);
    const heroPose = resolvePose(
      {
        desktop: { grahaX: 1.18, grahaY: -0.05, grahaScale: 1.04, cameraZ: 7.6 },
        phone: { grahaX: 0, grahaY: 0.94, grahaScale: 0.76, cameraZ: 8.6 },
        shortPhone: { grahaX: 0, grahaY: 0.82, grahaScale: 0.68, cameraZ: 8.8 },
      },
      profile,
    );

    store.activate({
      ...heroPose,
      grahaOpacity: 1,
      grahaYaw: 0,
      grahaPitch: 0,
      motesOpacity: 0.65,
    });
    store.setGraha('suriyan', GRAHA_WORLDS.suriyan.rim);

    return () => {
      useDirectorStore.getState().deactivate();
    };
  }, [directorCapable, reduced]);

  // Master GSAP ScrollTrigger choreography across Acts I, II, and III
  useGSAP(
    () => {
      if (reduced || !act1Ref.current || !act2Ref.current || !act3Ref.current) return;

      const profile = detectViewportProfile(window.innerWidth, window.innerHeight);
      const isDesktop = profile === 'desktop';

      // Initial entrance for Act I typography
      gsap.from('[data-act1-fade]', {
        y: 18,
        opacity: 0,
        duration: 0.95,
        delay: 0.15,
        stagger: 0.075,
        ease: 'expo.out',
      });

      // -----------------------------------------------------------------------
      // ACT I -> ACT II: Continuous Persistent Surya Glide (zero fade-out/pop!)
      // -----------------------------------------------------------------------
      ScrollTrigger.create({
        trigger: act1Ref.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onEnter: () => setDirectorInZone(true),
        onEnterBack: () => {
          setDirectorInZone(true);
          setGrahaIdx(0);
          lastGrahaIdxRef.current = 0;
          useDirectorStore.getState().setGraha('suriyan', GRAHA_WORLDS.suriyan.rim);
        },
        onUpdate: (self) => {
          const p = self.progress;
          if (!useDirectorStore.getState().active) return;

          // Keep Surya at full opacity, gliding subtly from Act I pose into Act II pose
          useDirectorStore.getState().setTarget({
            grahaOpacity: 1,
            grahaX: isDesktop ? 1.18 - p * 0.04 : 0,
            grahaY: isDesktop ? -0.05 + p * 0.05 : 0.94,
            grahaZ: p * 0.16,
            grahaScale: isDesktop ? 1.04 + p * 0.06 : 0.76,
            grahaYaw: p * 0.7,
            grahaPitch: p * 0.05,
            motesOpacity: 0.65,
          });
        },
      });

      // -----------------------------------------------------------------------
      // ACT II: Pinned 3D Planet Orbit, Rotation & Smooth 9-Graha Crossfade Morph
      // -----------------------------------------------------------------------
      act2TriggerRef.current = ScrollTrigger.create({
        trigger: act2Ref.current,
        start: 'top top',
        end: isDesktop ? '+=2500' : '+=1700',
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onEnter: () => setDirectorInZone(true),
        onEnterBack: () => setDirectorInZone(true),
        onUpdate: (self) => {
          const p = self.progress;
          // Distribute all 9 grahas evenly over 0..0.88 so the final 12% cleanly fades out before Act III
          const storyP = Math.min(0.999, p / 0.88);
          const nextIdx = Math.min(grahas.length - 1, Math.floor(storyP * grahas.length));

          if (nextIdx !== lastGrahaIdxRef.current) {
            lastGrahaIdxRef.current = nextIdx;
            setGrahaIdx(nextIdx);
            const g = grahas[nextIdx]!;
            useDirectorStore.getState().setGraha(g.id, GRAHA_WORLDS[g.id].rim);
            feedback.play('tick', { pitch: (nextIdx % 5) * 2 });
          }

          if (!useDirectorStore.getState().active) return;

          // Fade cleanly to 0 between p = 0.86 and p = 0.98 BEFORE Act II unpins into Act III!
          const exitFade = p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.12) : 1;
          const lightAngle = -0.75 + storyP * Math.PI * 1.5;

          useDirectorStore.getState().setTarget({
            grahaOpacity: exitFade,
            grahaX: isDesktop ? 1.14 + Math.sin(storyP * Math.PI * 2) * 0.2 : 0,
            grahaY: isDesktop
              ? Math.cos(storyP * Math.PI * 2) * 0.15 + (1 - exitFade) * 0.45
              : 0.92 + (1 - exitFade) * 0.4,
            grahaZ: Math.sin(storyP * Math.PI) * 0.28,
            grahaScale: (isDesktop ? 1.1 : 0.76) * (0.88 + 0.12 * exitFade),
            grahaYaw: 0.7 + storyP * Math.PI * 4.5,
            grahaPitch: Math.sin(storyP * Math.PI * 2) * 0.08,
            lightX: Math.cos(lightAngle) * 8,
            lightY: 2.8 + Math.sin(storyP * Math.PI * 2) * 1.8,
            lightZ: 6.8,
            lightIntensity: 3.3,
            motesOpacity: 0.6 * exitFade,
          });
        },
        onLeave: () => {
          // Strict guarantee: 3D Director sleeps completely past Act II (never bleeds into Act III/IV)
          useDirectorStore.getState().snapRig({ grahaOpacity: 0, motesOpacity: 0 });
          setDirectorInZone(false);
        },
        onLeaveBack: () => {
          setDirectorInZone(true);
          setGrahaIdx(0);
          lastGrahaIdxRef.current = 0;
          useDirectorStore.getState().setGraha('suriyan', GRAHA_WORLDS.suriyan.rim);
        },
      });

      // -----------------------------------------------------------------------
      // ACT III: Contained 2.5D Engraved Brass Thirukanitham Dial Scrub
      // -----------------------------------------------------------------------
      ScrollTrigger.create({
        trigger: act3Ref.current,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 0.4,
        onUpdate: (self) => {
          const nextNaazhi = Math.max(1, Math.min(60, Math.round(1 + self.progress * 59)));
          setNaazhigai(nextNaazhi);
          const bucket = Math.floor(nextNaazhi / 10);
          if (bucket !== lastWaterBucketRef.current) {
            lastWaterBucketRef.current = bucket;
            feedback.play('waterDrop', { pitch: (bucket % 5) * 2 });
          }
        },
      });
    },
    { scope: containerRef, dependencies: [reduced, grahas.length] },
  );

  // Jump cleanly to any specific graha beat inside the pinned Act II timeline
  const jumpToGraha = (idx: number) => {
    setGrahaIdx(idx);
    lastGrahaIdxRef.current = idx;
    const g = grahas[idx]!;
    useDirectorStore.getState().setGraha(g.id, GRAHA_WORLDS[g.id].rim);
    feedback.play('tap');

    const st = act2TriggerRef.current;
    if (st && !reduced) {
      const targetProgress = ((idx + 0.35) / grahas.length) * 0.88;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      const lenis = getLenis();
      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.9 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }
  };

  const toggleSound = async () => {
    if (audio.enabled) {
      audio.disable();
    } else {
      await audio.enable();
      audio.setScene('temple');
      feedback.play('flameCatch');
    }
  };

  const cycleKolam = () => {
    setKolamIdx((i) => (i + 1) % KOLAM_PRESETS.length);
    feedback.play('kolamDraw');
  };

  const angleDeg = ((naazhigai - 1) / 60) * 360;
  const daylight = Math.max(0, Math.sin((naazhigai / 60) * Math.PI * 1.12));
  const bowlFillPct = Math.round(((naazhigai % 10) / 10) * 72 + 18);

  const clockDisplay = liveReading
    ? locale === 'ta'
      ? `${toTamilNumerals(liveReading.naazhigai)} ${nt('unit')} · ${nt(`sirupozhudhu.${liveReading.sirupozhudhu}`)}`
      : `${toTamilNumerals(liveReading.naazhigai)} · ${liveReading.naazhigai} / 60 ${nt('unit')} · ${nt(`sirupozhudhu.${liveReading.sirupozhudhu}`)}`
    : nt('live');

  return (
    <div ref={containerRef} className="relative">
      {directorLive && <DirectorView />}

      {/* =====================================================================
          ACT I — RADIANT LIVING SURYA & LIVE NAAZHIGAI THRESHOLD
         ===================================================================== */}
      <section
        id="act-1"
        ref={act1Ref}
        className="relative overflow-hidden pt-24 pb-20 sm:pt-28 lg:min-h-[100svh] lg:pb-20"
        style={{
          background:
            'radial-gradient(ellipse 74% 64% at 70% 48%, rgb(255 138 42 / 0.19), var(--nz-bg) 72%)',
        }}
      >
        <div
          aria-hidden
          className="pulli-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_56%_at_60%_48%,black_15%,transparent_78%)] opacity-40"
        />
        {!reduced && (
          <div
            aria-hidden
            className="pillar-shadows pointer-events-none absolute -inset-16 opacity-34"
          />
        )}

        {/* Monumental stone-carved Tamil backdrop layered behind Surya */}
        <p
          aria-hidden
          className="stone-carved pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 font-tamil-serif text-[clamp(8rem,25vw,24rem)] leading-none whitespace-nowrap select-none"
        >
          நாழி
        </p>

        <Container
          size="wide"
          className="relative z-[2] grid items-center gap-10 lg:min-h-[calc(100svh-8.5rem)] lg:grid-cols-12"
        >
          {/* Left lane: Live Naazhigai pill, Copy, CTAs, & Interactive Kolam Strip */}
          <div className="order-2 space-y-7 lg:order-1 lg:col-span-6 lg:pr-6">
            <div data-act1-fade className="flex flex-wrap items-center gap-3">
              <Link
                href="/today"
                className="chola-bevel-sm inline-flex items-center gap-2.5 border border-line-strong bg-surface/80 px-3.5 py-1.5 font-mono text-[0.7rem] tracking-[0.14em] text-ink-soft uppercase transition-colors hover:border-gold lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case"
              >
                <span className="size-1.5 rotate-45 bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]" />
                <span className="text-gold-bright">{clockDisplay}</span>
              </Link>

              <button
                type="button"
                onClick={toggleSound}
                className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-line bg-surface/65 px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-gold hover:text-gold-bright"
              >
                {audio.enabled ? (
                  <Volume2 className="size-3.5 text-gold-bright" aria-hidden />
                ) : (
                  <VolumeX className="size-3.5 text-muted" aria-hidden />
                )}
                {audio.enabled ? a1('soundActive') : a1('enterSound')}
              </button>
            </div>

            <h1 className="font-display text-[clamp(3rem,6.4vw,6.6rem)] leading-[0.94] tracking-[-0.025em] text-balance text-ink lang-ta:text-[clamp(2rem,3.6vw,3.6rem)] lang-ta:leading-[1.24]">
              <SplitText text={t('title')} by="words" immediate delay={0.12} lang={locale} />
            </h1>

            <p
              data-act1-fade
              className="max-w-xl text-[1.06rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.15rem]"
            >
              {t('lead')}
            </p>

            <p
              data-act1-fade
              className="max-w-lg border-t border-line/80 pt-4 text-sm leading-relaxed text-muted"
            >
              {a1('heritageNote')}
            </p>

            <div data-act1-fade className="flex flex-wrap items-center gap-3.5 pt-1">
              <Magnetic>
                <Link
                  href="/today"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                  onClick={() => feedback.play('tap')}
                >
                  {nt('live')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Magnetic>
              <Link
                href="/numerology"
                className={buttonClasses({ variant: 'kolam', size: 'lg' })}
                onClick={() => feedback.play('tap')}
              >
                {t('ctaPrimary')}
              </Link>
            </div>

            {/* Interactive Dawn Threshold Kolam Showcase (8 authentic Tamil patterns with smooth draw) */}
            <button
              type="button"
              data-act1-fade
              onClick={cycleKolam}
              className="group chola-bevel-sm flex w-full max-w-md cursor-pointer items-center gap-4 border border-line bg-surface/80 px-4 py-3 text-left transition-[border-color,background-color,transform] duration-200 hover:border-gold/70 hover:bg-surface-strong active:scale-[0.99]"
            >
              <div className="size-14 shrink-0">
                <SikkuKolam
                  pattern={activeKolam.options.pattern}
                  size={activeKolam.options.size}
                  seed={activeKolam.options.seed}
                  kaaviAccent
                  strokeWidth={1.6}
                  className="size-full text-kolam"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[0.62rem] tracking-[0.18em] text-gold uppercase">
                  {toTamilNumerals(kolamIdx + 1)} / {toTamilNumerals(KOLAM_PRESETS.length)} · KOLAM
                </p>
                <p className="mt-0.5 truncate font-display text-lg text-ink">
                  {locale === 'ta' ? activeKolam.nameTa : activeKolam.nameEn}{' '}
                  <span className="font-tamil-serif text-sm text-muted">
                    · {locale === 'ta' ? activeKolam.nameEn : activeKolam.nameTa}
                  </span>
                </p>
              </div>
              <RefreshCw
                className="size-4 shrink-0 text-gold/70 transition-transform duration-500 group-hover:rotate-90 group-hover:text-gold-bright"
                aria-hidden
              />
            </button>
          </div>

          {/* Right lane (top on phones): Clear Frame for the Live 3D WebGL Surya */}
          <div className="order-1 mx-auto w-full max-w-[min(76vw,21rem)] lg:order-2 lg:col-span-6 lg:max-w-[30rem]">
            <div className="relative mx-auto aspect-square w-full select-none">
              <svg
                viewBox="0 0 400 400"
                fill="none"
                aria-hidden
                className="pointer-events-none absolute inset-0 size-full text-gold/65"
              >
                <g
                  className={
                    reduced ? undefined : 'origin-center animate-[spin_210s_linear_infinite]'
                  }
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="192"
                    stroke="currentColor"
                    strokeOpacity="0.4"
                    strokeWidth="0.9"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="172"
                    stroke="currentColor"
                    strokeOpacity="0.2"
                    strokeWidth="0.6"
                    strokeDasharray="2 6"
                  />
                  {TICKS_60.map((i) => {
                    const major = i % 5 === 0;
                    return (
                      <line
                        key={i}
                        x1="200"
                        y1="8"
                        x2="200"
                        y2={major ? 22 : 14}
                        stroke="currentColor"
                        strokeOpacity={major ? 0.75 : 0.28}
                        strokeWidth={major ? 1.25 : 0.7}
                        transform={`rotate(${i * 6} 200 200)`}
                      />
                    );
                  })}
                </g>
              </svg>

              {/* High-res baked Surya portrait stands in seamlessly before WebGL boots or on reduced motion */}
              <div
                className={cn(
                  'absolute inset-[10%] flex items-center justify-center transition-opacity duration-700',
                  directorLive ? 'pointer-events-none opacity-0' : 'opacity-100',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static pre-baked portrait */}
                <img
                  src="/portraits/suriyan.webp"
                  alt="Surya"
                  className="size-full object-contain"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          ACT II — THE NINE LIGHTS (PINNED SCROLL-DRIVEN 3D PLANET MORPH FLIGHT)
         ===================================================================== */}
      <section
        id="act-2"
        ref={act2Ref}
        className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-16 transition-[background] duration-500 sm:py-20"
        style={{
          background: `radial-gradient(ellipse 68% 68% at 72% 50%, ${activeWorld.glow}, ${activeWorld.bg} 72%)`,
        }}
      >
        <p
          aria-hidden
          key={`carved-${activeGraha.id}`}
          className="stone-carved pointer-events-none absolute top-1/2 right-4 z-0 -translate-y-1/2 font-tamil-serif text-[clamp(5.5rem,18vw,17rem)] leading-none whitespace-nowrap select-none"
        >
          {activeGraha.tamil}
        </p>

        <Container size="wide" className="relative z-[2] space-y-10">
          <AdhishthanaRule numeral={a2('numeral')} label={a2('eyebrow')} />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left lane: Editorial Story + Active Scroll-Morphing Graha Card */}
            <div className="order-2 space-y-6 lg:order-1 lg:col-span-6">
              <div className="space-y-3">
                <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.75rem,3.4vw,3rem)] lang-ta:leading-[1.22]">
                  {a2('title')}
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
                  {a2('body')}
                </p>
              </div>

              <div
                key={activeGraha.id}
                className="min-h-[11.5rem] animate-[fade-up_380ms_cubic-bezier(0.23,1,0.32,1)_both] space-y-3 border-t pt-5"
                style={{
                  borderColor: `color-mix(in oklab, ${activeWorld.accent} 45%, transparent)`,
                }}
              >
                <p
                  className="font-mono text-xs tracking-[0.18em] uppercase lang-ta:font-sans lang-ta:normal-case"
                  style={{ color: activeWorld.rim }}
                >
                  {toTamilNumerals(activeGraha.number)} / 09 · {activeGraha.weekday ?? t('shadow')}
                </p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="font-display text-4xl text-ink sm:text-5xl">{activeGraha.name}</h3>
                  <span className="font-tamil-serif text-xl text-gold-bright/90">
                    {activeGraha.alt}
                  </span>
                  <span className="glyph text-2xl" style={{ color: activeWorld.accent }}>
                    {activeGraha.glyph}
                  </span>
                </div>
                <p className="max-w-md font-display text-xl text-ink/90 italic lang-ta:not-italic">
                  {activeGraha.epithet}
                </p>
                <p className="max-w-lg text-sm leading-relaxed text-ink-soft">
                  {activeGraha.summary}
                </p>
              </div>

              {/* 9 Graha Jump Pills */}
              <div role="tablist" aria-label={a2('eyebrow')} className="flex flex-wrap gap-1.5">
                {grahas.map((g, i) => {
                  const gw = GRAHA_WORLDS[g.id];
                  const isOn = i === grahaIdx;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      onClick={() => jumpToGraha(i)}
                      className={cn(
                        'chola-bevel-sm inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-[border-color,background-color,color,transform] duration-200 active:scale-[0.96]',
                        isOn
                          ? 'bg-surface-strong text-ink'
                          : 'border-line bg-bg/45 text-ink-soft hover:border-line-strong hover:text-ink',
                      )}
                      style={isOn ? { borderColor: gw.accent } : undefined}
                    >
                      <span
                        aria-hidden
                        className="size-2 rounded-full"
                        style={{ backgroundColor: gw.accent }}
                      />
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href={`/grahas/${activeGraha.id}`}
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a2('stepIn', { graha: activeGraha.name })}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="/grahas"
                  className={buttonClasses({ variant: 'kolam', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a2('allNine')}
                </Link>
              </div>
            </div>

            {/* Right lane (top on phones): Clear Stage Window for the Flying 3D Director Planet */}
            <div className="order-1 mx-auto w-full max-w-[min(70vw,19rem)] lg:order-2 lg:col-span-6 lg:max-w-[30rem]">
              <div className="relative aspect-square">
                <div
                  className={cn(
                    'absolute inset-[10%] flex items-center justify-center transition-opacity duration-700',
                    directorLive ? 'pointer-events-none opacity-0' : 'opacity-100',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static pre-baked portrait */}
                  <img
                    src={`/portraits/${activeGraha.id}.webp`}
                    alt={activeGraha.name}
                    className="size-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          ACT III — MEASURE THE SKY (MADRAS 1869 · CONTAINED 2.5D ENGRAVED BRASS DIAL)
         ===================================================================== */}
      <section
        id="act-3"
        ref={act3Ref}
        className="relative overflow-hidden py-20 sm:py-28"
        style={{
          background: `radial-gradient(ellipse 66% 60% at ${(34 + daylight * 32).toFixed(0)}% 50%, rgb(201 150 66 / ${(0.07 + daylight * 0.12).toFixed(2)}), var(--nz-bg-deep) 74%)`,
        }}
      >
        <Container size="wide" className="relative z-[2] space-y-12">
          <AdhishthanaRule numeral={a3('numeral')} label={a3('eyebrow')} />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left lane: Contained, Retina-Sharp Engraved Nachiarkoil Brass 60-Naazhigai Instrument */}
            <div className="mx-auto w-full max-w-[min(90vw,28rem)] lg:col-span-6 lg:max-w-[31rem]">
              <KuduFrame crown className="bg-surface/80 p-5 sm:p-8">
                <svg
                  viewBox="0 0 400 400"
                  fill="none"
                  role="img"
                  aria-label={a3('scrubLabel')}
                  className="h-auto w-full select-none"
                >
                  <defs>
                    <linearGradient id="act3BrassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fff3d4" />
                      <stop offset="38%" stopColor="#edc46e" />
                      <stop offset="72%" stopColor="#c99642" />
                      <stop offset="100%" stopColor="#5e3914" />
                    </linearGradient>
                    <radialGradient id="act3CopperGrad" cx="40%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#e59a6a" />
                      <stop offset="55%" stopColor="#9f4e2a" />
                      <stop offset="100%" stopColor="#261108" />
                    </radialGradient>
                    <clipPath id="act3WaterClip">
                      <circle cx="200" cy="200" r="56" />
                    </clipPath>
                  </defs>

                  {/* Outer 60-Naazhigai Engraved Brass Ring (turns smoothly with scroll & slider) */}
                  <g
                    style={{
                      transformOrigin: '200px 200px',
                      transform: `rotate(${-angleDeg}deg)`,
                      transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <circle
                      cx="200"
                      cy="200"
                      r="184"
                      stroke="url(#act3BrassGrad)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="200"
                      cy="200"
                      r="168"
                      stroke="url(#act3BrassGrad)"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    {TICKS_60.map((i) => {
                      const major = i % 5 === 0;
                      return (
                        <line
                          key={i}
                          x1="200"
                          y1="18"
                          x2="200"
                          y2={major ? 34 : 25}
                          stroke={major ? '#edc46e' : '#c99642'}
                          strokeOpacity={major ? 0.92 : 0.42}
                          strokeWidth={major ? 1.7 : 0.85}
                          transform={`rotate(${i * 6} 200 200)`}
                        />
                      );
                    })}
                    {HOUSE_NUMS.map((num, i) => {
                      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                      return (
                        <text
                          key={num}
                          x={(200 + Math.cos(a) * 147).toFixed(2)}
                          y={(200 + Math.sin(a) * 147).toFixed(2)}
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

                  {/* Middle 27-Nakshatra Star Ring */}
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
                      strokeOpacity="0.4"
                      strokeWidth="1"
                    />
                    {STARS_27.map((i) => {
                      const a = (i / 27) * Math.PI * 2 - Math.PI / 2;
                      return (
                        <circle
                          key={i}
                          cx={(200 + Math.cos(a) * 118).toFixed(2)}
                          cy={(200 + Math.sin(a) * 118).toFixed(2)}
                          r={i % 3 === 0 ? 2.3 : 1.4}
                          fill="#f5d58c"
                        />
                      );
                    })}
                  </g>

                  {/* Fixed zenith kumkum pointer */}
                  <path d="M200 4 L206 16 L194 16 Z" fill="var(--nz-kungumam)" />

                  {/* Central Copper Naazhi Vattil Water Bowl with animated fill level */}
                  <circle
                    cx="200"
                    cy="200"
                    r="62"
                    fill="url(#act3CopperGrad)"
                    stroke="#edc46e"
                    strokeWidth="1.4"
                  />
                  <rect
                    x="140"
                    y={258 - (bowlFillPct / 100) * 112}
                    width="120"
                    height="120"
                    fill="var(--nz-patina)"
                    fillOpacity="0.42"
                    clipPath="url(#act3WaterClip)"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="52"
                    fill="none"
                    stroke="#edc46e"
                    strokeOpacity="0.32"
                    strokeWidth="0.9"
                    strokeDasharray="3 5"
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

                {/* Interactive Naazhigai Scrub Bar */}
                <div className="mt-5 space-y-2 border-t border-line pt-4">
                  <div className="flex items-center justify-between gap-3 text-xs text-ink-soft">
                    <span className="font-mono tracking-[0.14em] uppercase lang-ta:font-sans lang-ta:normal-case">
                      {a3('dialHint', {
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
                    aria-label={a3('scrubLabel')}
                    onChange={(e) => setNaazhigai(Number(e.target.value))}
                    className="h-1.5 w-full cursor-ew-resize accent-gold"
                  />
                </div>
              </KuduFrame>
            </div>

            {/* Right lane: Madras 1869 Thirukanitham Story */}
            <div className="space-y-7 lg:col-span-6">
              <h2 className="font-display text-[clamp(2.3rem,4.8vw,4.4rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.1rem)] lang-ta:leading-[1.22]">
                {a3('title')}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-pretty text-ink-soft sm:text-lg">
                {a3('body')}
              </p>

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
                  href="/today"
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {nt('live')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="/learn/history-of-tamil-astrology"
                  className={buttonClasses({ variant: 'kolam', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a3('historyCta')}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
