import {
  createRegistry,
  type GrahaId,
  type NakshatraId,
  type RasiId,
  type RootNumber,
} from '@naazhi/core';
// Content lives in ../content as YAML and Markdown. `scripts/generate.mjs` validates it and
// writes ./generated, which runs on install and before every build, dev, typecheck and test.
import { GRAHAS } from './generated/grahas';
import { ELEMENT_LABEL, GANA_LABEL, MODALITY_LABEL } from './generated/labels';
import { LESSONS } from './generated/lessons';
import { NAKSHATRAS } from './generated/nakshatras';
import { NUMBERS } from './generated/numbers';
import { RASIS } from './generated/rasis';
import { PHASES } from './generated/roadmap';
import type {
  GrahaContent,
  Lesson,
  NakshatraContent,
  NumberContent,
  Phase,
  RasiContent,
} from './types';

export * from './types';
export { GRAHAS, NAKSHATRAS, NUMBERS, RASIS, LESSONS, PHASES };
export { ELEMENT_LABEL, MODALITY_LABEL, GANA_LABEL };

const grahaRegistry = createRegistry(GRAHAS);
const rasiRegistry = createRegistry(RASIS);
const nakshatraRegistry = createRegistry(NAKSHATRAS);
const lessonRegistry = createRegistry(LESSONS.map((l) => ({ ...l, id: l.slug })));

export const getGraha = (id: GrahaId): GrahaContent => grahaRegistry.get(id);
export const findGraha = (id: string): GrahaContent | undefined => grahaRegistry.find(id);
export const getRasi = (id: RasiId): RasiContent => rasiRegistry.get(id);
export const getNakshatra = (id: NakshatraId): NakshatraContent => nakshatraRegistry.get(id);
export const getNumber = (n: RootNumber): NumberContent => NUMBERS[n - 1]!;
export const findLesson = (slug: string): Lesson | undefined => lessonRegistry.find(slug);

/** Roadmap phases in order. */
export const getPhases = (): readonly Phase[] => PHASES;
