import type { GrahaId, Localized, NakshatraId, RasiId, RootNumber } from '@naazhi/core';

/** One of the nine grahas (navagraham). */
export interface GrahaContent {
  readonly id: GrahaId;
  /** Root number ruled by this graha in Indian numerology. */
  readonly number: RootNumber;
  /** Display name: English "Sun", Tamil "சூரியன்". */
  readonly name: Localized;
  /** Latin spelling of the Tamil name, e.g. "Suriyan". */
  readonly transliteration: string;
  /** Sanskrit name in Latin letters, e.g. "Surya". */
  readonly sanskrit: string;
  /** Astronomical glyph, e.g. "☉". Rahu ☊ and Kethu ☋. */
  readonly glyph: string;
  /** A short poetic title, e.g. "The light of the soul". */
  readonly epithet: Localized;
  /** One or two sentences for cards and meta descriptions (under 160 characters in English). */
  readonly summary: Localized;
  /** Two or three short paragraphs: the myth and the role in a chart. */
  readonly story: Localized<readonly string[]>;
  /** What the graha signifies (karakatvam), 4 to 7 short items. */
  readonly signifies: Localized<readonly string[]>;
  /** Ruling weekday, or null for Rahu and Kethu. */
  readonly weekday: Localized | null;
  readonly colour: Localized;
  readonly gem: Localized;
  readonly metal: Localized;
  /** Grain offered in navadhanyam. */
  readonly grain: Localized;
  readonly direction: Localized;
  /** Presiding deity (adhidevatai). */
  readonly deity: Localized;
  /** Natural benefic or malefic, in plain words. */
  readonly nature: Localized;
  readonly owns: readonly RasiId[];
  readonly exalted: RasiId | null;
  readonly debilitated: RasiId | null;
  /** Nakshatras this graha lords in the Vimshottari scheme. */
  readonly nakshatras: readonly NakshatraId[];
  /** Length of this graha's Vimshottari mahadasa in years. */
  readonly dasaYears: number;
  /** The Navagraha temple for this graha in Tamil Nadu. */
  readonly temple: {
    readonly name: Localized;
    readonly place: Localized;
    readonly note: Localized;
  };
  /** Colours for the 3D scene and UI accents (hex). */
  readonly visual: {
    readonly base: string;
    readonly glow: string;
  };
}

/** Meaning of a root number 1 to 9. */
export interface NumberContent {
  readonly n: RootNumber;
  readonly graha: GrahaId;
  /** e.g. "The leader". */
  readonly title: Localized;
  /** Under 160 characters in English. */
  readonly summary: Localized;
  readonly keywords: Localized<readonly string[]>;
  readonly strengths: Localized<readonly string[]>;
  readonly challenges: Localized<readonly string[]>;
  /** Two short paragraphs on how the number shows up in a person. */
  readonly reading: Localized<readonly string[]>;
  /** Numbers traditionally considered friendly to this one. */
  readonly friendly: readonly RootNumber[];
}

export type Element = 'fire' | 'earth' | 'air' | 'water';
export type Modality = 'movable' | 'fixed' | 'dual';

export interface RasiContent {
  readonly id: RasiId;
  /** 0 for Mesham to 11 for Meenam. */
  readonly index: number;
  readonly name: Localized;
  readonly transliteration: string;
  readonly sanskrit: string;
  /** Western sign with the same sidereal span, e.g. "Aries". */
  readonly western: string;
  readonly glyph: string;
  readonly symbol: Localized;
  readonly lord: GrahaId;
  readonly element: Element;
  readonly modality: Modality;
  readonly summary: Localized;
}

export type Gana = 'deva' | 'manushya' | 'rakshasa';

export interface NakshatraContent {
  readonly id: NakshatraId;
  /** 0 for Aswini to 26 for Revathi. */
  readonly index: number;
  readonly name: Localized;
  readonly transliteration: string;
  readonly sanskrit: string;
  /** Vimshottari lord. */
  readonly lord: GrahaId;
  readonly deity: Localized;
  readonly symbol: Localized;
  readonly gana: Gana;
  /** Yoni animal. */
  readonly yoni: Localized;
  /** Rasis the nakshatra spans, in order. */
  readonly rasis: readonly RasiId[];
  readonly summary: Localized;
}

export interface LessonSection {
  readonly heading: Localized;
  readonly body: Localized<readonly string[]>;
}

export interface Lesson {
  readonly slug: string;
  readonly order: number;
  readonly title: Localized;
  /** Under 160 characters in English. */
  readonly description: Localized;
  readonly minutes: number;
  readonly sections: readonly LessonSection[];
  /** Short questions and answers, used for an FAQ block and FAQPage structured data. */
  readonly faq: readonly { readonly q: Localized; readonly a: Localized }[];
}

/** Where a roadmap phase stands. */
export type PhaseStatus = 'live' | 'building' | 'planned';

/** One phase of the public roadmap. */
export interface Phase {
  readonly n: number;
  readonly status: PhaseStatus;
  readonly title: Localized;
  readonly summary: Localized;
}
