/**
 * Per-graha atmospheric colour worlds (ADR 0001).
 *
 * Keeps the base Sacred Observatory Cinema granite/brass discipline while allowing
 * hero scenes, graha pages, and numerology reveals to shift the whole sanctum's
 * light and backdrop to each graha's traditional hue.
 */
export type GrahaWorldId =
  'suriyan' | 'chandran' | 'sevvai' | 'budhan' | 'guru' | 'sukran' | 'sani' | 'rahu' | 'kethu';

export interface GrahaWorld {
  readonly id: GrahaWorldId;
  /** Deep sanctum ground tint for full-bleed sections. */
  readonly bg: string;
  /** Atmospheric radial aura behind the planet. */
  readonly glow: string;
  /** Primary highlight colour for borders, numerals, and active pills. */
  readonly accent: string;
  /** Warm/cool rim tone for text and dividers inside the world. */
  readonly rim: string;
}

export const GRAHA_WORLDS: Readonly<Record<GrahaWorldId, GrahaWorld>> = {
  suriyan: {
    id: 'suriyan',
    bg: '#180d07',
    glow: 'rgb(255 138 42 / 0.34)',
    accent: '#ff9b38',
    rim: '#ffd59a',
  },
  chandran: {
    id: 'chandran',
    bg: '#0d1118',
    glow: 'rgb(196 212 238 / 0.26)',
    accent: '#d8e0ef',
    rim: '#f1f5fc',
  },
  sevvai: {
    id: 'sevvai',
    bg: '#1b0b09',
    glow: 'rgb(218 72 44 / 0.34)',
    accent: '#e25838',
    rim: '#ffb99f',
  },
  budhan: {
    id: 'budhan',
    bg: '#091512',
    glow: 'rgb(69 154 128 / 0.32)',
    accent: '#55a88d',
    rim: '#b6e6d6',
  },
  guru: {
    id: 'guru',
    bg: '#161108',
    glow: 'rgb(235 190 88 / 0.34)',
    accent: '#efc563',
    rim: '#faecc2',
  },
  sukran: {
    id: 'sukran',
    bg: '#171012',
    glow: 'rgb(240 194 184 / 0.28)',
    accent: '#f0c8c0',
    rim: '#fcebe6',
  },
  sani: {
    id: 'sani',
    bg: '#0a0c17',
    glow: 'rgb(108 124 212 / 0.32)',
    accent: '#7b8bd8',
    rim: '#cad3f7',
  },
  rahu: {
    id: 'rahu',
    bg: '#0b0916',
    glow: 'rgb(155 140 236 / 0.32)',
    accent: '#a594f0',
    rim: '#ddd6fc',
  },
  kethu: {
    id: 'kethu',
    bg: '#17080a',
    glow: 'rgb(202 54 54 / 0.34)',
    accent: '#d64545',
    rim: '#f5b0b0',
  },
};

/** CSS custom properties for scoping a section or card to one graha's atmosphere. */
export function grahaWorldStyle(id: GrahaWorldId): Record<string, string> {
  const world = GRAHA_WORLDS[id];
  return {
    '--graha': world.accent,
    '--graha-bg': world.bg,
    '--graha-glow': world.glow,
    '--graha-rim': world.rim,
  };
}
