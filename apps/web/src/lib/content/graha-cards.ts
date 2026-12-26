import { GRAHAS, getGraha } from '@naazhi/content';
import type { GrahaId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';

/** The few fields a client component needs about a graha, already in the page's language. */
export interface GrahaCard {
  id: GrahaId;
  number: number;
  name: string;
  /** The other language's name: Tamil script on English pages, English on Tamil pages. */
  alt: string;
  /** Tamil script name, always available for monumental carved backdrops. */
  tamil: string;
  english: string;
  epithet: string;
  summary: string;
  weekday: string | null;
  glyph: string;
  color: string;
}

export function grahaCard(id: GrahaId, locale: Locale): GrahaCard {
  const g = getGraha(id);
  return {
    id: g.id,
    number: g.number,
    name: pick(g.name, locale),
    alt: locale === 'ta' ? g.name.en : g.name.ta,
    tamil: g.name.ta,
    english: g.name.en,
    epithet: pick(g.epithet, locale),
    summary: pick(g.summary, locale),
    weekday: g.weekday ? pick(g.weekday, locale) : null,
    glyph: g.glyph,
    color: g.visual.base,
  };
}

/** All nine, in weekday order (the order of the content files). */
export function grahaCards(locale: Locale): GrahaCard[] {
  return GRAHAS.map((g) => grahaCard(g.id, locale));
}
