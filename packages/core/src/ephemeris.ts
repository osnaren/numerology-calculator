/**
 * In-house pure TypeScript Solar & Lunar Ephemeris and Complete Tamil Panchangam Engine.
 *
 * Implements Meeus Astronomical Algorithms (Ch. 25 Solar, Ch. 47 Lunar periodic terms) +
 * Lahiri (Chitrapaksha) Ayanamsa so Naazhi computes real Thirukanitham daily Panchangams
 * completely locally with zero third-party APIs or AGPL dependencies:
 *  - Exact Tamil Solar Date + 60-Year Tamil Samvatsara Year
 *  - All 5 Limbs (Thithi & Paksham, Nakshatram, Yogam, Karanam, Vaaram) with transition times
 *  - Nokku Naal (Mel / Keel / Sama Nokku) & Chandrashtamam
 *  - Live Rising Lagnam (Sidereal Ascendant)
 *  - Gowri Panchangam (Day 8 + Night 8 segments)
 *  - Soolam & Parigaram, Abhijit Muhurtham, Traditional Fixed Nalla Neram
 *  - 12-Rasi Chandra Bala (daily Moon transit summary) & 7-Day Panchangam generator
 */
import { NAKSHATRA_IDS, RASI_IDS, type GrahaId, type NakshatraId, type RasiId } from './ids';
import type { Localized } from './locales';
import { approximateSunTimes, CHENNAI_COORDS, type GeoCoords } from './naazhigai';
import {
  computeWeekdayKalams,
  TAMIL_MONTHS,
  type TamilMonthInfo,
  type TimeWindow,
  type WeekdayKalamReading,
} from './panchangam';

const DEG = Math.PI / 180;
const DAY_MS = 86_400_000;

export function mod360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Astronomical Julian Day (UTC) for any JavaScript Date. */
export function julianDay(date: Date): number {
  return date.getTime() / DAY_MS + 2440587.5;
}

/** Lahiri (Chitrapaksha) Ayanamsa in degrees (anchored at J2000 = 23°51′11″). */
export function lahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  return 23.8530556 + (50.290966 * t * 100 + 1.11161 * t * t) / 3600;
}

/** Apparent geocentric tropical longitude of the Sun in degrees (Meeus Ch. 25, ~0.01°). */
export function tropicalSunLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  const l0 = mod360(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
  const m = mod360(357.52911 + 35999.05029 * t - 0.0001537 * t * t);
  const mr = m * DEG;
  const c =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(mr) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * mr) +
    0.000289 * Math.sin(3 * mr);
  const omega = (125.04 - 1934.136 * t) * DEG;
  return mod360(l0 + c - 0.00569 - 0.00478 * Math.sin(omega));
}

/**
 * Top 24 principal periodic terms from Meeus Table 47.A for geocentric lunar longitude
 * [D, M, M', F, coefficient in 1e-6 degrees]. Achieves ~1–2 arcminute precision.
 */
const LUNAR_TERMS: readonly (readonly [number, number, number, number, number])[] = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
];

/** Geocentric tropical longitude of the Moon in degrees (Meeus Ch. 47). */
export function tropicalMoonLongitude(jd: number): number {
  const t = (jd - 2451545.0) / 36525;
  const t2 = t * t;
  const t3 = t2 * t;
  const lp = mod360(218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841);
  const d = mod360(297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868);
  const m = mod360(357.5291092 + 35999.0502909 * t - 0.0001536 * t2);
  const mp = mod360(134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699);
  const f = mod360(93.272095 + 483202.0175233 * t - 0.0036539 * t2);
  const e = 1 - 0.002516 * t - 0.0000074 * t2;

  let sumL = 0;
  for (const [cd, cm, cmp, cf, coeff] of LUNAR_TERMS) {
    const arg = (cd * d + cm * m + cmp * mp + cf * f) * DEG;
    const eFactor = Math.abs(cm) === 1 ? e : Math.abs(cm) === 2 ? e * e : 1;
    sumL += coeff * eFactor * Math.sin(arg);
  }
  const a1 = mod360(119.75 + 131.849 * t) * DEG;
  const a2 = mod360(53.09 + 479264.29 * t) * DEG;
  sumL += 3958 * Math.sin(a1) + 1962 * Math.sin((lp - f) * DEG) + 318 * Math.sin(a2);

  return mod360(lp + sumL / 1_000_000);
}

export function siderealSunLongitude(date: Date): number {
  const jd = julianDay(date);
  return mod360(tropicalSunLongitude(jd) - lahiriAyanamsa(jd));
}

export function siderealMoonLongitude(date: Date): number {
  const jd = julianDay(date);
  return mod360(tropicalMoonLongitude(jd) - lahiriAyanamsa(jd));
}

/** Live rising sidereal Rasi (Lagnam / Ascendant) for a date & observer coordinates. */
export function computeSiderealLagnam(date: Date, coords: GeoCoords): RasiId {
  const jd = julianDay(date);
  const t = (jd - 2451545.0) / 36525;
  const gmst = mod360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t);
  const lstRad = mod360(gmst + coords.lon) * DEG;
  const epsRad = (23.439291 - 0.0130042 * t) * DEG;
  const latRad = coords.lat * DEG;
  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascTropical = mod360(Math.atan2(y, x) / DEG);
  const ascSidereal = mod360(ascTropical - lahiriAyanamsa(jd));
  return RASI_IDS[Math.floor(ascSidereal / 30) % 12]!;
}

