import { describe, expect, it } from 'vitest';
import {
  GRAHA_BY_NUMBER,
  NAKSHATRA_IDS,
  NUMBER_BY_GRAHA,
  RASI_IDS,
  createRegistry,
  pick,
} from '../index';

describe('ids', () => {
  it('has 12 rasis and 27 nakshatras', () => {
    expect(RASI_IDS).toHaveLength(12);
    expect(NAKSHATRA_IDS).toHaveLength(27);
  });

  it('maps numbers and grahas both ways', () => {
    expect(GRAHA_BY_NUMBER[4]).toBe('rahu');
    expect(NUMBER_BY_GRAHA.sani).toBe(8);
  });
});

describe('registry', () => {
  const reg = createRegistry([{ id: 'a' }, { id: 'b' }] as const, 'b');
  it('finds items and exposes the default', () => {
    expect(reg.get('a').id).toBe('a');
    expect(reg.defaultItem.id).toBe('b');
    expect(reg.find('z')).toBeUndefined();
  });
  it('rejects duplicate ids', () => {
    expect(() => createRegistry([{ id: 'x' }, { id: 'x' }])).toThrow();
  });
});

describe('pick', () => {
  it('reads the requested locale', () => {
    expect(pick({ en: 'Sun', ta: 'சூரியன்' }, 'ta')).toBe('சூரியன்');
  });
});
