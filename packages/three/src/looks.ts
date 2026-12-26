import type { GrahaId } from '@naazhi/core';

/** How each graha is drawn. Textures live in apps/web/public/textures/planets (see tools/planet-textures). */
export type GrahaLook =
  | { kind: 'sun' }
  | { kind: 'eclipse' }
  | {
      kind: 'body';
      map: string;
      bump?: string;
      bumpScale?: number;
      /** Multiplies the surface colour (Kethu's blood moon reuses the Moon). */
      tint?: string;
      roughness?: number;
      /** Radians per second of spin. */
      spin: number;
      /** Axial tilt in radians. */
      tilt: number;
      /** Lean toward the viewer in radians (shows the rings open). */
      pitch?: number;
      atmosphere?: { color: string; power: number; intensity: number };
      /** Colour of the key light (the Sun, or Earth-reddened light for an eclipse). */
      light?: string;
      lightIntensity?: number;
      ring?: string;
    };

const T = '/textures/planets/';

export const GRAHA_LOOKS: Readonly<Record<GrahaId, GrahaLook>> = {
  suriyan: { kind: 'sun' },
  chandran: {
    kind: 'body',
    map: `${T}moon.webp`,
    bump: `${T}moon-height.webp`,
    bumpScale: 2.2,
    spin: 0.025,
    tilt: 0.03,
  },
  sevvai: {
    kind: 'body',
    map: `${T}mars.webp`,
    bump: `${T}mars-height.webp`,
    bumpScale: 1.6,
    spin: 0.05,
    tilt: 0.44,
    atmosphere: { color: '#ff9a6b', power: 3.2, intensity: 0.55 },
  },
  budhan: {
    kind: 'body',
    map: `${T}mercury.webp`,
    bump: `${T}mercury-height.webp`,
    bumpScale: 2,
    spin: 0.03,
    tilt: 0.01,
  },
  guru: {
    kind: 'body',
    map: `${T}jupiter.webp`,
    spin: 0.07,
    tilt: 0.05,
    roughness: 1,
    atmosphere: { color: '#f3dfc0', power: 2.6, intensity: 0.35 },
  },
  sukran: {
    kind: 'body',
    map: `${T}venus.webp`,
    spin: 0.012,
    tilt: 0.05,
    roughness: 1,
    atmosphere: { color: '#ffe9b8', power: 3, intensity: 0.4 },
  },
  sani: {
    kind: 'body',
    map: `${T}saturn.webp`,
    ring: `${T}saturn-ring.webp`,
    spin: 0.06,
    tilt: 0.38,
    pitch: -0.44,
    roughness: 1,
    atmosphere: { color: '#f1dcae', power: 3, intensity: 0.25 },
  },
  rahu: { kind: 'eclipse' },
  kethu: {
    kind: 'body',
    map: `${T}moon.webp`,
    bump: `${T}moon-height.webp`,
    bumpScale: 0.7,
    tint: '#f7c9a2',
    light: '#ff9358',
    lightIntensity: 2.2,
    spin: 0.02,
    tilt: 0.03,
    atmosphere: { color: '#5ad6cc', power: 4, intensity: 0.3 },
  },
};

/** Radius, in body radii, that a view must fit: the corona, the rings or just the globe. */
export function frameRadius(id: GrahaId): number {
  const look = GRAHA_LOOKS[id];
  if (look.kind === 'sun') return 1.75;
  if (look.kind === 'eclipse') return 1.9;
  if (look.ring) return 2.3;
  return 1.08;
}

/** Every texture, so pages can warm the cache ahead of a reveal. */
export const ALL_TEXTURES: readonly string[] = Array.from(
  new Set(
    Object.values(GRAHA_LOOKS).flatMap((l) =>
      l.kind === 'body' ? [l.map, l.bump, l.ring].filter((x): x is string => !!x) : [],
    ),
  ),
);