/** All 60 Tamil Samvatsara Year names (1987 = Prabhava .. 2046 = Akshaya). */
export const TAMIL_60_YEARS: readonly Localized[] = [
  { en: 'Prabhava', ta: 'பிரபவ' },
  { en: 'Vibhava', ta: 'விபவ' },
  { en: 'Sukla', ta: 'சுக்ல' },
  { en: 'Pramodhoota', ta: 'பிரமோதூத' },
  { en: 'Prajothpatti', ta: 'பிரஜோத்பத்தி' },
  { en: 'Aangirasa', ta: 'ஆங்கீரச' },
  { en: 'Srimukha', ta: 'ஸ்ரீமுக' },
  { en: 'Bhava', ta: 'பவ' },
  { en: 'Yuva', ta: 'யுவ' },
  { en: 'Dhatu', ta: 'தாது' },
  { en: 'Eeswara', ta: 'ஈஸ்வர' },
  { en: 'Vehudhanya', ta: 'வெகுதானிய' },
  { en: 'Pramathi', ta: 'பிரமாதி' },
  { en: 'Vikrama', ta: 'விக்ரம' },
  { en: 'Vishu', ta: 'விஷு' },
  { en: 'Chitrabhanu', ta: 'சித்ரபானு' },
  { en: 'Subhanu', ta: 'சுபானு' },
  { en: 'Tharana', ta: 'தாரண' },
  { en: 'Parthiba', ta: 'பார்த்திப' },
  { en: 'Viya', ta: 'விய' },
  { en: 'Sarvajith', ta: 'சர்வஜித்' },
  { en: 'Sarvadhari', ta: 'சர்வதாரி' },
  { en: 'Virodhi', ta: 'விரோதி' },
  { en: 'Vikrithi', ta: 'விக்ருதி' },
  { en: 'Kara', ta: 'கர' },
  { en: 'Nandana', ta: 'நந்தன' },
  { en: 'Vijaya', ta: 'விஜய' },
  { en: 'Jaya', ta: 'ஜய' },
  { en: 'Manmatha', ta: 'மன்மத' },
  { en: 'Dhunmukhi', ta: 'துன்முகி' },
  { en: 'Hevilambi', ta: 'ஹேவிளம்பி' },
  { en: 'Vilambi', ta: 'விளம்பி' },
  { en: 'Vikari', ta: 'விகாரி' },
  { en: 'Sarvari', ta: 'சார்வரி' },
  { en: 'Plava', ta: 'பிலவ' },
  { en: 'Subhakrith', ta: 'சுபகிருது' },
  { en: 'Sobhakrith', ta: 'சோபகிருது' },
  { en: 'Krodhi', ta: 'குரோதி' },
  { en: 'Viswavasu', ta: 'விஸ்வாவசு' },
  { en: 'Parabhava', ta: 'பராபவ' },
  { en: 'Plavanga', ta: 'பிலவங்க' },
  { en: 'Keelaka', ta: 'கீலக' },
  { en: 'Saumya', ta: 'சௌமிய' },
  { en: 'Sadharana', ta: 'சாதாரண' },
  { en: 'Virodhikrith', ta: 'விரோதிகிருது' },
  { en: 'Paridhabi', ta: 'பரிதாபி' },
  { en: 'Pramadicha', ta: 'பிரமாதீச' },
  { en: 'Ananda', ta: 'ஆனந்த' },
  { en: 'Rakshasa', ta: 'ராட்சச' },
  { en: 'Nala', ta: 'நள' },
  { en: 'Pingala', ta: 'பிங்கள' },
  { en: 'Kalayukthi', ta: 'காளயுக்தி' },
  { en: 'Siddharthi', ta: 'சித்தார்த்தி' },
  { en: 'Raudri', ta: 'ரௌத்ரி' },
  { en: 'Durmathi', ta: 'துன்மதி' },
  { en: 'Dundubhi', ta: 'துந்துபி' },
  { en: 'Rudhirodhgari', ta: 'ருத்ரோத்காரி' },
  { en: 'Raktakshi', ta: 'ரக்தாட்சி' },
  { en: 'Krodhana', ta: 'குரோதன' },
  { en: 'Akshaya', ta: 'அட்சய' },
];

export const THITHI_NAMES: readonly Localized[] = [
  { en: 'Prathamai', ta: 'பிரதமை' },
  { en: 'Dwithiyai', ta: 'துவிதியை' },
  { en: 'Thirithiyai', ta: 'திருதியை' },
  { en: 'Chathurthi', ta: 'சதுர்த்தி' },
  { en: 'Panchami', ta: 'பஞ்சமி' },
  { en: 'Sashti', ta: 'சஷ்டி' },
  { en: 'Sapthami', ta: 'சப்தமி' },
  { en: 'Ashtami', ta: 'அஷ்டமி' },
  { en: 'Navami', ta: 'நவமி' },
  { en: 'Dasami', ta: 'தசமி' },
  { en: 'Ekadasi', ta: 'ஏகாதசி' },
  { en: 'Dwadasi', ta: 'துவாதசி' },
  { en: 'Trayodasi', ta: 'திரயோதசி' },
  { en: 'Chathurdasi', ta: 'சதுர்த்தசி' },
  { en: 'Pournami', ta: 'பௌர்ணமி' },
  { en: 'Prathamai', ta: 'பிரதமை' },
  { en: 'Dwithiyai', ta: 'துவிதியை' },
  { en: 'Thirithiyai', ta: 'திருதியை' },
  { en: 'Chathurthi', ta: 'சதுர்த்தி' },
  { en: 'Panchami', ta: 'பஞ்சமி' },
  { en: 'Sashti', ta: 'சஷ்டி' },
  { en: 'Sapthami', ta: 'சப்தமி' },
  { en: 'Ashtami', ta: 'அஷ்டமி' },
  { en: 'Navami', ta: 'நவமி' },
  { en: 'Dasami', ta: 'தசமி' },
  { en: 'Ekadasi', ta: 'ஏகாதசி' },
  { en: 'Dwadasi', ta: 'துவாதசி' },
  { en: 'Trayodasi', ta: 'திரயோதசி' },
  { en: 'Chathurdasi', ta: 'சதுர்த்தசி' },
  { en: 'Amavasai', ta: 'அமாவாசை' },
];

export const YOGAM_NAMES: readonly Localized[] = [
  { en: 'Vishkambam', ta: 'விஷ்கம்பம்' },
  { en: 'Preethi', ta: 'பிரீதி' },
  { en: 'Ayushman', ta: 'ஆயுஷ்மான்' },
  { en: 'Sowbagyam', ta: 'சௌபாக்கியம்' },
  { en: 'Sobanam', ta: 'சோபனம்' },
  { en: 'Athigandam', ta: 'அதிகண்டம்' },
  { en: 'Sukarmam', ta: 'சுகர்மம்' },
  { en: 'Dhruthi', ta: 'திருதி' },
  { en: 'Soolam', ta: 'சூலம்' },
  { en: 'Gandam', ta: 'கண்டம்' },
  { en: 'Viruthi', ta: 'விருத்தி' },
  { en: 'Dhruvam', ta: 'துருவம்' },
  { en: 'Vyakatham', ta: 'வியாகாதம்' },
  { en: 'Harshanam', ta: 'ஹர்ஷணம்' },
  { en: 'Vajram', ta: 'வஜ்ரம்' },
  { en: 'Siddhi', ta: 'சித்தி' },
  { en: 'Vyathipatham', ta: 'வியதீபாதம்' },
  { en: 'Variyan', ta: 'வரியான்' },
  { en: 'Parigam', ta: 'பரிகம்' },
  { en: 'Sivam', ta: 'சிவம்' },
  { en: 'Siddham', ta: 'சித்தம்' },
  { en: 'Sadhyam', ta: 'சாத்தியம்' },
  { en: 'Subam', ta: 'சுபம்' },
  { en: 'Suklam', ta: 'சுக்லம்' },
  { en: 'Brahmam', ta: 'பிரம்மம்' },
  { en: 'Indram', ta: 'ஐந்திரம்' },
  { en: 'Vaidhrithi', ta: 'வைதிருதி' },
];

