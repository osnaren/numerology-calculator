import { describe, expect, it } from 'vitest';
import {
  approximateSunTimes,
  CHENNAI_COORDS,
  computeNaazhigai,
  sirupozhudhuFromNaazhigai,
} from '../naazhigai';

describe('naazhigai solar time', () => {
  it('computes realistic Chennai sunrise and sunset around 6 AM / 6 PM IST', () => {
    const equinox = new Date('2026-03-21T06:00:00Z'); // 11:30 AM IST
    const { sunrise, sunset } = approximateSunTimes(equinox, CHENNAI_COORDS);
    const sunriseIstHours = (sunrise.getUTCHours() + sunrise.getUTCMinutes() / 60 + 5.5) % 24;
    const sunsetIstHours = (sunset.getUTCHours() + sunset.getUTCMinutes() / 60 + 5.5) % 24;
    expect(sunriseIstHours).toBeGreaterThan(5.8);
    expect(sunriseIstHours).toBeLessThan(6.5);
    expect(sunsetIstHours).toBeGreaterThan(17.9);
    expect(sunsetIstHours).toBeLessThan(18.6);
  });

  it('returns naazhigai 1 at sunrise and increments every 24 minutes', () => {
    const base = new Date('2026-06-21T06:00:00Z');
    const { sunrise } = approximateSunTimes(base, CHENNAI_COORDS);

    const atSunrise = computeNaazhigai(new Date(sunrise.getTime() + 1000), CHENNAI_COORDS);
    expect(atSunrise.naazhigai).toBe(1);
    expect(atSunrise.vinaadi).toBe(0);
    expect(atSunrise.sirupozhudhu).toBe('kaalai');

    const twelveHoursLater = computeNaazhigai(
      new Date(sunrise.getTime() + 12 * 60 * 60_000 + 24_000),
      CHENNAI_COORDS,
    );
    expect(twelveHoursLater.naazhigai).toBe(31);
    expect(twelveHoursLater.vinaadi).toBe(1);
    expect(twelveHoursLater.sirupozhudhu).toBe('maalai');
  });

  it('handles pre-sunrise hours using the previous day sunrise (vaigarai)', () => {
    const preDawnIst = new Date('2026-03-21T23:30:00Z'); // 05:00 AM IST next morning
    const reading = computeNaazhigai(preDawnIst, CHENNAI_COORDS);
    expect(reading.naazhigai).toBeGreaterThanOrEqual(55);
    expect(reading.naazhigai).toBeLessThanOrEqual(60);
    expect(reading.sirupozhudhu).toBe('vaigarai');
  });

  it('maps all 60 naazhigais to the 6 Sangam Sirupozhudhu periods', () => {
    expect(sirupozhudhuFromNaazhigai(1)).toBe('kaalai');
    expect(sirupozhudhuFromNaazhigai(15)).toBe('nanpagal');
    expect(sirupozhudhuFromNaazhigai(25)).toBe('erpaadu');
    expect(sirupozhudhuFromNaazhigai(35)).toBe('maalai');
    expect(sirupozhudhuFromNaazhigai(45)).toBe('yaamam');
    expect(sirupozhudhuFromNaazhigai(58)).toBe('vaigarai');
  });
});
