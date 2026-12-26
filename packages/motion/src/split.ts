/**
 * Split text into grapheme clusters, safe for Tamil: a consonant with its vowel sign or pulli
 * stays one unit (கா, க்), so animating letters never breaks a syllable apart.
 */
export function graphemes(text: string, locale?: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export function words(text: string): string[] {
  return text.split(/(\s+)/).filter((w) => w.length > 0);
}