const MOVABLE_KARANAMS: readonly Localized[] = [
  { en: 'Bavam', ta: 'பவம்' },
  { en: 'Balavam', ta: 'பாலவம்' },
  { en: 'Kowlavam', ta: 'கௌலவம்' },
  { en: 'Thaithulai', ta: 'தைதுலை' },
  { en: 'Garasai', ta: 'கரசை' },
  { en: 'Vanisai', ta: 'வணிசை' },
  { en: 'Bathirai', ta: 'பத்திரை' },
];

export function karanamName(index0To59: number): Localized {
  const k = ((index0To59 % 60) + 60) % 60;
  if (k === 0) return { en: 'Kimstughnam', ta: 'கிம்ஸ்துக்னம்' };
  if (k === 57) return { en: 'Sakuni', ta: 'சகுனி' };
  if (k === 58) return { en: 'Chathushpadham', ta: 'சதுஷ்பாதம்' };
  if (k === 59) return { en: 'Nagavam', ta: 'நாகவம்' };
  return MOVABLE_KARANAMS[(k - 1) % 7]!;
}

/** Traditional weekday Soolam direction & Parigaram (Sun=0..Sat=6). */
export const WEEKDAY_SOOLAM: readonly {
  readonly direction: Localized;
  readonly parigaram: Localized;
}[] = [
  { direction: { en: 'West', ta: 'மேற்கு' }, parigaram: { en: 'Jaggery', ta: 'வெல்லம்' } },
  { direction: { en: 'East', ta: 'கிழக்கு' }, parigaram: { en: 'Curd', ta: 'தயிர்' } },
  { direction: { en: 'North', ta: 'வடக்கு' }, parigaram: { en: 'Milk', ta: 'பால்' } },
  { direction: { en: 'North', ta: 'வடக்கு' }, parigaram: { en: 'Milk', ta: 'பால்' } },
  { direction: { en: 'South', ta: 'தெற்கு' }, parigaram: { en: 'Sesame oil', ta: 'தைலம்' } },
  { direction: { en: 'West', ta: 'மேற்கு' }, parigaram: { en: 'Jaggery', ta: 'வெல்லம்' } },
  { direction: { en: 'East', ta: 'கிழக்கு' }, parigaram: { en: 'Curd', ta: 'தயிர்' } },
];

/** Traditional Tamil Wall-Calendar Fixed Nalla Neram windows (Sun=0..Sat=6). */
export const TRADITIONAL_NALLA_NERAM: readonly (readonly [string, string])[] = [
  ['07:45 – 08:45 AM', '03:15 – 04:15 PM'],
  ['06:15 – 07:15 AM', '04:45 – 05:45 PM'],
  ['07:45 – 08:45 AM', '04:45 – 05:45 PM'],
  ['09:15 – 10:15 AM', '04:45 – 05:45 PM'],
  ['10:45 – 11:45 AM', '12:15 – 01:15 PM'],
  ['09:15 – 10:15 AM', '04:45 – 05:45 PM'],
  ['07:45 – 08:45 AM', '04:45 – 05:45 PM'],
];

/** Gowri Panchangam 8-part cycle (good: uthi, amirtham, labam, dhanam, sugam; caution: rogam, soram, visham). */
export interface GowriSlot {
  readonly index: number;
  readonly name: Localized;
  readonly auspicious: boolean;
  readonly start: Date;
  readonly end: Date;
}

const GOWRI_CYCLE: readonly { readonly name: Localized; readonly auspicious: boolean }[] = [
  { name: { en: 'Uthi', ta: 'உத்தி' }, auspicious: true },
  { name: { en: 'Amirtham', ta: 'அமிர்தம்' }, auspicious: true },
  { name: { en: 'Rogam', ta: 'ரோகம்' }, auspicious: false },
  { name: { en: 'Labam', ta: 'லாபம்' }, auspicious: true },
  { name: { en: 'Dhanam', ta: 'தனம்' }, auspicious: true },
  { name: { en: 'Sugam', ta: 'சுகம்' }, auspicious: true },
  { name: { en: 'Soram', ta: 'சோரம்' }, auspicious: false },
  { name: { en: 'Visham', ta: 'விஷம்' }, auspicious: false },
];

/** Starting index into GOWRI_CYCLE for Day & Night per weekday (Sun=0..Sat=6). */
const GOWRI_DAY_START = [0, 1, 2, 3, 4, 5, 6] as const;
const GOWRI_NIGHT_START = [4, 6, 0, 2, 3, 5, 7] as const;

export function computeGowriPanchangam(
  sunrise: Date,
  sunset: Date,
  weekday: number,
): { day: readonly GowriSlot[]; night: readonly GowriSlot[] } {
  const daySeg = (sunset.getTime() - sunrise.getTime()) / 8;
  const nextSunrise = new Date(sunrise.getTime() + DAY_MS);
  const nightSeg = (nextSunrise.getTime() - sunset.getTime()) / 8;

  const dStart = GOWRI_DAY_START[weekday]!;
  const nStart = GOWRI_NIGHT_START[weekday]!;

  const day = Array.from({ length: 8 }, (_, i) => {
    const info = GOWRI_CYCLE[(dStart + i) % 8]!;
    return {
      index: i + 1,
      ...info,
      start: new Date(sunrise.getTime() + i * daySeg),
      end: new Date(sunrise.getTime() + (i + 1) * daySeg),
    };
  });

  const night = Array.from({ length: 8 }, (_, i) => {
    const info = GOWRI_CYCLE[(nStart + i) % 8]!;
    return {
      index: i + 1,
      ...info,
      start: new Date(sunset.getTime() + i * nightSeg),
      end: new Date(sunset.getTime() + (i + 1) * nightSeg),
    };
  });

  return { day, night };
}

/** Nokku Naal classification by Nakshatram index (0 = Aswini .. 26 = Revathi). */
const MEL_NOKKU = new Set([3, 5, 7, 11, 20, 21, 22, 23, 25]); // Rohini, Thiruvathirai, Poosam, Uthiram, Uthiradam, Thiruvonam, Avittam, Sathayam, Uthirattathi
const KEEL_NOKKU = new Set([1, 2, 8, 9, 10, 15, 18, 19, 24]); // Bharani, Karthigai, Ayilyam, Magam, Pooram, Visagam, Moolam, Pooradam, Poorattathi

