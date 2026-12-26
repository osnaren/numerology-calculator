import { GRAHA_BY_NUMBER, GRAHA_IDS, LOCALES, NAKSHATRA_IDS, RASI_IDS } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import {
  ELEMENT_LABEL,
  GANA_LABEL,
  GRAHAS,
  LESSONS,
  MODALITY_LABEL,
  NAKSHATRAS,
  NUMBERS,
  PHASES,
  RASIS,
  findLesson,
  getPhases,
} from '../index';

/** Walk any content object and assert every Localized value is filled in every locale. */
function assertLocalized(value: unknown, path: string): void {
  if (value === null || typeof value !== 'object') return;
  const keys = Object.keys(value);
  const isLocalized = keys.length === LOCALES.length && LOCALES.every((l) => keys.includes(l));
  if (isLocalized) {
    for (const l of LOCALES) {
      const v = (value as Record<string, unknown>)[l];
      const empty = Array.isArray(v)
        ? v.length === 0 || v.some((s) => !String(s).trim())
        : !String(v).trim();
      expect(empty, `${path}.${l} is empty`).toBe(false);
    }
    return;
  }
  for (const k of keys) assertLocalized((value as Record<string, unknown>)[k], `${path}.${k}`);
}

describe('content completeness', () => {
  it('covers every graha, rasi and nakshatra in order', () => {
    expect(GRAHAS.map((g) => g.id)).toEqual([...GRAHA_IDS]);
    expect(RASIS.map((r) => r.id)).toEqual([...RASI_IDS]);
    expect(NAKSHATRAS.map((n) => n.id)).toEqual([...NAKSHATRA_IDS]);
    expect(NUMBERS.map((n) => n.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('fills every localized field in every language', () => {
    for (const g of GRAHAS) assertLocalized(g, g.id);
    for (const r of RASIS) assertLocalized(r, r.id);
    for (const n of NAKSHATRAS) assertLocalized(n, n.id);
    for (const n of NUMBERS) assertLocalized(n, `number-${n.n}`);
    for (const l of LESSONS) assertLocalized(l, l.slug);
    for (const p of PHASES) assertLocalized(p, `phase-${p.n}`);
    assertLocalized({ ELEMENT_LABEL, MODALITY_LABEL, GANA_LABEL }, 'labels');
  });

  it('keeps English summaries short enough for cards and meta descriptions', () => {
    const summaries = [
      ...GRAHAS.map((g) => g.summary.en),
      ...NUMBERS.map((n) => n.summary.en),
      ...RASIS.map((r) => r.summary.en),
      ...NAKSHATRAS.map((n) => n.summary.en),
      ...LESSONS.map((l) => l.description.en),
    ];
    for (const s of summaries) expect(s.length, s).toBeLessThanOrEqual(160);
  });

  it('lines translations up item by item', () => {
    const same = (v: Record<string, readonly unknown[]>, path: string) =>
      expect(
        LOCALES.map((l) => v[l]!.length),
        path,
      ).toEqual(LOCALES.map(() => v.en!.length));
    for (const g of GRAHAS) {
      same(g.story, `${g.id}.story`);
      same(g.signifies, `${g.id}.signifies`);
    }
    for (const n of NUMBERS) {
      for (const k of ['keywords', 'strengths', 'challenges', 'reading'] as const)
        same(n[k], `${n.n}.${k}`);
    }
    for (const l of LESSONS) {
      expect(l.sections.length).toBeGreaterThan(0);
      l.sections.forEach((s, i) => same(s.body, `${l.slug}.sections.${i}`));
    }
  });

  it('keeps numbers and grahas consistent', () => {
    for (const n of NUMBERS) expect(n.graha).toBe(GRAHA_BY_NUMBER[n.n]);
    for (const g of GRAHAS) expect(GRAHA_BY_NUMBER[g.number]).toBe(g.id);
  });

  it('matches the Vimshottari scheme', () => {
    const total = GRAHAS.reduce((s, g) => s + g.dasaYears, 0);
    expect(total).toBe(120);
    for (const g of GRAHAS) expect(g.nakshatras).toHaveLength(3);
    for (const n of NAKSHATRAS) {
      const lord = GRAHAS.find((g) => g.id === n.lord)!;
      expect(lord.nakshatras).toContain(n.id);
    }
  });

  it('gives each rasi a lord that owns it', () => {
    for (const r of RASIS) {
      const lord = GRAHAS.find((g) => g.id === r.lord)!;
      expect(lord.owns).toContain(r.id);
    }
  });

  it('has unique lesson slugs, in reading order', () => {
    expect(new Set(LESSONS.map((l) => l.slug)).size).toBe(LESSONS.length);
    const orders = LESSONS.map((l) => l.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    for (const l of LESSONS) expect(findLesson(l.slug)?.title).toBe(l.title);
  });

  it('lists the roadmap phases in order', () => {
    expect(getPhases()).toBe(PHASES);
    expect(PHASES.map((p) => p.n)).toEqual(PHASES.map((_, i) => i + 1));
  });
});
