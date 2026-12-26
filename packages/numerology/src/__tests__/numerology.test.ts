import { describe, expect, it } from 'vitest';
import {
  analyzeName,
  birthNumber,
  destinyNumber,
  numerologySystems,
  pythagorean,
  reduce,
  tamilToLatin,
} from '../index';

/** The original calculator's table and loop, kept to prove the new engine gives the same answers. */
function legacy(name: string): number {
  const table: Record<number, string[]> = {
    1: ['A', 'I', 'J', 'Q', 'Y'],
    2: ['B', 'K', 'R'],
    3: ['C', 'G', 'L', 'S'],
    4: ['D', 'M', 'T'],
    5: ['E', 'H', 'N', 'X'],
    6: ['U', 'V', 'W'],
    7: ['O', 'Z'],
    8: ['F', 'P'],
    9: [],
  };
  let v = 0;
  for (const ch of name.toUpperCase()) {
    for (const k in table)
      if (table[k]!.includes(ch)) {
        v += Number(k);
        break;
      }
  }
  while (v > 9) {
    let s = 0;
    while (v > 0) {
      s += v % 10;
      v = Math.floor(v / 10);
    }
    v = s;
  }
  return v;
}

describe('Chaldean parity with the original app', () => {
  const names = [
    'Naren',
    'Obuli Sai Naren',
    'Murugan',
    'Lakshmi',
    'Q',
    'Zzz top',
    'Priya Dharshini',
    'xyz',
  ];
  it.each(names)('%s', (name) => {
    expect(analyzeName(name).root ?? 0).toBe(legacy(name));
  });
});

describe('analyzeName', () => {
  it('shows every step of the reduction', () => {
    const r = analyzeName('Murugan');
    expect(r.total).toBe(27);
    expect(r.steps).toEqual([27, 9]);
    expect(r.root).toBe(9);
    expect(r.compound).toBe(27);
    expect(r.graha).toBe('sevvai');
    expect(r.letters.map((l) => l.value)).toEqual([4, 6, 2, 6, 3, 1, 5]);
  });

  it('keeps spaces as uncounted letters and ignores digits and symbols', () => {
    const r = analyzeName('  sai   naren 42! ');
    expect(r.normalized).toBe('SAI NAREN');
    expect(r.letters.find((l) => l.char === ' ')?.value).toBeNull();
  });

  it('drops accents', () => {
    expect(analyzeName('Rénuka').normalized).toBe('RENUKA');
  });

  it('returns no root for an empty name', () => {
    const r = analyzeName('123');
    expect(r.root).toBeNull();
    expect(r.graha).toBeNull();
  });

  it('switches systems', () => {
    expect(analyzeName('Murugan', { system: 'pythagorean' }).total).toBe(32);
    expect(analyzeName('Murugan', { system: pythagorean }).root).toBe(5);
    expect(analyzeName('Murugan', { system: 'unknown' }).systemId).toBe('chaldean');
  });

  it('notes Pythagorean master numbers', () => {
    // K2 + I9 = 11 in Pythagorean
    expect(analyzeName('KI', { system: 'pythagorean' }).master).toBe(11);
  });

  it('converts Tamil names before counting', () => {
    const r = analyzeName('முருகன்');
    expect(r.transliterated).toBe(true);
    expect(r.normalized).toBe('MURUGAN');
    expect(r.root).toBe(9);
  });
});

describe('dates', () => {
  it('birth number reduces the day', () => {
    expect(birthNumber({ year: 1998, month: 4, day: 23 }).root).toBe(5);
    expect(birthNumber({ year: 1998, month: 4, day: 7 }).steps).toEqual([7]);
  });
  it('destiny number sums every digit', () => {
    const r = destinyNumber({ year: 1998, month: 4, day: 23 });
    expect(r.total).toBe(36);
    expect(r.root).toBe(9);
  });
  it('rejects impossible dates', () => {
    expect(() => birthNumber({ year: 2023, month: 2, day: 30 })).toThrow(RangeError);
  });
});

describe('reduce', () => {
  it('records every step', () => {
    expect(reduce(199).steps).toEqual([199, 19, 10, 1]);
  });
});

describe('registry', () => {
  it('defaults to Chaldean', () => {
    expect(numerologySystems.defaultItem.id).toBe('chaldean');
    expect(numerologySystems.ids).toEqual(['chaldean', 'pythagorean']);
  });
});

describe('tamilToLatin', () => {
  it.each([
    ['முருகன்', 'murugan'],
    ['சரவணன்', 'saravanan'],
    ['தங்கம்', 'thangam'],
    ['மஞ்சுளா', 'manjula'],
    ['பாண்டியன்', 'pandiyan'],
    ['வசந்த்', 'vasanth'],
    ['கதிர்', 'kadhir'],
    ['மாதவன்', 'madhavan'],
    ['தென்றல்', 'thendral'],
    ['வெற்றி', 'vetri'],
    ['கார்த்திக்', 'karthik'],
    ['முத்து', 'muthu'],
    ['லக்ஷ்மி', 'lakshmi'],
    ['ஞானம்', 'gnanam'],
    ['ஜெயா', 'jeya'],
    ['பச்சை', 'pachai'],
    ['பக்தி', 'pakthi'],
    ['செல்வி', 'selvi'],
    ['ஸ்ரீ ராம்', 'sri ram'],
  ])('%s → %s', (ta, en) => {
    expect(tamilToLatin(ta)).toBe(en);
  });
});
