/**
 * Traditional Tamil solar time (Naazhigai & Vinaadi) and the six daily Sirupozhudhu periods.
 *
 * Pure TypeScript — no React, no browser APIs.
 * One Tamil day runs from local sunrise to the next sunrise, divided into:
 *   - 60 naazhigai (each = 24 minutes = 1,440 seconds)
 *   - 60 vinaadi per naazhigai (each = 24 seconds)
 *
 * Uses the NOAA solar declination & hour-angle approximation (with standard -0.833° upper-limb
 * atmospheric refraction), accurate to ~1–2 minutes across tropical/subtropical latitudes.
 * Phase 2's full ephemeris will replace this seamlessly when shipped.
 */

export type SirupozhudhuId = 'vaigarai' | 'kaalai' | 'nanpagal' | 'erpaadu' | 'maalai' | 'yaamam';

export interface GeoCoords {
  readonly lat: number;
  readonly lon: number;
}

/** Default reference observatory: Chennai / Madras (13.0827° N, 80.2707° E). */
export const CHENNAI_COORDS: GeoCoords = { lat: 13.0827, lon: 80.2707 };

export interface NaazhigaiReading {
  /** 1-based current naazhigai of the Tamil day (1..60). */
  readonly naazhigai: number;
  /** 0-based current vinaadi within the naazhigai (0..59). */
  readonly vinaadi: number;
  /** 0..1 progress through the 60-naazhigai day since sunrise. */
  readonly dayProgress: number;
  /** Elapsed minutes since the active Tamil day's sunrise (0..1440). */
  readonly minutesSinceSunrise: number;
  /** Active sunrise instant (UTC Date). */
  readonly sunrise: Date;
  /** Approximate sunset instant for the active Tamil day (UTC Date). */
  readonly sunset: Date;
  /** Traditional Sangam Tamil 4-hour period (Sirupozhudhu). */
  readonly sirupozhudhu: SirupozhudhuId;
}

const DEG = Math.PI / 180;
const DAY_MS = 86_400_000;

/** Approximate UTC sunrise and sunset for the UTC calendar day containing `date`. */
export function approximateSunTimes(
  date: Date,
  coords: GeoCoords = CHENNAI_COORDS,
): { sunrise: Date; sunset: Date } {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / DAY_MS) + 1;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  // NOAA equation of time (minutes) and solar declination (radians)
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = coords.lat * DEG;
  const zenithRad = 90.833 * DEG;
  const cosHa =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(decl)) / (Math.cos(latRad) * Math.cos(decl));
  const clampedCos = Math.max(-1, Math.min(1, cosHa));
  const haDeg = Math.acos(clampedCos) / DEG;

  const noonUtcMinutes = 720 - 4 * coords.lon - eqTime;
  const sunriseUtcMinutes = noonUtcMinutes - haDeg * 4;
  const sunsetUtcMinutes = noonUtcMinutes + haDeg * 4;

  const dayMidnightUtc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

  return {
    sunrise: new Date(dayMidnightUtc + sunriseUtcMinutes * 60_000),
    sunset: new Date(dayMidnightUtc + sunsetUtcMinutes * 60_000),
  };
}

/**
 * Computes the traditional Sangam Tamil Sirupozhudhu (6 four-hour periods of the day)
 * anchored to local solar time relative to sunrise (~6 AM):
 *   Kaalai (06–10), Nanpagal (10–14), Erpaadu (14–18), Maalai (18–22),
 *   Yaamam (22–02), Vaigarai (02–06).
 */
export function sirupozhudhuFromNaazhigai(naazhigai: number): SirupozhudhuId {
  if (naazhigai <= 10) return 'kaalai';
  if (naazhigai <= 20) return 'nanpagal';
  if (naazhigai <= 30) return 'erpaadu';
  if (naazhigai <= 40) return 'maalai';
  if (naazhigai <= 50) return 'yaamam';
  return 'vaigarai';
}

/** Computes the live Tamil Naazhigai and Vinaadi for any Date and coordinates. */
export function computeNaazhigai(
  now: Date = new Date(),
  coords: GeoCoords = CHENNAI_COORDS,
): NaazhigaiReading {
  let { sunrise, sunset } = approximateSunTimes(now, coords);

  // If `now` is before today's sunrise, the Tamil day still belongs to yesterday's sunrise.
  if (now.getTime() < sunrise.getTime()) {
    const yesterday = new Date(now.getTime() - DAY_MS);
    ({ sunrise, sunset } = approximateSunTimes(yesterday, coords));
  } else if (now.getTime() - sunrise.getTime() >= DAY_MS) {
    const tomorrow = new Date(now.getTime() + DAY_MS);
    ({ sunrise, sunset } = approximateSunTimes(tomorrow, coords));
  }

  const elapsedMs = Math.max(0, (now.getTime() - sunrise.getTime()) % DAY_MS);
  const minutesSinceSunrise = elapsedMs / 60_000;
  // Exact integer vinaadi (24 seconds = 24,000 ms) avoids floating-point boundary drift.
  const totalVinaadi = Math.floor(elapsedMs / 24_000);
  const naazhigai = Math.min(60, Math.floor(totalVinaadi / 60) + 1);
  const vinaadi = totalVinaadi % 60;

  return {
    naazhigai,
    vinaadi,
    dayProgress: elapsedMs / DAY_MS,
    minutesSinceSunrise,
    sunrise,
    sunset,
    sirupozhudhu: sirupozhudhuFromNaazhigai(naazhigai),
  };
}
