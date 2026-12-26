import { describe, expect, it } from 'vitest';
import {
  computeDailyPanchangam,
  computeSevenDayPanchangam,
  lahiriAyanamsa,
  TAMIL_60_YEARS,
} from '../ephemeris';
import { CHENNAI_COORDS } from '../naazhigai';

describe('in-house Thirukanitham solar + lunar ephemeris', () => {
  it('computes Lahiri ayanamsa accurately (~24.22° in 2026)', () => {
    const jd2026 = Date.parse('2026-12-26T06:00:00Z') / 86_400_000 + 2440587.5;
    const ay = lahiriAyanamsa(jd2026);
    expect(ay).toBeGreaterThan(24.15);
    expect(ay).toBeLessThan(24.3);
  });

  it('matches real Chennai Thirukanitham Panchangam for 26 Dec 2026 (Margazhi 11, Parabhava, Poosam, Thirithiyai)', () => {
    const dec26 = new Date('2026-12-26T04:00:00Z'); // 09:30 AM IST Saturday
    const p = computeDailyPanchangam(dec26, CHENNAI_COORDS, 6);

    expect(p.tamilYear.en).toBe('Parabhava');
    expect(p.tamilYear.ta).toBe('பராபவ');
    expect(p.tamilMonth.id).toBe('margazhi');
    expect(p.tamilDay).toBe(11);
    expect(p.isWaxing).toBe(false); // Theipirai (waning)
    expect(p.thithi.name.en).toBe('Thirithiyai');
    expect(p.nakshatram.id).toBe('poosam');
    expect(p.nokkuNaal.en).toContain('Mel Nokku');
    expect(p.soolam.direction.en).toBe('East');
    expect(p.soolam.parigaram.en).toBe('Curd');
    expect(p.gowri.day).toHaveLength(8);
    expect(p.gowri.night).toHaveLength(8);
    expect(p.chandraBala).toHaveLength(12);
    expect(p.chandraBala.filter((c) => c.isChandrashtamam)).toHaveLength(1);
    expect(p.ayanam.en).toContain('Dakshinayanam');
    expect(p.saka).toEqual({ year: 1948, month: { en: 'Pausha', ta: 'பௌஷம்' }, day: 5 });
    expect(p.hijri.year).toBe(1448);
    expect(p.hijri.month.en).toBe('Rajab');
    expect(p.horas).toHaveLength(24);
    expect(p.horas[0]!.graha).toBe('sani'); // Saturday sunrise starts with Sani Hora
    expect(p.grahaTransits).toHaveLength(9);
    expect(p.grahaTransits.find((g) => g.graha === 'suriyan')?.rasi).toBe('dhanusu');
    expect(p.kural.line1.length).toBeGreaterThan(5);
  });

  it('matches 27 Dec 2026 Saka (1948 Pausha 6) & detects Sankatahara Chaturthi cleanly', () => {
    const dec27 = new Date('2026-12-27T04:00:00Z');
    const p = computeDailyPanchangam(dec27, CHENNAI_COORDS, 0);
    expect(p.tamilDay).toBe(12);
    expect(p.saka).toEqual({ year: 1948, month: { en: 'Pausha', ta: 'பௌஷம்' }, day: 6 });
    expect(p.horas[0]!.graha).toBe('suriyan'); // Sunday sunrise starts with Surya Hora
    expect(p.observances.some((o) => o.id === 'sankatahara-chaturthi')).toBe(true);
  });

  it('maintains all 60 Tamil Samvatsara years and generates 7-day forecasts cleanly', () => {
    expect(TAMIL_60_YEARS).toHaveLength(60);
    const week = computeSevenDayPanchangam(new Date('2026-12-26T04:00:00Z'), CHENNAI_COORDS, 6);
    expect(week).toHaveLength(7);
    expect(week[0]!.tamilDay).toBe(11);
    expect(week[6]!.tamilDay).toBe(17); // 1 Jan 2027 = Margazhi 17
  });
});
