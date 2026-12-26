'use client';

import { getAudioEngine, SOUNDSCAPE_TRACKS, type AmbientScene } from '@naazhi/audio';
import { cn, IconButton } from '@naazhi/ui';
import { Music2, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { usePathname } from '@/i18n/navigation';
import { useSettings } from '@/lib/settings/store';

interface CustomAudioTrack {
  id: string;
  nameEn: string;
  nameTa: string;
  moodEn: string;
  moodTa: string;
  src: string;
}

/** Suggests a matching Carnatic / Sanctum soundscape mood for each section of Naazhi. */
function pageMoodForPath(pathname: string): Exclude<AmbientScene, 'silence'> {
  if (pathname.startsWith('/today') || pathname.startsWith('/calendar')) return 'hamsadhwani';
  if (pathname.startsWith('/numerology')) return 'mohanam';
  if (
    pathname.startsWith('/grahas') ||
    pathname.startsWith('/rasis') ||
    pathname.startsWith('/nakshatras') ||
    pathname.startsWith('/numbers')
  ) {
    return 'kalyani';
  }
  if (pathname.startsWith('/learn') || pathname.startsWith('/glossary')) return 'focus';
  if (pathname.startsWith('/roadmap') || pathname.startsWith('/tools')) return 'temple';
  return 'cosmos';
}

/**
 * Hybrid Carnatic & Ethereal Soundscape Player.
 *
 * Off by default until a user gesture enables audio. Offers 6 zero-latency generative Carnatic
 * Raga soundscapes (Mohanam, Kalyani, Hamsadhwani, Temple, Cosmos, Deep Olai) + automatic
 * per-page mood crossfading + drop-in `.mp3`/`.ogg` track playback via `/audio/tracks.json`.
 */
export function SoundToggle() {
  const t = useTranslations('controls');
  const locale = useLocale();
  const isTa = locale === 'ta';
  const pathname = usePathname();

  const sound = useSettings((s) => s.sound);
  const volume = useSettings((s) => s.volume);
  const setSound = useSettings((s) => s.setSound);
  const setVolume = useSettings((s) => s.setVolume);

  const [open, setOpen] = useState(false);
  const [autoMood, setAutoMood] = useState(true);
  const [activeScene, setActiveScene] = useState<Exclude<AmbientScene, 'silence'>>(() =>
    pageMoodForPath(pathname),
  );
  const [customTracks, setCustomTracks] = useState<CustomAudioTrack[]>([]);
  const [activeCustomId, setActiveCustomId] = useState<string | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);

  // Discover optional custom `.mp3`/`.ogg` tracks from `/audio/tracks.json`
  useEffect(() => {
    let alive = true;
    fetch('/audio/tracks.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: unknown) => {
        if (!alive || !Array.isArray(data)) return;
        const valid = data.filter(
          (item): item is CustomAudioTrack =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as CustomAudioTrack).id === 'string' &&
            typeof (item as CustomAudioTrack).src === 'string',
        );
        setCustomTracks(valid);
      })
      .catch(() => {
        // Optional manifest; procedural Carnatic ragas always work standalone.
      });
    return () => {
      alive = false;
    };
  }, []);

  // Keep HTMLAudioElement volume & playback synced when playing a custom recorded track
  useEffect(() => {
    const el = htmlAudioRef.current;
    if (!el) return;
    el.volume = Math.max(0, Math.min(1, volume));
    if (!sound || !activeCustomId) {
      el.pause();
    }
  }, [sound, volume, activeCustomId]);

  // Smoothly crossfade to page-matched Carnatic raga when navigating with Auto Mood enabled
  const recommendedMood = pageMoodForPath(pathname);
  useEffect(() => {
    if (!autoMood || activeCustomId) return;
    // Syncing external audio engine with route changes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveScene(recommendedMood);
    if (sound) {
      getAudioEngine().setScene(recommendedMood, 1.4);
    }
  }, [autoMood, activeCustomId, recommendedMood, sound]);

  const stopCustomAudio = () => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
    }
    setActiveCustomId(null);
  };

  const togglePlay = async () => {
    const engine = getAudioEngine();
    if (sound) {
      stopCustomAudio();
      engine.play('toggle');
      setSound(false);
    } else {
      await engine.enable();
      engine.setScene(activeScene, 0.9);
      engine.play('veenaPluck');
      setSound(true);
    }
  };

  const selectProceduralTrack = async (scene: Exclude<AmbientScene, 'silence'>) => {
    stopCustomAudio();
    setAutoMood(false);
    setActiveScene(scene);
    const engine = getAudioEngine();
    if (!sound) {
      await engine.enable();
      setSound(true);
    }
    engine.setScene(scene, 1.1);
    engine.play('veenaPluck');
  };

  const selectCustomTrack = async (track: CustomAudioTrack) => {
    setAutoMood(false);
    const engine = getAudioEngine();
    if (!sound) {
      await engine.enable();
      setSound(true);
    }
    // Silence procedural bed while custom `.mp3`/`.ogg` track plays
    engine.setScene('silence', 0.6);
    if (!htmlAudioRef.current) {
      const el = new Audio();
      el.loop = true;
      htmlAudioRef.current = el;
    }
    const el = htmlAudioRef.current;
    el.src = track.src;
    el.volume = Math.max(0, Math.min(1, volume));
    setActiveCustomId(track.id);
    try {
      await el.play();
    } catch {
      // Playback blocked or file missing; fall back gracefully
      setActiveCustomId(null);
    }
  };

  const currentTrackMeta =
    SOUNDSCAPE_TRACKS.find((tr) => tr.id === activeScene) ?? SOUNDSCAPE_TRACKS[0]!;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconButton label={sound ? t('soundOff') : t('soundOn')} active={sound || open}>
          {sound ? (
            <span aria-hidden className="flex h-4 items-end gap-[2.5px]">
              <span
                className="nz-eq-bar h-3.5 w-[2.5px] rounded-full bg-gold-bright"
                style={{ animationDelay: '0ms' }}
              />
              <span
                className="nz-eq-bar h-4 w-[2.5px] rounded-full bg-gold-bright"
                style={{ animationDelay: '240ms' }}
              />
              <span
                className="nz-eq-bar h-3 w-[2.5px] rounded-full bg-gold-bright"
                style={{ animationDelay: '480ms' }}
              />
            </span>
          ) : (
            <VolumeX className="size-4.5" />
          )}
        </IconButton>
      </PopoverTrigger>

      <PopoverContent aria-label={isTa ? 'இசை இயக்கி' : 'Naazhi Soundscape Player'}>
        {/* Player Header */}
        <div className="flex items-center justify-between border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <Music2 className="size-4 text-gold" aria-hidden />
            <span className="font-mono text-xs tracking-[0.18em] text-gold uppercase">
              {isTa ? 'நாத இசை · ராகம்' : 'Soundscapes'}
            </span>
          </div>
          <PopoverClose asChild>
            <IconButton label={t('soundOff')}>
              <X className="size-4" />
            </IconButton>
          </PopoverClose>
        </div>

        {/* Now Playing Strip + Play/Pause Button */}
        <div className="flex items-center justify-between gap-3 border border-line bg-bg/70 p-3">
          <div className="min-w-0">
            <p className="truncate font-display text-lg text-ink">
              {activeCustomId
                ? (customTracks.find((c) => c.id === activeCustomId)?.[
                    isTa ? 'nameTa' : 'nameEn'
                  ] ?? currentTrackMeta.nameEn)
                : isTa
                  ? currentTrackMeta.nameTa
                  : currentTrackMeta.nameEn}
            </p>
            <p className="truncate text-[0.7rem] text-ink-soft">
              {sound
                ? isTa
                  ? 'ஒலிக்கிறது'
                  : 'Playing live'
                : isTa
                  ? 'அமைதி (தொடங்க அழுத்தவும்)'
                  : 'Muted · Tap play to listen'}
            </p>
          </div>
          <button
            type="button"
            onClick={togglePlay}
            className="chola-bevel-sm inline-flex size-10 shrink-0 cursor-pointer items-center justify-center border border-gold/60 bg-gold/18 text-gold-bright transition-transform hover:bg-gold/28 active:scale-95"
            aria-label={sound ? t('soundOff') : t('soundOn')}
          >
            {sound ? <Pause className="size-4" /> : <Play className="size-4 translate-x-0.5" />}
          </button>
        </div>

        {/* Auto-Match Page Mood Toggle */}
        <button
          type="button"
          aria-pressed={autoMood}
          onClick={() => {
            const next = !autoMood;
            setAutoMood(next);
            if (next) {
              stopCustomAudio();
              setActiveScene(recommendedMood);
              if (sound) getAudioEngine().setScene(recommendedMood, 1.2);
            }
          }}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-xs transition-colors',
            autoMood
              ? 'border-gold/55 bg-gold/12 text-gold-bright'
              : 'border-line bg-bg/50 text-ink-soft hover:text-ink',
          )}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="size-3.5" aria-hidden />
            {isTa ? 'பக்கத்திற்கு ஏற்ப ராகம் மாற்று' : 'Auto-match page mood'}
          </span>
          <span className="font-mono text-[0.65rem] uppercase">{autoMood ? 'ON' : 'OFF'}</span>
        </button>

        {/* 6 Generative Carnatic & Sanctum Tracks */}
        <div className="max-h-52 space-y-1.5 overflow-y-auto overscroll-contain pr-0.5">
          {SOUNDSCAPE_TRACKS.map((track) => {
            const isSelected = !activeCustomId && activeScene === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectProceduralTrack(track.id)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-left transition-colors',
                  isSelected
                    ? 'border-gold bg-gold/15 text-ink'
                    : 'border-line/70 bg-bg/45 text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {isTa ? track.nameTa : track.nameEn}
                  </p>
                  <p className="truncate text-[0.68rem] text-muted">
                    {isTa ? track.moodTa : track.moodEn}
                  </p>
                </div>
                {isSelected && sound && (
                  <Volume2 className="size-3.5 shrink-0 text-gold-bright" aria-hidden />
                )}
              </button>
            );
          })}

          {/* Optional Drop-In Recorded `.mp3`/`.ogg` Tracks */}
          {customTracks.map((track) => {
            const isSelected = activeCustomId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectCustomTrack(track)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-left transition-colors',
                  isSelected
                    ? 'border-gold bg-gold/15 text-ink'
                    : 'border-line/70 bg-bg/45 text-ink-soft hover:border-line-strong hover:text-ink',
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {isTa ? track.nameTa : track.nameEn}
                  </p>
                  <p className="truncate text-[0.68rem] text-muted">
                    {isTa ? track.moodTa : track.moodEn}
                  </p>
                </div>
                {isSelected && sound && (
                  <Volume2 className="size-3.5 shrink-0 text-gold-bright" aria-hidden />
                )}
              </button>
            );
          })}
        </div>

        {/* Master Volume Slider */}
        <label className="block space-y-1.5 border-t border-line pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-ink-soft">{t('volume')}</span>
            <span className="font-mono text-[0.68rem] text-gold-bright">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full cursor-pointer accent-[var(--nz-gold)]"
          />
        </label>
      </PopoverContent>
    </Popover>
  );
}
