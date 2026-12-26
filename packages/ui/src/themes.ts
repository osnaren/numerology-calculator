/**
 * Themes are plain CSS variable sets keyed by `data-theme` on <html> (see styles/themes.css).
 * Adding a theme = one block of variables there plus one entry here.
 */
export const THEMES = [
  { id: 'night', scheme: 'dark', swatch: '#0c0a09', accent: '#edc46e' },
  { id: 'dawn', scheme: 'light', swatch: '#f1e6ce', accent: '#9a6918' },
  { id: 'temple', scheme: 'dark', swatch: '#140a07', accent: '#e4ad46' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];
export const DEFAULT_THEME: ThemeId = 'night';
export const THEME_IDS = THEMES.map((t) => t.id) as ThemeId[];
