/**
 * Scene registry. Adding a scene = one module + one line here (and the name in
 * `AmbientScene`). `silence` has no bed: the previous one simply fades out.
 */
import type { AudioGraph } from '../graph/create-graph';
import type { AmbientScene } from '../types';
import type { Bed } from './bed';
import { startCosmos } from './cosmos';
import { startFocus } from './focus';
import { startHamsadhwani, startKalyani, startMohanam } from './raga';
import { startTemple } from './temple';

export type SceneStarter = (graph: AudioGraph, fadeIn: number) => Bed;

export const SCENES: Readonly<Record<Exclude<AmbientScene, 'silence'>, SceneStarter>> = {
  cosmos: startCosmos,
  mohanam: startMohanam,
  kalyani: startKalyani,
  hamsadhwani: startHamsadhwani,
  temple: startTemple,
  focus: startFocus,
};

export const AMBIENT_SCENES: readonly AmbientScene[] = [
  'cosmos',
  'mohanam',
  'kalyani',
  'hamsadhwani',
  'temple',
  'focus',
  'silence',
];

export interface SoundscapeTrackInfo {
  readonly id: Exclude<AmbientScene, 'silence'>;
  readonly nameEn: string;
  readonly nameTa: string;
  readonly moodEn: string;
  readonly moodTa: string;
}

/** Bilingual metadata catalog for the Naazhi Carnatic & Ethereal Soundscape Player. */
export const SOUNDSCAPE_TRACKS: readonly SoundscapeTrackInfo[] = [
  {
    id: 'mohanam',
    nameEn: 'Mohanam Dawn',
    nameTa: 'மோகனம் · வைகறை',
    moodEn: 'Breathy flute & veena · Pentatonic bliss',
    moodTa: 'புல்லாங்குழல் & வீணை · அமைதி',
  },
  {
    id: 'kalyani',
    nameEn: 'Kalyani Starlight',
    nameTa: 'கல்யாணி · விண்மீன்',
    moodEn: 'Luminous celestial shimmer & harmonics',
    moodTa: 'வானொலி இழைவு & நாதம்',
  },
  {
    id: 'hamsadhwani',
    nameEn: 'Hamsadhwani Glow',
    nameTa: 'ஹம்சத்வனி · மங்களம்',
    moodEn: 'Auspicious morning veena phrases',
    moodTa: 'மங்களகரமான வீணை நாதம்',
  },
  {
    id: 'temple',
    nameEn: 'Sanctum Temple',
    nameTa: 'கருவறை · கோவில்',
    moodEn: 'Stone-hall tanpura & distant bronze bell',
    moodTa: 'தம்புரா & தூரத்துக் கோவில் மணி',
  },
  {
    id: 'cosmos',
    nameEn: 'Cosmic Tanpura',
    nameTa: 'ஆகாயம் · தம்புரா',
    moodEn: 'Beatless Sa–Pa drone & starlight chimes',
    moodTa: 'ஆகாயத் தம்புரா & நட்சத்திர ஒலி',
  },
  {
    id: 'focus',
    nameEn: 'Deep Olai Study',
    nameTa: 'ஓலை · தியானம்',
    moodEn: 'Quiet low velvet drone for reading',
    moodTa: 'வாசிப்பிற்கான அமைதியான நாதம்',
  },
];

export function isAmbientScene(value: unknown): value is AmbientScene {
  return typeof value === 'string' && (AMBIENT_SCENES as readonly string[]).includes(value);
}

/** Start the bed for `scene`, or return null for silence. */
export function startScene(graph: AudioGraph, scene: AmbientScene, fadeIn: number): Bed | null {
  return scene === 'silence' ? null : SCENES[scene](graph, fadeIn);
}

export type { Bed } from './bed';