export function nokkuNaalForStar(nakshatraIndex: number): Localized {
  if (MEL_NOKKU.has(nakshatraIndex)) return { en: 'Mel Nokku Naal (Upward)', ta: 'மேல்நோக்கு நாள்' };
  if (KEEL_NOKKU.has(nakshatraIndex))
    return { en: 'Keel Nokku Naal (Downward)', ta: 'கீழ்நோக்கு நாள்' };
  return { en: 'Sama Nokku Naal (Level)', ta: 'சமநோக்கு நாள்' };
}

/** Respectful traditional 12-house Chandra Bala (Moon transit distance 1..12 from Janma Rasi). */
const CHANDRA_BALA_THEMES: readonly { readonly label: Localized; readonly caution?: boolean }[] = [
  { label: { en: 'Focus', ta: 'கவனம்' } }, // 1st (Janma Chandra)
  { label: { en: 'Patience', ta: 'பொறுமை' } }, // 2nd
  { label: { en: 'Victory', ta: 'வெற்றி' } }, // 3rd
  { label: { en: 'Calm', ta: 'அமைதி' } }, // 4th
  { label: { en: 'Clarity', ta: 'தெளிவு' } }, // 5th
  { label: { en: 'Gains', ta: 'ஆதாயம்' } }, // 6th
  { label: { en: 'Joy', ta: 'மகிழ்ச்சி' } }, // 7th
  { label: { en: 'Chandrashtamam', ta: 'சந்திராஷ்டமம்' }, caution: true }, // 8th
  { label: { en: 'Grace', ta: 'மேன்மை' } }, // 9th
  { label: { en: 'Progress', ta: 'முன்னேற்றம்' } }, // 10th
  { label: { en: 'Fulfilment', ta: 'சாதனை' } }, // 11th
  { label: { en: 'Rest', ta: 'ஓய்வு' } }, // 12th
];

/** Monotonic bisection to locate the exact transition timestamp within [startMs, endMs]. */
function findTransition(
  startMs: number,
  endMs: number,
  indexFn: (ms: number) => number,
): { endsAt: Date | null; nextIndex: number | null } {
  const startVal = indexFn(startMs);
  // Sample in 2-hour chunks so we catch even fast Karanam transitions cleanly
  const stepMs = 2 * 3_600_000;
  let lo = startMs;
  let hi: number | null = null;
  for (let t = startMs + stepMs; t <= endMs + 1; t += stepMs) {
    const sample = Math.min(t, endMs);
    if (indexFn(sample) !== startVal) {
      hi = sample;
      break;
    }
    lo = sample;
  }
  if (hi === null) return { endsAt: null, nextIndex: null };
  let right: number = hi;
  const targetNext = indexFn(right);
  for (let iter = 0; iter < 14; iter++) {
    const mid: number = (lo + right) / 2;
    if (indexFn(mid) === startVal) lo = mid;
    else right = mid;
  }
  return { endsAt: new Date(right), nextIndex: targetNext };
}

export interface CalendarConcordance {
  readonly year: number;
  readonly month: Localized;
  readonly day: number;
}

export interface HoraSlot {
  readonly index: number;
  readonly period: 'day' | 'night';
  readonly graha: GrahaId;
  readonly name: Localized;
  readonly start: Date;
  readonly end: Date;
  readonly quality: 'good' | 'neutral' | 'caution';
}

export interface SpecialObservance {
  readonly id: string;
  readonly name: Localized;
  readonly kind: 'vratham' | 'festival' | 'caution';
}

export interface DailyKural {
  readonly number: number;
  readonly chapter: Localized;
  readonly line1: string;
  readonly line2: string;
  readonly meaningEn: string;
}

export interface GrahaTransit {
  readonly graha: GrahaId;
  readonly rasi: RasiId;
  readonly longitude: number;
}

const SAKA_MONTHS: readonly Localized[] = [
  { en: 'Chaitra', ta: 'சைத்ரம்' },
  { en: 'Vaisakha', ta: 'வைசாகம்' },
  { en: 'Jyaishtha', ta: 'ஜ்யேஷ்டம்' },
  { en: 'Ashadha', ta: 'ஆஷாடம்' },
  { en: 'Sravana', ta: 'சிராவணம்' },
  { en: 'Bhadra', ta: 'பாத்ரபதம்' },
  { en: 'Asvina', ta: 'ஆஸ்வினம்' },
  { en: 'Kartika', ta: 'கார்த்திகம்' },
  { en: 'Agrahayana', ta: 'மார்கசீர்ஷம்' },
  { en: 'Pausha', ta: 'பௌஷம்' },
  { en: 'Magha', ta: 'மாகம்' },
  { en: 'Phalguna', ta: 'பால்குனம்' },
];

const HIJRI_MONTHS: readonly Localized[] = [
  { en: 'Muharram', ta: 'முஹர்ரம்' },
  { en: 'Safar', ta: 'ஸஃபர்' },
  { en: 'Rabi al-Awwal', ta: 'ரபியுல் அவ்வல்' },
  { en: 'Rabi al-Thani', ta: 'ரபியுல் ஆகிர்' },
  { en: 'Jumada al-Ula', ta: 'ஜமாதுல் அவ்வல்' },
  { en: 'Jumada al-Thani', ta: 'ஜமாதுல் ஆகிர்' },
  { en: 'Rajab', ta: 'ரஜப்' },
  { en: 'Shaban', ta: 'ஷஃபான்' },
  { en: 'Ramadan', ta: 'ரமலான்' },
  { en: 'Shawwal', ta: 'ஷவ்வால்' },
  { en: 'Dhul Qadah', ta: 'துல்கஅதா' },
  { en: 'Dhul Hijjah', ta: 'துல்ஹஜ்' },
];

function isGregorianLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Exact Indian National Saka Calendar concordance for any Gregorian date. */
export function computeSakaDate(date: Date): CalendarConcordance {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth(); // 0..11
  const d = date.getUTCDate();
  const leap = isGregorianLeap(y);
  const chaitra1Day = leap ? 21 : 22;

  // Day of year (1-based)
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let doy = d;
  for (let i = 0; i < m; i++) doy += monthDays[i]!;

  const chaitra1Doy = 31 + (leap ? 29 : 28) + chaitra1Day;
  let sakaYear: number;
  let offset: number;

  if (doy >= chaitra1Doy) {
    sakaYear = y - 78;
    offset = doy - chaitra1Doy;
  } else {
    sakaYear = y - 79;
    const prevLeap = isGregorianLeap(y - 1);
    const prevYearLen = prevLeap ? 366 : 365;
    const prevChaitra1 = 31 + (prevLeap ? 29 : 28) + (prevLeap ? 21 : 22);
    offset = prevYearLen - prevChaitra1 + doy;
  }

  const chaitraLen = isGregorianLeap(sakaYear + 78) ? 31 : 30;
  const sakaLens = [chaitraLen, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
  let sm = 0;
  while (sm < 11 && offset >= sakaLens[sm]!) {
    offset -= sakaLens[sm]!;
    sm++;
  }
  return { year: sakaYear, month: SAKA_MONTHS[sm]!, day: offset + 1 };
}

/** Tabular Hijri (Islamic civil) calendar concordance for any Gregorian date. */
export function computeHijriDate(date: Date): CalendarConcordance {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32075;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  return {
    year: hy,
    month: HIJRI_MONTHS[Math.max(0, Math.min(11, hm - 1))]!,
    day: hd,
  };
}

/** Chaldean planetary Hora sequence (Sun → Ven → Mer → Moon → Sat → Jup → Mar). */
const HORA_ORDER: readonly {
  readonly graha: GrahaId;
  readonly name: Localized;
  readonly quality: 'good' | 'neutral' | 'caution';
}[] = [
  { graha: 'suriyan', name: { en: 'Surya Hora', ta: 'சூரிய ஓரை' }, quality: 'neutral' },
  { graha: 'sukran', name: { en: 'Sukra Hora', ta: 'சுக்கிர ஓரை' }, quality: 'good' },
  { graha: 'budhan', name: { en: 'Budha Hora', ta: 'புதன் ஓரை' }, quality: 'good' },
  { graha: 'chandran', name: { en: 'Chandra Hora', ta: 'சந்திர ஓரை' }, quality: 'good' },
  { graha: 'sani', name: { en: 'Sani Hora', ta: 'சனி ஓரை' }, quality: 'caution' },
  { graha: 'guru', name: { en: 'Guru Hora', ta: 'குரு ஓரை' }, quality: 'good' },
  { graha: 'sevvai', name: { en: 'Sevvai Hora', ta: 'செவ்வாய் ஓரை' }, quality: 'caution' },
];

/** Starting index in `HORA_ORDER` at local sunrise for weekday 0=Sun..6=Sat. */
const WEEKDAY_HORA_START: readonly number[] = [0, 3, 6, 2, 5, 1, 4];

/** Computes all 24 Planetary Horas (12 day + 12 night) from local sunrise & sunset. */
export function computePlanetaryHoras(
  sunrise: Date,
  sunset: Date,
  weekday: number,
): readonly HoraSlot[] {
  const dayLen = sunset.getTime() - sunrise.getTime();
  const nextSunriseMs = sunrise.getTime() + DAY_MS;
  const nightLen = nextSunriseMs - sunset.getTime();
  const startIdx = WEEKDAY_HORA_START[weekday] ?? 0;

  const slots: HoraSlot[] = [];
  for (let i = 0; i < 24; i++) {
    const entry = HORA_ORDER[(startIdx + i) % 7]!;
    const isDay = i < 12;
    const base = isDay ? sunrise.getTime() : sunset.getTime();
    const step = (isDay ? dayLen : nightLen) / 12;
    const subIdx = isDay ? i : i - 12;
    slots.push({
      index: i,
      period: isDay ? 'day' : 'night',
      graha: entry.graha,
      name: entry.name,
      start: new Date(base + subIdx * step),
      end: new Date(base + (subIdx + 1) * step),
      quality: entry.quality,
    });
  }
  return slots;
}

/**
 * Traditional Tamil Kari Naal days (monthIndex 0=Chithirai..11=Panguni → Tamil day numbers).
 * Kept as cultural calendar reference across Tamil Panchangams.
 */
const KARI_NAAL_BY_MONTH: readonly (readonly number[])[] = [
  [6, 15], // Chithirai
  [7, 16, 17], // Vaikasi
  [1, 6], // Aani
  [2, 10, 20], // Aadi
  [2, 9, 28], // Aavani
  [16, 29], // Purattasi
  [6, 20], // Aippasi
  [1, 10, 17], // Karthigai
  [6, 9, 11], // Margazhi
  [1, 2, 3, 11, 17], // Thai
  [15, 16, 17], // Maasi
  [6, 15, 19], // Panguni
];

function detectSpecialObservances(
  thithiIndex: number,
  starIndex: number,
  tamilMonthIndex: number,
  tamilDay: number,
): readonly SpecialObservance[] {
  const list: SpecialObservance[] = [];
  if (thithiIndex === 14) {
    list.push({
      id: 'pournami',
      name: { en: 'Pournami (Full Moon)', ta: 'பௌர்ணமி' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 29) {
    list.push({
      id: 'amavasai',
      name: { en: 'Amavasai (New Moon)', ta: 'அமாவாசை' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 10 || thithiIndex === 25) {
    list.push({
      id: 'ekadasi',
      name: { en: 'Ekadasi Vratham', ta: 'ஏகாதசி விரதம்' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 12 || thithiIndex === 27) {
    list.push({ id: 'pradosham', name: { en: 'Pradosham', ta: 'பிரதோஷம்' }, kind: 'vratham' });
  }
  if (thithiIndex === 18) {
    list.push({
      id: 'sankatahara-chaturthi',
      name: { en: 'Sankatahara Chaturthi', ta: 'சங்கடஹர சதுர்த்தி' },
      kind: 'vratham',
    });
  } else if (thithiIndex === 3) {
    list.push({
      id: 'chaturthi',
      name: { en: 'Chaturthi Vratham', ta: 'சதுர்த்தி விரதம்' },
      kind: 'vratham',
    });
  }
  if (thithiIndex === 5 || thithiIndex === 20) {
    list.push({ id: 'sashti', name: { en: 'Sashti Vratham', ta: 'சஷ்டி விரதம்' }, kind: 'vratham' });
  }
  if (starIndex === 2) {
    list.push({
      id: 'krithigai',
      name: { en: 'Krithigai Star', ta: 'கிருத்திகை விரதம்' },
      kind: 'vratham',
    });
  }
  if (KARI_NAAL_BY_MONTH[tamilMonthIndex]?.includes(tamilDay)) {
    list.push({ id: 'kari-naal', name: { en: 'Kari Naal', ta: 'கரிநாள்' }, kind: 'caution' });
  }
  return list;
}

/**
 * Low-precision Keplerian heliocentric orbital elements at J2000 (JPL Standish) for computing
 * approximate daily sidereal Rasi placements of Mars, Mercury, Jupiter, Venus, Saturn, and
 * lunar nodes Rahu/Ketu so the Daily Sheet renders a live 4×4 South Indian Graha Nilai chart.
 */
interface OrbitalEl {
  a: number;
  e0: number;
  eDot: number;
  i0: number;
  l0: number;
  lDot: number;
  w0: number;
  wDot: number;
  o0: number;
  oDot: number;
}

const PLANET_ELEMENTS: Record<
  'earth' | 'budhan' | 'sukran' | 'sevvai' | 'guru' | 'sani',
  OrbitalEl
> = {
  earth: {
    a: 1.0000026,
    e0: 0.0167112,
    eDot: -0.0000439,
    i0: 0,
    l0: 100.46457,
    lDot: 35999.37245,
    w0: 102.93768,
    wDot: 0.32327,
    o0: 0,
    oDot: 0,
  },
  budhan: {
    a: 0.3870993,
    e0: 0.2056359,
    eDot: 0.0000191,
    i0: 7.00498,
    l0: 252.25032,
    lDot: 149472.67411,
    w0: 77.4578,
    wDot: 0.16048,
    o0: 48.33077,
    oDot: -0.12534,
  },
  sukran: {
    a: 0.7233357,
    e0: 0.0067767,
    eDot: -0.0000411,
    i0: 3.39468,
    l0: 181.9791,
    lDot: 58517.81539,
    w0: 131.60247,
    wDot: 0.00268,
    o0: 76.67984,
    oDot: -0.27769,
  },
  sevvai: {
    a: 1.5237103,
    e0: 0.0933941,
    eDot: 0.0000788,
    i0: 1.84969,
    l0: -4.55343,
    lDot: 19140.30268,
    w0: -23.94363,
    wDot: 0.44441,
    o0: 49.55954,
    oDot: -0.29257,
  },
  guru: {
    a: 5.202887,
    e0: 0.0483862,
    eDot: -0.0001325,
    i0: 1.3044,
    l0: 34.39644,
    lDot: 3034.74613,
    w0: 14.72848,
    wDot: 0.21253,
    o0: 100.47391,
    oDot: 0.20469,
  },
  sani: {
    a: 9.5366759,
    e0: 0.0538618,
    eDot: -0.0005099,
    i0: 2.48599,
    l0: 49.95424,
    lDot: 1222.49362,
    w0: 92.59888,
    wDot: -0.41897,
    o0: 113.66242,
    oDot: -0.28868,
  },
};

function heliocentricXY(el: OrbitalEl, T: number): [number, number] {
  const e = el.e0 + el.eDot * T;
  const L = mod360(el.l0 + el.lDot * T);
  const wBar = mod360(el.w0 + el.wDot * T);
  const O = mod360(el.o0 + el.oDot * T);
  const w = (wBar - O) * DEG;
  const M = mod360(L - wBar) * DEG;
  // Solve Kepler's equation E - e*sin(E) = M (5 Newton iterations)
  let E = M + e * Math.sin(M);
  for (let iter = 0; iter < 5; iter++) {
    E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  const xp = el.a * (Math.cos(E) - e);
  const yp = el.a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cosO = Math.cos(O * DEG);
  const sinO = Math.sin(O * DEG);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(el.i0 * DEG);
  const x = (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp;
  const y = (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp;
  return [x, y];
}

/** Computes daily sidereal longitudes & Rasi placements for all 9 Navagrahas. */
export function computeDailyGrahaPositions(date: Date): readonly GrahaTransit[] {
  const jd = julianDay(date);
  const T = (jd - 2451545.0) / 36525;
  const ayan = lahiriAyanamsa(jd);
  const [ex, ey] = heliocentricXY(PLANET_ELEMENTS.earth, T);

  const geoSidereal = (key: 'budhan' | 'sukran' | 'sevvai' | 'guru' | 'sani') => {
    const [px, py] = heliocentricXY(PLANET_ELEMENTS[key], T);
    const trop = mod360(Math.atan2(py - ey, px - ex) / DEG);
    return mod360(trop - ayan);
  };

  const sunLon = siderealSunLongitude(date);
  const moonLon = siderealMoonLongitude(date);
  // Mean ascending lunar node (Rahu), retrograde ~19.34°/yr
  const rahuTrop = mod360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
  const rahuLon = mod360(rahuTrop - ayan);
  const kethuLon = mod360(rahuLon + 180);

  const raw: readonly (readonly [GrahaId, number])[] = [
    ['suriyan', sunLon],
    ['chandran', moonLon],
    ['sevvai', geoSidereal('sevvai')],
    ['budhan', geoSidereal('budhan')],
    ['guru', geoSidereal('guru')],
    ['sukran', geoSidereal('sukran')],
    ['sani', geoSidereal('sani')],
    ['rahu', rahuLon],
    ['kethu', kethuLon],
  ];

  return raw.map(([graha, longitude]) => ({
    graha,
    longitude,
    rasi: RASI_IDS[Math.floor(longitude / 30) % 12]!,
  }));
}

/** Curated timeless Tamil Thirukkural verses rotated deterministically each day of the year. */
const DAILY_KURALS: readonly DailyKural[] = [
  {
    number: 1,
    chapter: { en: 'Kadavul Vaazhthu', ta: 'கடவுள் வாழ்த்து' },
    line1: 'அகர முதல எழுத்தெல்லாம் ஆதி',
    line2: 'பகவன் முதற்றே உலகு.',
    meaningEn:
      'As the letter A is the first of all speech, the Eternal Source is the beginning of the cosmos.',
  },
  {
    number: 391,
    chapter: { en: 'Kalvi · Learning', ta: 'கல்வி' },
    line1: 'கற்க கசடறக் கற்பவை கற்றபின்',
    line2: 'நிற்க அதற்குத் தக.',
    meaningEn:
      'Learn deeply and cleanly what is worth knowing, and then live in harmony with what you have learned.',
  },
  {
    number: 484,
    chapter: { en: 'Kaalam Aridhal · Knowing Right Time', ta: 'காலம் அறிதல்' },
    line1: 'ஞாலம் கருதினும் கைகூடும் காலம்',
    line2: 'கருதி இடத்தாற் செயின்.',
    meaningEn:
      'Even the widest ambition comes into reach when undertaken at the right hour and right place.',
  },
  {
    number: 490,
    chapter: { en: 'Kaalam Aridhal · Knowing Right Time', ta: 'காலம் அறிதல்' },
    line1: 'கொக்கொக்க கூம்பும் பருவத்து மற்றதன்',
    line2: 'குத்தொக்க சீர்த்த இடத்து.',
    meaningEn:
      'Wait still as a heron while the moment ripens; act with quiet precision when the hour arrives.',
  },
  {
    number: 619,
    chapter: { en: 'Aalvinai Udaymai · Effort', ta: 'ஆள்வினையுடைமை' },
    line1: 'தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்',
    line2: 'மெய்வருத்தக் கூலி தரும்.',
    meaningEn:
      'Even when fate seems reluctant, steady heartfelt effort always yields its own true reward.',
  },
  {
    number: 423,
    chapter: { en: 'Arivudaimai · Wisdom', ta: 'அறிவுடைமை' },
    line1: 'எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்',
    line2: 'மெய்ப்பொருள் காண்ப தறிவு.',
    meaningEn:
      'Whatever words you hear from any source, true wisdom is discerning the real truth within them.',
  },
  {
    number: 118,
    chapter: { en: 'Naduvunilaimai · Equanimity', ta: 'நடுவுநிலைமை' },
    line1: 'சமன்செய்து சீர்தூக்குங் கோல்போல் அமைந்தொருபால்',
    line2: 'கோடாமை சான்றோர்க் கணி.',
    meaningEn:
      'Like a balanced scale that weighs evenly without leaning, impartial calm is the ornament of the wise.',
  },
  {
    number: 79,
    chapter: { en: 'Anbudaimai · Compassion', ta: 'அன்புடைமை' },
    line1: 'புறத்துறுப் பெல்லாம் எவன்செய்யும் யாக்கை',
    line2: 'அகத்துறுப் பன்பி லவர்க்கு.',
    meaningEn:
      'What can outward splendour accomplish if the inner sanctuary of the heart lacks kindness?',
  },
  {
    number: 996,
    chapter: { en: 'Panbudaimai · Grace', ta: 'பண்புடைமை' },
    line1: 'பண்புடையார்ப் பட்டுண்டு உலகம் அதுவின்றேல்',
    line2: 'மண்புக்கு மாய்வது மன்.',
    meaningEn:
      'The world endures because of people of quiet grace; without them it would return to dust.',
  },
  {
    number: 472,
    chapter: { en: 'Vali Aridhal · Knowing One’s Strength', ta: 'வலி அறிதல்' },
    line1: 'ஒல்வ தறிவது அறிந்ததன் கண்தங்கிச்',
    line2: 'செல்வார்க்குச் செல்லாதது இல்.',
    meaningEn:
      'For those who know what fits their nature and stay steady upon that path, nothing is unattainable.',
  },
  {
    number: 396,
    chapter: { en: 'Kalvi · Learning', ta: 'கல்வி' },
    line1: 'தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்',
    line2: 'கற்றனைத் தூறும் அறிவு.',
    meaningEn:
      'As a spring in sandy earth wells up deeper the more you dig, wisdom flows in proportion to learning.',
  },
  {
    number: 666,
    chapter: { en: 'Vinaitthitpam · Steadfastness', ta: 'வினைத்திட்பம்' },
    line1: 'எண்ணிய எண்ணியாங் கெய்துப எண்ணியார்',
    line2: 'திண்ணிய ராகப் பெறின்.',
    meaningEn:
      'Those who hold a clear intention with quiet steadfastness attain what they set out to build.',
  },
];

export function dailyThirukkural(date: Date): DailyKural {
  const dayNum = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS,
  );
  const idx = ((dayNum % DAILY_KURALS.length) + DAILY_KURALS.length) % DAILY_KURALS.length;
  return DAILY_KURALS[idx]!;
}

export interface LimbReading {
  readonly index: number;
  readonly name: Localized;
  readonly endsAt: Date | null;
  readonly nextName: Localized | null;
}

export interface DailyPanchangam {
  readonly date: Date;
  readonly tamilYear: Localized;
  readonly tamilMonth: TamilMonthInfo;
  readonly tamilDay: number;
  readonly ayanam: Localized;
  readonly saka: CalendarConcordance;
  readonly hijri: CalendarConcordance;
  readonly paksham: Localized;
  readonly isWaxing: boolean;
  /** 0..1 lunar phase illumination angle (0=Amavasai, 0.5=Pournami, 1=Amavasai). */
  readonly lunarPhase: number;
  readonly thithi: LimbReading;
  readonly nakshatram: LimbReading & {
    readonly id: NakshatraId;
    readonly nextId: NakshatraId | null;
  };
  readonly yogam: LimbReading;
  readonly karanam: LimbReading;
  readonly nokkuNaal: Localized;
  readonly observances: readonly SpecialObservance[];
  readonly horas: readonly HoraSlot[];
  readonly grahaTransits: readonly GrahaTransit[];
  readonly kural: DailyKural;
  readonly moonRasi: RasiId;
  readonly chandrashtamaRasi: RasiId;
  readonly liveLagnam: RasiId;
  readonly kalams: WeekdayKalamReading;
  readonly traditionalNallaNeram: readonly [string, string];
  readonly abhijitMuhurtham: TimeWindow;
  readonly soolam: { readonly direction: Localized; readonly parigaram: Localized };
  readonly gowri: { readonly day: readonly GowriSlot[]; readonly night: readonly GowriSlot[] };
  readonly chandraBala: readonly {
    readonly rasi: RasiId;
    readonly houseFromMoon: number;
    readonly theme: Localized;
    readonly isChandrashtamam: boolean;
  }[];
}

/**
 * Computes the complete Thirukanitham Tamil Daily Panchangam for any Date and city coordinates.
 */
export function computeDailyPanchangam(
  date: Date,
  coords: GeoCoords = CHENNAI_COORDS,
  weekdayOverride?: number,
): DailyPanchangam {
  const { sunrise, sunset } = approximateSunTimes(date, coords);
  const startMs = sunrise.getTime();
  const endMs = startMs + DAY_MS;

  // 1. Exact Tamil Solar Month, Day #, and 60-Year Samvatsara Name
  // Authentic Tamil Nadu Sankranti rule: if Surya enters a rasi before local sunset, that day
  // counts as Day 1 of the new Tamil month (evaluated at local sunset).
  const sunsetMs = sunset.getTime();
  const sunAtSunset = siderealSunLongitude(sunset);
  const sunRasiIdx = Math.floor(sunAtSunset / 30) % 12;
  const tamilMonth = TAMIL_MONTHS[sunRasiIdx]!;

  // Count days since Surya entered this sidereal rasi (using local sunset rule)
  let tamilDay = 1;
  for (let back = 1; back <= 32; back++) {
    const prevSun = siderealSunLongitude(new Date(sunsetMs - back * DAY_MS));
    if (Math.floor(prevSun / 30) % 12 === sunRasiIdx) {
      tamilDay++;
    } else {
      break;
    }
  }
  const sunAtSunrise = siderealSunLongitude(sunrise);

  // Tamil year turns at Chithirai 1 (~Apr 14): months 10..12 (Thai, Maasi, Panguni) belong to prior Gregorian start year
  const gregYear = sunrise.getUTCFullYear();
  const tamilStartGregYear = sunRasiIdx >= 9 && sunrise.getUTCMonth() < 4 ? gregYear - 1 : gregYear;
  const samvatsaraIdx = (((tamilStartGregYear - 1987) % 60) + 60) % 60;
  const tamilYear = TAMIL_60_YEARS[samvatsaraIdx]!;

  // 2. Five Limbs (evaluated at local sunrise + exact transitions over the next 24 hours)
  const thithiIndexAt = (ms: number) => {
    const d = new Date(ms);
    return Math.floor(mod360(siderealMoonLongitude(d) - siderealSunLongitude(d)) / 12) % 30;
  };
  const starIndexAt = (ms: number) =>
    Math.floor(siderealMoonLongitude(new Date(ms)) / (360 / 27)) % 27;
  const yogamIndexAt = (ms: number) => {
    const d = new Date(ms);
    return Math.floor(mod360(siderealSunLongitude(d) + siderealMoonLongitude(d)) / (360 / 27)) % 27;
  };
  const karanamIndexAt = (ms: number) => {
    const d = new Date(ms);
    return Math.floor(mod360(siderealMoonLongitude(d) - siderealSunLongitude(d)) / 6) % 60;
  };

  const tIdx = thithiIndexAt(startMs);
  const tTrans = findTransition(startMs, endMs, thithiIndexAt);
  const sIdx = starIndexAt(startMs);
  const sTrans = findTransition(startMs, endMs, starIndexAt);
  const yIdx = yogamIndexAt(startMs);
  const yTrans = findTransition(startMs, endMs, yogamIndexAt);
  const kIdx = karanamIndexAt(startMs);
  const kTrans = findTransition(startMs, endMs, karanamIndexAt);

  const isWaxing = tIdx < 15;
  const paksham: Localized = isWaxing
    ? { en: 'Valarpirai (Waxing)', ta: 'வளர்பிறை' }
    : { en: 'Theipirai (Waning)', ta: 'தேய்பிறை' };

  const moonAtSunrise = siderealMoonLongitude(sunrise);
  const lunarPhase = mod360(moonAtSunrise - sunAtSunrise) / 360;
  const moonRasiIdx = Math.floor(moonAtSunrise / 30) % 12;
  const moonRasi = RASI_IDS[moonRasiIdx]!;
  // Chandrashtamam occurs for people whose Janma Rasi sees the Moon in their 8th house (i.e. Janma = moonRasi - 7)
  const chandrashtamaIdx = (moonRasiIdx + 5) % 12;
  const chandrashtamaRasi = RASI_IDS[chandrashtamaIdx]!;

  // 3. Weekday Kalams, Gowri Panchangam, Soolam, Abhijit Muhurtham & Chandra Bala
  const kalams = computeWeekdayKalams(date, coords, weekdayOverride);
  const weekday = kalams.weekday;
  const gowri = computeGowriPanchangam(sunrise, sunset, weekday);
  const solarNoonMs = (sunrise.getTime() + sunset.getTime()) / 2;
  const halfAbhijitMs = (sunset.getTime() - sunrise.getTime()) / 30; // 1/15th of daylight centered on solar noon
  const abhijitMuhurtham: TimeWindow = {
    start: new Date(solarNoonMs - halfAbhijitMs),
    end: new Date(solarNoonMs + halfAbhijitMs),
    segment: 4,
  };

  const chandraBala = RASI_IDS.map((rasi, rIdx) => {
    const house = ((moonRasiIdx - rIdx + 12) % 12) + 1;
    const entry = CHANDRA_BALA_THEMES[house - 1]!;
    return {
      rasi,
      houseFromMoon: house,
      theme: entry.label,
      isChandrashtamam: Boolean(entry.caution),
    };
  });

  // Ayanam: Thai(9), Maasi(10), Panguni(11), Chithirai(0), Vaikasi(1), Aani(2) = Uttarayanam
  const isUttarayanam = sunRasiIdx >= 9 || sunRasiIdx <= 2;
  const ayanam: Localized = isUttarayanam
    ? { en: 'Uttarayanam (Northward Sun)', ta: 'உத்தராயணம்' }
    : { en: 'Dakshinayanam (Southward Sun)', ta: 'தட்சிணாயனம்' };

  const saka = computeSakaDate(date);
  const hijri = computeHijriDate(date);
  const horas = computePlanetaryHoras(sunrise, sunset, weekday);
  const observances = detectSpecialObservances(tIdx, sIdx, sunRasiIdx, tamilDay);
  const grahaTransits = computeDailyGrahaPositions(sunrise);
  const kural = dailyThirukkural(date);

  return {
    date,
    tamilYear,
    tamilMonth,
    tamilDay,
    ayanam,
    saka,
    hijri,
    paksham,
    isWaxing,
    lunarPhase,
    thithi: {
      index: tIdx,
      name: THITHI_NAMES[tIdx]!,
      endsAt: tTrans.endsAt,
      nextName: tTrans.nextIndex !== null ? THITHI_NAMES[tTrans.nextIndex]! : null,
    },
    nakshatram: {
      index: sIdx,
      id: NAKSHATRA_IDS[sIdx]!,
      name: { en: NAKSHATRA_IDS[sIdx]!, ta: NAKSHATRA_IDS[sIdx]! },
      endsAt: sTrans.endsAt,
      nextId: sTrans.nextIndex !== null ? NAKSHATRA_IDS[sTrans.nextIndex]! : null,
      nextName: null,
    },
    yogam: {
      index: yIdx,
      name: YOGAM_NAMES[yIdx]!,
      endsAt: yTrans.endsAt,
      nextName: yTrans.nextIndex !== null ? YOGAM_NAMES[yTrans.nextIndex]! : null,
    },
    karanam: {
      index: kIdx,
      name: karanamName(kIdx),
      endsAt: kTrans.endsAt,
      nextName: kTrans.nextIndex !== null ? karanamName(kTrans.nextIndex) : null,
    },
    nokkuNaal: nokkuNaalForStar(sIdx),
    observances,
    horas,
    grahaTransits,
    kural,
    moonRasi,
    chandrashtamaRasi,
    liveLagnam: computeSiderealLagnam(date, coords),
    kalams,
    traditionalNallaNeram: TRADITIONAL_NALLA_NERAM[weekday]!,
    abhijitMuhurtham,
    soolam: WEEKDAY_SOOLAM[weekday]!,
    gowri,
    chandraBala,
  };
}

/** Computes a 7-day Panchangam forecast starting from `startDate`. */
export function computeSevenDayPanchangam(
  startDate: Date,
  coords: GeoCoords = CHENNAI_COORDS,
  startWeekday?: number,
): readonly DailyPanchangam[] {
  const baseWeekday = startWeekday ?? startDate.getDay();
  return Array.from({ length: 7 }, (_, offset) => {
    const d = new Date(startDate.getTime() + offset * DAY_MS);
    return computeDailyPanchangam(d, coords, (baseWeekday + offset) % 7);
  });
}
