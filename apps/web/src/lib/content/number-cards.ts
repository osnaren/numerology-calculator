import { NUMBERS } from '@naazhi/content';
import type { GrahaId, RootNumber } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';

/** What a root number means, already in the page's language, for client components. */
export interface NumberCard {
  n: RootNumber;
  graha: GrahaId;
  title: string;
  summary: string;
  keywords: readonly string[];
  strengths: readonly string[];
  challenges: readonly string[];
  reading: readonly string[];
}

export function numberCards(locale: Locale): NumberCard[] {
  return NUMBERS.map((x) => ({
    n: x.n,
    graha: x.graha,
    title: pick(x.title, locale),
    summary: pick(x.summary, locale),
    keywords: pick(x.keywords, locale),
    strengths: pick(x.strengths, locale),
    challenges: pick(x.challenges, locale),
    reading: pick(x.reading, locale),
  }));
}
