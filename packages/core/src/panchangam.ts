/**
 * Pure Tamil Panchangam, Solar Calendar, Bhavas (12 Houses), Vimshottari Dasa,
 * and Glossary reference engine. Zero React, zero DOM dependencies.
 */
import type { GrahaId, RasiId } from './ids';
import type { Localized } from './locales';
import { approximateSunTimes, type GeoCoords } from './naazhigai';

export interface ObservatoryCity {
  readonly id: string;
  readonly name: Localized;
  readonly region: Localized;
  readonly coords: GeoCoords;
  readonly timeZone: string;
}

export const OBSERVATORY_CITIES: readonly ObservatoryCity[] = [
  {
    id: 'chennai',
    name: { en: 'Chennai (Madras)', ta: 'சென்னை' },
    region: { en: 'Tamil Nadu', ta: 'தமிழ்நாடு' },
    coords: { lat: 13.0827, lon: 80.2707 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'madurai',
    name: { en: 'Madurai', ta: 'மதுரை' },
    region: { en: 'Tamil Nadu', ta: 'தமிழ்நாடு' },
    coords: { lat: 9.9252, lon: 78.1198 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'thanjavur',
    name: { en: 'Thanjavur', ta: 'தஞ்சாவூர்' },
    region: { en: 'Kaveri Delta', ta: 'காவிரி டெல்டா' },
    coords: { lat: 10.787, lon: 79.1378 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'kumbakonam',
    name: { en: 'Kumbakonam', ta: 'கும்பகோணம்' },
    region: { en: 'Navagraha Circuit', ta: 'நவகிரக சுற்று' },
    coords: { lat: 10.9617, lon: 79.3881 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'coimbatore',
    name: { en: 'Coimbatore', ta: 'கோயம்புத்தூர்' },
    region: { en: 'Kongu Nadu', ta: 'கொங்கு நாடு' },
    coords: { lat: 11.0168, lon: 76.9558 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'trichy',
    name: { en: 'Tiruchirappalli', ta: 'திருச்சிராப்பள்ளி' },
    region: { en: 'Tamil Nadu', ta: 'தமிழ்நாடு' },
    coords: { lat: 10.7905, lon: 78.7047 },
    timeZone: 'Asia/Kolkata',
  },
  {
    id: 'jaffna',
    name: { en: 'Jaffna', ta: 'யாழ்ப்பாணம்' },
    region: { en: 'Sri Lanka', ta: 'இலங்கை' },
    coords: { lat: 9.6615, lon: 80.0255 },
    timeZone: 'Asia/Colombo',
  },
  {
    id: 'singapore',
    name: { en: 'Singapore', ta: 'சிங்கப்பூர்' },
    region: { en: 'Diaspora', ta: 'புலம்பெயர்' },
    coords: { lat: 1.3521, lon: 103.8198 },
    timeZone: 'Asia/Singapore',
  },
  {
    id: 'london',
    name: { en: 'London', ta: 'லண்டன்' },
    region: { en: 'United Kingdom', ta: 'இங்கிலாந்து' },
    coords: { lat: 51.5072, lon: -0.1276 },
    timeZone: 'Europe/London',
  },
  {
    id: 'new-york',
    name: { en: 'New York', ta: 'நியூயார்க்' },
    region: { en: 'United States', ta: 'அமெரிக்கா' },
    coords: { lat: 40.7128, lon: -74.006 },
    timeZone: 'America/New_York',
  },
];

export interface TimeWindow {
  readonly start: Date;
  readonly end: Date;
  /** 1-based daylight eighth (1..8) from sunrise to sunset. */
  readonly segment: number;
}

export interface WeekdayKalamReading {
  /** 0 = Sunday .. 6 = Saturday. */
  readonly weekday: number;
  readonly vaaram: Localized;
  readonly rulingGraha: GrahaId;
  readonly sunrise: Date;
  readonly sunset: Date;
  /** Duration of one 1/8th daylight segment in minutes. */
  readonly segmentMinutes: number;
  readonly rahuKalam: TimeWindow;
  readonly yamagandam: TimeWindow;
  readonly gulikai: TimeWindow;
  /** Traditional auspicious morning and afternoon windows clear of Rahu/Yama/Gulikai. */
  readonly nallaNeram: readonly TimeWindow[];
}

export const VAARAM_INFO: readonly { readonly graha: GrahaId; readonly name: Localized }[] = [
  { graha: 'suriyan', name: { en: 'Sunday · Gnayiru', ta: 'ஞாயிறு' } },
  { graha: 'chandran', name: { en: 'Monday · Thingal', ta: 'திங்கள்' } },
  { graha: 'sevvai', name: { en: 'Tuesday · Sevvai', ta: 'செவ்வாய்' } },
  { graha: 'budhan', name: { en: 'Wednesday · Budhan', ta: 'புதன்' } },
  { graha: 'guru', name: { en: 'Thursday · Viyazhan', ta: 'வியாழன்' } },
  { graha: 'sukran', name: { en: 'Friday · Velli', ta: 'வெள்ளி' } },
  { graha: 'sani', name: { en: 'Saturday · Sani', ta: 'சனி' } },
];

/** Classic 1-based eighth-of-daylight indices (Sun=0 .. Sat=6). */
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3] as const;
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6] as const;
const GULIKAI_SEGMENT = [7, 6, 5, 4, 3, 2, 1] as const;

function segmentWindow(sunrise: Date, segmentMs: number, segment: number): TimeWindow {
  const start = new Date(sunrise.getTime() + (segment - 1) * segmentMs);
  const end = new Date(sunrise.getTime() + segment * segmentMs);
  return { start, end, segment };
}

/**
 * Computes exact local Rahu Kalam, Yamagandam, Gulikai, and clear Nalla Neram segments
 * directly from the day's local sunrise-to-sunset span divided into 8 equal parts.
 */
export function computeWeekdayKalams(
  date: Date,
  coords: GeoCoords,
  weekdayOverride?: number,
): WeekdayKalamReading {
  const { sunrise, sunset } = approximateSunTimes(date, coords);
  const daylightMs = Math.max(60_000, sunset.getTime() - sunrise.getTime());
  const segmentMs = daylightMs / 8;
  const weekday = weekdayOverride ?? date.getDay();
  const info = VAARAM_INFO[weekday]!;

  const rahuSeg = RAHU_SEGMENT[weekday]!;
  const yamaSeg = YAMA_SEGMENT[weekday]!;
  const gulikaiSeg = GULIKAI_SEGMENT[weekday]!;

  const blocked = new Set<number>([rahuSeg, yamaSeg, gulikaiSeg]);
  // Pick first clear morning eighth (segments 1..4) and first clear afternoon eighth (segments 5..8)
  const morningSeg = [2, 3, 1, 4].find((s) => !blocked.has(s)) ?? 2;
  const afternoonSeg = [6, 7, 5, 8].find((s) => !blocked.has(s)) ?? 6;

  return {
    weekday,
    vaaram: info.name,
    rulingGraha: info.graha,
    sunrise,
    sunset,
    segmentMinutes: Math.round(segmentMs / 60_000),
    rahuKalam: segmentWindow(sunrise, segmentMs, rahuSeg),
    yamagandam: segmentWindow(sunrise, segmentMs, yamaSeg),
    gulikai: segmentWindow(sunrise, segmentMs, gulikaiSeg),
    nallaNeram: [
      segmentWindow(sunrise, segmentMs, morningSeg),
      segmentWindow(sunrise, segmentMs, afternoonSeg),
    ],
  };
}

export interface TamilMonthInfo {
  readonly index: number;
  readonly id: string;
  readonly name: Localized;
  readonly rasi: RasiId;
  readonly season: Localized;
  /** Approximate Gregorian month/day when Surya enters this sidereal rasi. */
  readonly startMonth: number;
  readonly startDay: number;
  readonly gregorianSpan: Localized;
  readonly highlight: Localized;
}

export const TAMIL_MONTHS: readonly TamilMonthInfo[] = [
  {
    index: 1,
    id: 'chithirai',
    name: { en: 'Chithirai', ta: 'சித்திரை' },
    rasi: 'mesham',
    season: { en: 'Ilavenil · Mild Spring', ta: 'இளவேனில்' },
    startMonth: 4,
    startDay: 14,
    gregorianSpan: { en: 'Mid-Apr – Mid-May', ta: 'ஏப்ரல் – மே' },
    highlight: {
      en: 'Tamil New Year (Puthandu) & Chithirai Thiruvizha in Madurai',
      ta: 'தமிழ்ப் புத்தாண்டு, மதுரை சித்திரைத் திருவிழா',
    },
  },
  {
    index: 2,
    id: 'vaikasi',
    name: { en: 'Vaikasi', ta: 'வைகாசி' },
    rasi: 'rishabam',
    season: { en: 'Ilavenil · Mild Spring', ta: 'இளவேனில்' },
    startMonth: 5,
    startDay: 15,
    gregorianSpan: { en: 'Mid-May – Mid-Jun', ta: 'மே – ஜூன்' },
    highlight: {
      en: 'Vaikasi Visagam, honouring Murugan under the Visagam star',
      ta: 'வைகாசி விசாகம்',
    },
  },
  {
    index: 3,
    id: 'aani',
    name: { en: 'Aani', ta: 'ஆனி' },
    rasi: 'mithunam',
    season: { en: 'Mudhuvenil · High Summer', ta: 'முதுவேனில்' },
    startMonth: 6,
    startDay: 15,
    gregorianSpan: { en: 'Mid-Jun – Mid-Jul', ta: 'ஜூன் – ஜூலை' },
    highlight: { en: 'Aani Thirumanjanam at Chidambaram', ta: 'சிதம்பரம் ஆனித் திருமஞ்சனம்' },
  },
  {
    index: 4,
    id: 'aadi',
    name: { en: 'Aadi', ta: 'ஆடி' },
    rasi: 'kadagam',
    season: { en: 'Mudhuvenil · High Summer', ta: 'முதுவேனில்' },
    startMonth: 7,
    startDay: 17,
    gregorianSpan: { en: 'Mid-Jul – Mid-Aug', ta: 'ஜூலை – ஆகஸ்ட்' },
    highlight: {
      en: 'Aadi Perukku along the Kaveri & Dakshinayanam begins',
      ta: 'ஆடிப் பெருக்கு, தட்சிணாயன புண்ணியகாலம்',
    },
  },
  {
    index: 5,
    id: 'aavani',
    name: { en: 'Aavani', ta: 'ஆவணி' },
    rasi: 'simmam',
    season: { en: 'Kaar · Monsoon', ta: 'கார் காலம்' },
    startMonth: 8,
    startDay: 17,
    gregorianSpan: { en: 'Mid-Aug – Mid-Sep', ta: 'ஆகஸ்ட் – செப்டம்பர்' },
    highlight: {
      en: 'Aavani Avittam, Vinayagar Chaturthi & Avani Moolam',
      ta: 'ஆவணி அவிட்டம், விநாயகர் சதுர்த்தி',
    },
  },
  {
    index: 6,
    id: 'purattasi',
    name: { en: 'Purattasi', ta: 'புரட்டாசி' },
    rasi: 'kanni',
    season: { en: 'Kaar · Monsoon', ta: 'கார் காலம்' },
    startMonth: 9,
    startDay: 17,
    gregorianSpan: { en: 'Mid-Sep – Mid-Oct', ta: 'செப்டம்பர் – அக்டோபர்' },
    highlight: {
      en: 'Navaratri Kolu, Vijayadashami & Purattasi Saturdays',
      ta: 'நவராத்திரி கொலு, விஜயதசமி, புரட்டாசி சனிக்கிழமைகள்',
    },
  },
  {
    index: 7,
    id: 'aippasi',
    name: { en: 'Aippasi', ta: 'ஐப்பசி' },
    rasi: 'thulam',
    season: { en: 'Kulir · Cool Season', ta: 'குளிர்காலம்' },
    startMonth: 10,
    startDay: 17,
    gregorianSpan: { en: 'Mid-Oct – Mid-Nov', ta: 'அக்டோபர் – நவம்பர்' },
    highlight: {
      en: 'Deepavali, Skanda Sashti & Kaveri Thula Snanam',
      ta: 'தீபாவளி, கந்த சஷ்டி, காவிரி துலா ஸ்நானம்',
    },
  },
  {
    index: 8,
    id: 'karthigai',
    name: { en: 'Karthigai', ta: 'கார்த்திகை' },
    rasi: 'viruchigam',
    season: { en: 'Kulir · Cool Season', ta: 'குளிர்காலம்' },
    startMonth: 11,
    startDay: 16,
    gregorianSpan: { en: 'Mid-Nov – Mid-Dec', ta: 'நவம்பர் – டிசம்பர்' },
    highlight: {
      en: 'Karthigai Deepam — lamps lit on every threshold and Tiruvannamalai hill',
      ta: 'கார்த்திகை தீபம், திருவண்ணாமலை மகாதீபம்',
    },
  },
  {
    index: 9,
    id: 'margazhi',
    name: { en: 'Margazhi', ta: 'மார்கழி' },
    rasi: 'dhanusu',
    season: { en: 'Munpani · Early Dew', ta: 'முன்பனி' },
    startMonth: 12,
    startDay: 16,
    gregorianSpan: { en: 'Mid-Dec – Mid-Jan', ta: 'டிசம்பர் – ஜனவரி' },
    highlight: {
      en: 'Pre-dawn street kolams, Thiruppavai, Thiruvempavai & Carnatic music season',
      ta: 'அதிகாலை மார்கழி கோலங்கள், திருப்பாவை, திருவெம்பாவை, இசை விழா',
    },
  },
  {
    index: 10,
    id: 'thai',
    name: { en: 'Thai', ta: 'தை' },
    rasi: 'magaram',
    season: { en: 'Munpani · Early Dew', ta: 'முன்பனி' },
    startMonth: 1,
    startDay: 14,
    gregorianSpan: { en: 'Mid-Jan – Mid-Feb', ta: 'ஜனவரி – பிப்ரவரி' },
    highlight: {
      en: 'Thai Pongal harvest thanksgiving, Uttarayanam & Thai Poosam',
      ta: 'தைப்பொங்கல், உத்தராயனம், தைப்பூசம்',
    },
  },
  {
    index: 11,
    id: 'maasi',
    name: { en: 'Maasi', ta: 'மாசி' },
    rasi: 'kumbam',
    season: { en: 'Pinpani · Late Dew', ta: 'பின்பனி' },
    startMonth: 2,
    startDay: 13,
    gregorianSpan: { en: 'Mid-Feb – Mid-Mar', ta: 'பிப்ரவரி – மார்ச்' },
    highlight: {
      en: 'Maasi Magam coastal temple bath & Maha Shivaratri',
      ta: 'மாசி மகம், மகா சிவராத்திரி',
    },
  },
  {
    index: 12,
    id: 'panguni',
    name: { en: 'Panguni', ta: 'பங்குனி' },
    rasi: 'meenam',
    season: { en: 'Pinpani · Late Dew', ta: 'பின்பனி' },
    startMonth: 3,
    startDay: 14,
    gregorianSpan: { en: 'Mid-Mar – Mid-Apr', ta: 'மார்ச் – ஏப்ரல்' },
    highlight: { en: 'Panguni Uthiram temple weddings across Tamil Nadu', ta: 'பங்குனி உத்திரம்' },
  },
];

/** Approximates the active Tamil solar month for any Gregorian date. */
export function approximateTamilMonth(date: Date): TamilMonthInfo {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const key = m * 100 + d;
  // Ordered chronologically within the calendar year (Jan..Dec)
  const ordered = [...TAMIL_MONTHS].sort(
    (a, b) => a.startMonth * 100 + a.startDay - (b.startMonth * 100 + b.startDay),
  );
  let match = ordered[ordered.length - 1]!; // Margazhi wraps across Dec 16 -> Jan 13
  for (const month of ordered) {
    if (key >= month.startMonth * 100 + month.startDay) {
      match = month;
    }
  }
  return match;
}

export interface BhavaInfo {
  readonly number: number;
  readonly sanskrit: string;
  readonly name: Localized;
  readonly domain: Localized;
  readonly summary: Localized;
}

/** The 12 Houses (Bhavas / Pavaangal) counted clockwise from Lagnam in a South Indian chart. */
export const JATHAGAM_BHAVAS: readonly BhavaInfo[] = [
  {
    number: 1,
    sanskrit: 'Tanu / Lagnam',
    name: { en: '1st · Lagnam (Self)', ta: '௧ · லக்னம் (தனு பாவம்)' },
    domain: { en: 'Identity, vitality & outlook', ta: 'உடல், ஆளுமை, தொடக்கம்' },
    summary: {
      en: 'The eastern horizon rising at birth. Anchors the entire chart and frames how a person meets the world.',
      ta: 'பிறக்கும்போது கிழக்கே உதிக்கும் ராசி. முழு ஜாதகத்தின் தொடக்கமும் ஆளுமையின் மையமும் இதுவே.',
    },
  },
  {
    number: 2,
    sanskrit: 'Dhana',
    name: { en: '2nd · Dhana (Speech & Family)', ta: '௨ · தனம் & வாக்கு' },
    domain: { en: 'Family, voice, nourishment & wealth', ta: 'குடும்பம், பேச்சு, செல்வம்' },
    summary: {
      en: 'Governs household roots, the warmth and clarity of speech, learning habits, and stored resources.',
      ta: 'குடும்பப் பிணைப்பு, வாக்கு வன்மை, கல்விப் பழக்கம், சேமிப்பு ஆகியவற்றைக் குறிக்கும் வீடு.',
    },
  },
  {
    number: 3,
    sanskrit: 'Sahaja',
    name: { en: '3rd · Sahaja (Courage & Craft)', ta: '௩ · சகோதரம் & வீரியம்' },
    domain: { en: 'Siblings, initiative, hands & short journeys', ta: 'சகோதரர், துணிவு, கைத்திறன்' },
    summary: {
      en: 'The house of self-effort, writing, music, siblings, and the willingness to take the first step.',
      ta: 'முயற்சி, எழுத்து, இசை, சகோதர உறவு மற்றும் புதிய அடி எடுத்துவைக்கும் துணிவு.',
    },
  },
  {
    number: 4,
    sanskrit: 'Sukha',
    name: { en: '4th · Sukha (Home & Mother)', ta: '௪ · சுகம் & தாயார்' },
    domain: {
      en: 'Mother, home, land, peace & foundational study',
      ta: 'தாய், வீடு, நிலம், மன அமைதி',
    },
    summary: {
      en: 'Where the heart rests: maternal care, shelter, heritage, vehicles, and inner contentment.',
      ta: 'தாய்ப்பாசம், இல்லம், நிலம், கல்வி அடித்தளம், உள்ளத்தின் அமைதி.',
    },
  },
  {
    number: 5,
    sanskrit: 'Putra',
    name: { en: '5th · Putra (Creativity & Wisdom)', ta: '௫ · பூர்வ புண்ணியம்' },
    domain: { en: 'Children, art, intellect & past merit', ta: 'குழந்தைகள், கலை, அறிவாற்றல்' },
    summary: {
      en: 'One of the auspicious trikona houses — linked to creative joy, discernment, mentorship, and lineage.',
      ta: 'திரிகோண வீடுகளில் ஒன்று — படைப்பாற்றல், நுண்ணறிவு, வழிபாடு மற்றும் சந்ததியைக் குறிக்கும்.',
    },
  },
  {
    number: 6,
    sanskrit: 'Ripu / Roga',
    name: { en: '6th · Shatru (Service & Resilience)', ta: '௬ · உழைப்பு & மீட்பு' },
    domain: { en: 'Daily routine, healing, competition & service', ta: 'அன்றாட ஒழுங்கு, நலம், சேவை' },
    summary: {
      en: 'Shows how a person handles obstacles, health habits, debts, and steady everyday discipline.',
      ta: 'சவால்களை எதிர்கொள்ளும் திறன், உடல் நலப் பழக்கம், விடாமுயற்சி, சேவை மனப்பான்மை.',
    },
  },
  {
    number: 7,
    sanskrit: 'Kalatra',
    name: { en: '7th · Kalatra (Partnership)', ta: '௭ · களத்திரம் (துணை)' },
    domain: { en: 'Marriage, agreements & mirrors', ta: 'திருமணம், கூட்டாண்மை, உறவு' },
    summary: {
      en: 'Directly opposite Lagnam on the western horizon — represents spouse, business allies, and reciprocity.',
      ta: 'லக்னத்திற்கு நேர் எதிர் வீடு — வாழ்க்கைத் துணை, கூட்டாளிகள், பரஸ்பர நம்பிக்கை.',
    },
  },
  {
    number: 8,
    sanskrit: 'Ayush',
    name: { en: '8th · Ayush (Depth & Renewal)', ta: '௮ · ஆயுள் & ஆழம்' },
    domain: { en: 'Longevity, research, mystery & turning points', ta: 'ஆயுள், ஆய்வு, மாற்றம்' },
    summary: {
      en: 'Associated with deep inquiry, shared legacies, quiet resilience, and life’s transformative chapters.',
      ta: 'ஆழ்ந்த ஆராய்ச்சி, மறைபொருள் அறிவு, நெருக்கடிகளில் மீண்டெழும் உள்ளுறுதி.',
    },
  },
  {
    number: 9,
    sanskrit: 'Bhagya / Dharma',
    name: { en: '9th · Bhagya (Dharma & Teachers)', ta: '௯ · பாக்கியம் & தர்மம்' },
    domain: { en: 'Father, teachers, pilgrimage & ethics', ta: 'தந்தை, குரு, அறம், பயணம்' },
    summary: {
      en: 'The highest trikona house: guiding philosophy, teachers, long journeys, and generous fortune.',
      ta: 'தந்தை, குருவருள், அறநெறி, நீண்ட பயணங்கள், உயர்கல்வி ஆகியவற்றைக் குறிக்கும் உயர்ந்த திரிகோணம்.',
    },
  },
  {
    number: 10,
    sanskrit: 'Karma',
    name: { en: '10th · Karma (Vocation & Legacy)', ta: '௧௦ · தொழில் & புகழ்' },
    domain: { en: 'Work, public contribution & craft', ta: 'தொழில், சமூகப் பங்களிப்பு' },
    summary: {
      en: 'The noon zenith of the chart — what one builds, teaches, and leaves for the wider community.',
      ta: 'வானின் உச்சி — ஒருவர் உலகிற்குச் செய்யும் பணி, கைவினை, பொறுப்பு மற்றும் நிலைக்கும் பெயர்.',
    },
  },
  {
    number: 11,
    sanskrit: 'Labha',
    name: { en: '11th · Labha (Community & Gains)', ta: '௧௧ · லாபம் & நட்பு' },
    domain: {
      en: 'Friendships, elder siblings & aspirations',
      ta: 'நண்பர்கள், மூத்தோர், நிறைவேறும் ஆசை',
    },
    summary: {
      en: 'Represents circles of fellowship, networks, harvests of past work, and shared hopes.',
      ta: 'நட்பு வட்டம், மூத்த சகோதரர், உழைப்பின் பலன், கூட்டாக அடையும் வளர்ச்சி.',
    },
  },
  {
    number: 12,
    sanskrit: 'Vyaya',
    name: { en: '12th · Virayam (Release & Distant Shores)', ta: '௧௨ · விரயம் & விடுதலை' },
    domain: { en: 'Rest, giving, distant lands & liberation', ta: 'ஓய்வு, ஈகை, தொலைநாடு, முக்தி' },
    summary: {
      en: 'Completes the circle — sleep, generosity, contemplative retreat, foreign lands, and letting go.',
      ta: 'வட்டத்தின் நிறைவு — அமைதியான ஓய்வு, தானம், வெளிநாட்டுத் தொடர்பு, பற்றற்ற நிம்மதி.',
    },
  },
];

export interface VimshottariStep {
  readonly graha: GrahaId;
  readonly years: number;
  readonly theme: Localized;
}

/** Traditional 120-year Vimshottari Mahadasa planetary order. */
export const VIMSHOTTARI_DASA: readonly VimshottariStep[] = [
  {
    graha: 'kethu',
    years: 7,
    theme: { en: 'Inner quiet, pruning & intuition', ta: 'உள்நோக்கம், தெளிவு, பற்றின்மை' },
  },
  {
    graha: 'sukran',
    years: 20,
    theme: { en: 'Art, harmony, comfort & relationships', ta: 'கலை, இனிமை, உறவு, வளமை' },
  },
  {
    graha: 'suriyan',
    years: 6,
    theme: { en: 'Clarity, leadership & self-trust', ta: 'தெளிவு, தலைமை, தன்னம்பிக்கை' },
  },
  {
    graha: 'chandran',
    years: 10,
    theme: { en: 'Empathy, home, travel & flow', ta: 'அன்பு, இல்லம், மன நெகிழ்வு' },
  },
  {
    graha: 'sevvai',
    years: 7,
    theme: { en: 'Action, courage, land & focus', ta: 'செயல், துணிவு, உறுதி' },
  },
  {
    graha: 'rahu',
    years: 18,
    theme: { en: 'Ambition, novelty & crossing borders', ta: 'புதுமை, விரிவு, எல்லை தாண்டல்' },
  },
  {
    graha: 'guru',
    years: 16,
    theme: { en: 'Learning, mentorship & generosity', ta: 'கல்வி, குருவருள், விரிவான பார்வை' },
  },
  {
    graha: 'sani',
    years: 19,
    theme: { en: 'Patience, craft, duty & endurance', ta: 'பொறுமை, கடமை, நிலைத்த உழைப்பு' },
  },
  {
    graha: 'budhan',
    years: 17,
    theme: { en: 'Language, commerce, wit & skill', ta: 'மொழி, வணிகம், நுண்ணறிவு' },
  },
];

export type GlossaryCategory = 'time' | 'sky' | 'chart' | 'tradition';

export interface GlossaryEntry {
  readonly id: string;
  readonly category: GlossaryCategory;
  readonly term: Localized;
  readonly transliteration: string;
  readonly meaning: Localized;
  /** Optional internal Naazhi route where learners can explore this concept deeper. */
  readonly href?: string;
}

/** 40 essential Tamil/Sanskrit jyotisha & astronomical terms explained cleanly without jargon. */
export const GLOSSARY_TERMS: readonly GlossaryEntry[] = [
  {
    id: 'naazhigai',
    category: 'time',
    term: { en: 'Naazhigai', ta: 'நாழிகை' },
    transliteration: 'Naazhigai / Ghaṭikā',
    meaning: {
      en: 'One-sixtieth of a solar day (24 minutes), counted from local sunrise and measured historically with a perforated copper water bowl.',
      ta: 'சூரிய உதயத்திலிருந்து கணக்கிடப்படும் நாளின் அறுபதில் ஒரு பங்கு (24 நிமிடம்); செம்பு நாழி வட்டிலால் அளக்கப்பட்டது.',
    },
  },
  {
    id: 'vinaadi',
    category: 'time',
    term: { en: 'Vinaadi', ta: 'விநாடி' },
    transliteration: 'Vinaadi / Vighaṭikā',
    meaning: {
      en: 'One-sixtieth of a naazhigai — exactly 24 modern seconds.',
      ta: 'ஒரு நாழிகையின் அறுபதில் ஒரு பங்கு — சரியாக 24 நொடிகள்.',
    },
  },
  {
    id: 'sirupozhudhu',
    category: 'time',
    term: { en: 'Sirupozhudhu', ta: 'சிறுபொழுது' },
    transliteration: 'Sirupozhudhu',
    meaning: {
      en: 'The six four-hour divisions of a day in Sangam Tamil literature: Kaalai, Nanpagal, Erpaadu, Maalai, Yaamam, and Vaigarai.',
      ta: 'சங்கத் தமிழ் மரபில் நாளின் ஆறு பிரிவுகள்: காலை, நண்பகல், எற்பாடு, மாலை, யாமம், வைகறை.',
    },
  },
  {
    id: 'panchangam',
    category: 'time',
    term: { en: 'Panchangam', ta: 'பஞ்சாங்கம்' },
    transliteration: 'Pañcāṅgam',
    meaning: {
      en: 'Literally “five limbs”: Thithi (lunar day), Vaaram (weekday), Nakshatram (lunar star), Yogam, and Karanam.',
      ta: '“ஐந்து அங்கங்கள்”: திதி, வாரம், நட்சத்திரம், யோகம், கரணம் ஆகிய ஐந்தையும் காட்டும் தமிழ் நாட்காட்டி.',
    },
  },
  {
    id: 'thithi',
    category: 'time',
    term: { en: 'Thithi', ta: 'திதி' },
    transliteration: 'Tithi',
    meaning: {
      en: 'A lunar day — the time taken for the Moon to move 12° ahead of the Sun. Fifteen waxing (Valarpirai) and fifteen waning (Theipirai) thithis form a lunar month.',
      ta: 'சூரியனிலிருந்து சந்திரன் 12 பாகை விலகும் காலம். வளர்பிறையில் 15, தேய்பிறையில் 15 திதிகள் உள்ளன.',
    },
  },
  {
    id: 'rahu-kalam',
    category: 'time',
    term: { en: 'Rahu Kalam', ta: 'ராகு காலம்' },
    transliteration: 'Rāhu Kālam',
    meaning: {
      en: 'One-eighth of local daylight (roughly 90 minutes) assigned to Rahu on each weekday; traditionally reserved for routine tasks rather than fresh beginnings.',
      ta: 'பகல் பொழுதின் எட்டில் ஒரு பங்கு (சுமார் 90 நிமிடம்) ராகுவுக்கு உரிய நேரம்; புதிய முயற்சிகளுக்குத் தவிர்க்கப்படும் மரபு.',
    },
  },
  {
    id: 'muhurtham',
    category: 'time',
    term: { en: 'Muhurtham', ta: 'முகூர்த்தம்' },
    transliteration: 'Muhūrtham',
    meaning: {
      en: 'A carefully chosen auspicious window of time for a wedding, housewarming, or venture, balancing star, thithi, and lagnam.',
      ta: 'திருமணம், புதுமனை புகுவிழா போன்ற நிகழ்வுகளுக்கு நட்சத்திரம், திதி, லக்னம் பார்த்துத் தேர்ந்தெடுக்கப்படும் சுப நேரம்.',
    },
  },
  {
    id: 'thirukanitham',
    category: 'tradition',
    term: { en: 'Thirukanitham', ta: 'திருக்கணிதம்' },
    transliteration: 'Tirukkaṇitam',
    meaning: {
      en: 'Observational, mathematically computed Tamil almanac tradition pioneered in print by Chintamani Ragoonatha Charry at Madras Observatory in 1869.',
      ta: '1869-இல் சென்னை வானாய்வக அறிஞர் சிந்தாமணி ரகுநாதாச்சாரியால் அச்சில் முன்னெடுக்கப்பட்ட துல்லியக் கணிதப் பஞ்சாங்க முறை.',
    },
  },
  {
    id: 'vakya',
    category: 'tradition',
    term: { en: 'Vakya Panchangam', ta: 'வாக்கிய பஞ்சாங்கம்' },
    transliteration: 'Vākya Pañcāṅgam',
    meaning: {
      en: 'Classical South Indian almanac computed from memorised verse tables (vakyas), still followed in many traditional Tamil temples and households.',
      ta: 'பழமையான செய்யுள் சூத்திரங்களின் (வாக்கியங்கள்) அடிப்படையில் கணிக்கப்படும் மரபுப் பஞ்சாங்கம்.',
    },
  },
  {
    id: 'ayanamsa',
    category: 'sky',
    term: { en: 'Ayanamsa', ta: 'அயனாம்சம்' },
    transliteration: 'Ayanāṁśa',
    meaning: {
      en: 'The ~24° angular difference between the moving tropical equinox and the fixed sidereal stars (Lahiri/Chitrapaksha is the Indian standard).',
      ta: 'நகரும் சாயன வட்டத்திற்கும் நிலையான நட்சத்திர (நிராயன) வட்டத்திற்கும் இடையே உள்ள சுமார் 24° வேறுபாடு.',
    },
  },
  {
    id: 'graha',
    category: 'sky',
    term: { en: 'Graha', ta: 'கிரகம்' },
    transliteration: 'Navagraham',
    meaning: {
      en: 'Literally “that which grasps or draws”. Tamil tradition reads nine grahas: Sun, Moon, five visible planets, and two lunar eclipse nodes (Rahu & Kethu).',
      ta: 'சூரியன், சந்திரன், ஐந்து கோள்கள் மற்றும் ராகு–கேது என்ற இரு நிழல் புள்ளிகள் ஆகிய ஒன்பது நவகிரகங்கள்.',
    },
  },
  {
    id: 'rasi',
    category: 'sky',
    term: { en: 'Rasi', ta: 'ராசி' },
    transliteration: 'Rāśi',
    meaning: {
      en: 'One of twelve 30° sidereal houses of the ecliptic. In Tamil tradition, your Janma Rasi is the house occupied by the Moon at birth.',
      ta: '360° வானத்தின் பன்னிரண்டு 30° பிரிவுகள். பிறக்கும்போது சந்திரன் நிற்கும் வீடே ஜென்ம ராசி.',
    },
  },
  {
    id: 'nakshatram',
    category: 'sky',
    term: { en: 'Nakshatram', ta: 'நட்சத்திரம்' },
    transliteration: 'Nakṣatram',
    meaning: {
      en: 'One of 27 lunar star mansions (13°20′ each) the Moon traverses over a sidereal month, each split into four padams.',
      ta: 'சந்திரன் ஒரு மாதத்தில் கடக்கும் 27 நட்சத்திர வீடுகள் (தலா 13°20′); ஒவ்வொன்றிலும் நான்கு பாதங்கள் உள்ளன.',
    },
  },
  {
    id: 'padam',
    category: 'sky',
    term: { en: 'Padam', ta: 'பாதம்' },
    transliteration: 'Pādam',
    meaning: {
      en: 'A quarter of a nakshatram (3°20′). Together 27 × 4 = 108 padams map directly onto the Navamsam chart.',
      ta: 'ஒரு நட்சத்திரத்தின் கால் பங்கு (3°20′). 27 × 4 = 108 பாதங்கள் நவாம்சக் கட்டத்துடன் இணைகின்றன.',
    },
  },
  {
    id: 'lagnam',
    category: 'chart',
    term: { en: 'Lagnam', ta: 'லக்னம்' },
    transliteration: 'Lagnam',
    meaning: {
      en: 'The sidereal rasi rising on the eastern horizon at the exact minute and place of birth; serves as the 1st Bhava of a Jathagam.',
      ta: 'பிறந்த நிமிடத்தில் கிழக்கு அடிவானில் உதிக்கும் ராசி; ஜாதகத்தின் முதல் வீடாகக் கொள்ளப்படுகிறது.',
    },
  },
  {
    id: 'bhava',
    category: 'chart',
    term: { en: 'Bhava', ta: 'பாவம் (வீடு)' },
    transliteration: 'Bhāva / Pāvam',
    meaning: {
      en: 'One of the 12 life domains counted clockwise from Lagnam — from self (1st) and family (2nd) to vocation (10th) and release (12th).',
      ta: 'லக்னத்திலிருந்து வலஞ்சுழியாக எண்ணப்படும் 12 வாழ்க்கைத் துறை வீடுகள்.',
    },
  },
  {
    id: 'navamsam',
    category: 'chart',
    term: { en: 'Navamsam', ta: 'நவாம்சம்' },
    transliteration: 'Navāṁśam (D-9)',
    meaning: {
      en: 'A harmonic ninth-division chart drawn beside the main Rasi Kattam to examine planetary strength, inner maturity, and partnerships.',
      ta: 'ஒவ்வொரு ராசியையும் ஒன்பதாகப் பிரித்து வரையப்படும் துணைக் கட்டம்; கிரக பலத்தையும் உறவுத் தெளிவையும் காட்டும்.',
    },
  },
  {
    id: 'uchcham',
    category: 'chart',
    term: { en: 'Uchcham & Neecham', ta: 'உச்சம் & நீசம்' },
    transliteration: 'Uccam / Nīcam',
    meaning: {
      en: 'Exaltation and debilitation — the rasis where a graha’s traditional qualities shine most effortlessly or work through quiet friction.',
      ta: 'ஒரு கிரகம் இயல்பாகப் பெரும் பலத்துடன் ஒளிரும் ராசி (உச்சம்) மற்றும் மென்மையாகப் போராடும் ராசி (நீசம்).',
    },
  },
  {
    id: 'dasa',
    category: 'chart',
    term: { en: 'Dasa & Bhukti', ta: 'தசா & புக்தி' },
    transliteration: 'Daśā / Bhukti',
    meaning: {
      en: 'Major planetary chapters (Mahadasa) and sub-chapters (Bhukti) unfolding across a 120-year Vimshottari timeline from one’s birth star.',
      ta: 'பிறந்த நட்சத்திரத்திலிருந்து 120 ஆண்டு விம்சோத்தரி சுழற்சியில் தொடரும் கிரகப் பெரும்பருவங்களும் உட்பருவங்களும்.',
    },
  },
  {
    id: 'peyarchi',
    category: 'sky',
    term: { en: 'Peyarchi (Transit)', ta: 'பெயர்ச்சி (கோசாரம்)' },
    transliteration: 'Peyarcci / Gocāram',
    meaning: {
      en: 'The live movement of slow planets — especially Guru (~1 year per rasi), Rahu/Kethu (~1.5 years), and Sani (~2.5 years) — from one rasi to the next.',
      ta: 'குரு, ராகு–கேது, சனி போன்ற கிரகங்கள் ஒரு ராசியிலிருந்து அடுத்த ராசிக்கு நகரும் நிகழ்வு.',
    },
  },
  {
    id: 'porutham',
    category: 'tradition',
    term: { en: 'Thirumana Porutham', ta: 'திருமணப் பொருத்தம்' },
    transliteration: 'Poruttam',
    meaning: {
      en: 'Ten traditional compatibility lenses comparing two birth nakshatras — meant for conversation and reflection, never fear.',
      ta: 'இரு பிறப்பு நட்சத்திரங்களை ஒப்பிடும் பத்து மரபுப் பொருத்தங்கள் — அச்சத்திற்கல்ல, புரிதலுக்கான பார்வை.',
    },
  },
  {
    id: 'chandrashtamam',
    category: 'time',
    term: { en: 'Chandrashtamam', ta: 'சந்திராஷ்டமம்' },
    transliteration: 'Candrāṣṭamam',
    meaning: {
      en: 'The ~2.25 days each month when the transiting Moon passes through the 8th rasi from a person’s Janma Rasi; traditionally a time for calm pacing.',
      ta: 'கோசார சந்திரன் உங்கள் ஜென்ம ராசியிலிருந்து 8-ஆம் ராசியில் சஞ்சரிக்கும் சுமார் இரண்டேகால் நாட்கள்; நிதானமாகச் செயல்படும் காலம்.',
    },
  },
  {
    id: 'olai-chuvadi',
    category: 'tradition',
    term: { en: 'Panai Olai Chuvadi', ta: 'பனை ஓலைச்சுவடி' },
    transliteration: 'Paṉai Ōlai',
    meaning: {
      en: 'Cured palmyra palm-leaf manuscripts etched with an iron stylus (ezhuthani) and bound between wooden sattam boards — how Tamil astronomy survived centuries.',
      ta: 'எழுத்தாணியால் எழுதப்பட்டு மரச் சட்டங்களில் கட்டப்பட்ட பனை ஓலை நூல்கள் — தமிழ் வானியலைத் தலைமுறைகள் கடந்தும் காத்தவை.',
    },
  },
  {
    id: 'sikku-kolam',
    category: 'tradition',
    term: { en: 'Sikku Kolam', ta: 'சிக்கு கோலம்' },
    transliteration: 'Cikku Kōlam',
    meaning: {
      en: 'A mathematical closed-loop rice-flour drawing woven around a grid of pulli dots at dawn, studied as formal array grammars in computer science.',
      ta: 'அதிகாலையில் புள்ளிகளைச் சுற்றி மூடிய கோடுகளால் பின்னப்படும் கணித அழகுடைய தமிழ்க் கோலக் கலை.',
    },
    href: '/numerology',
  },
  {
    id: 'hora',
    category: 'time',
    term: { en: 'Hora (Orai)', ta: 'ஓரை (ஹோரை)' },
    transliteration: 'Ōrai / Horā',
    meaning: {
      en: 'One of 24 planetary hours counted from local sunrise in the Chaldean sequence (Surya → Sukra → Budha → Chandra → Sani → Guru → Sevvai).',
      ta: 'சூரிய உதயத்திலிருந்து தொடங்கும் 24 கிரக மணி நேரப் பிரிவுகள்; ஒவ்வொரு மணிக்கும் ஒரு கிரகம் அதிபதியாக வரும்.',
    },
    href: '/today',
  },
  {
    id: 'gowri-panchangam',
    category: 'time',
    term: { en: 'Gowri Panchangam', ta: 'கௌரி பஞ்சாங்கம்' },
    transliteration: 'Gauri Pañcāṅgam',
    meaning: {
      en: 'A South Indian 8-part day and 8-part night timing matrix naming calm windows like Amirdham, Uthi, and Dhanam alongside quiet windows like Visham and Rogam.',
      ta: 'பகலை 8, இரவை 8 என 16 பகுதிகளாகப் பிரித்து அமிர்தம், உத்தி, தனம் போன்ற நல்ல நேரங்களைக் காட்டும் தமிழக முறை.',
    },
    href: '/today',
  },
  {
    id: 'soolam',
    category: 'time',
    term: { en: 'Soolam & Parigaram', ta: 'சூலம் & பரிகாரம்' },
    transliteration: 'Śūlam / Parikāram',
    meaning: {
      en: 'The traditional travel-direction compass tied to each weekday (e.g. East on Monday & Saturday), paired with a gentle culinary parigaram like curd or milk.',
      ta: 'ஒவ்வொரு கிழமைக்கும் பயணத் திசையைக் குறிக்கும் மரபுக் கணிப்பு மற்றும் அதற்கான எளிய உணவுப் பரிகாரம்.',
    },
    href: '/today',
  },
  {
    id: 'ayanam',
    category: 'sky',
    term: { en: 'Uttarayanam & Dakshinayanam', ta: 'உத்தராயணம் & தட்சிணாயனம்' },
    transliteration: 'Uttarāyaṇam / Dakṣiṇāyaṇam',
    meaning: {
      en: 'The two solar halves of the year: Uttarayanam (Thai to Aani, northward Sun) and Dakshinayanam (Aadi to Margazhi, southward Sun).',
      ta: 'சூரியனின் வடதிசைப் பயணம் (தை–ஆனி, உத்தராயணம்) மற்றும் தென்திசைப் பயணம் (ஆடி–மார்கழி, தட்சிணாயனம்).',
    },
    href: '/calendar',
  },
  {
    id: 'samvatsara',
    category: 'time',
    term: { en: 'Samvatsara (60-Year Cycle)', ta: '60 தமிழ் ஆண்டுகள் (ஸம்வத்ஸரம்)' },
    transliteration: 'Saṁvatsara',
    meaning: {
      en: 'The 60-year named Tamil year wheel from Prabhava to Akshaya, born from the astronomical resonance of 5 Jupiter orbits and 2 Saturn orbits.',
      ta: 'பிரபவ முதல் அட்சய வரை சுழலும் 60 தமிழ் ஆண்டுப் பெயர்கள் — குரு 5 சுற்றும் சனி 2 சுற்றும் இணையும் வானியல் காலம்.',
    },
    href: '/learn/sixty-tamil-years-and-seasons',
  },
  {
    id: 'perumpoludhu',
    category: 'time',
    term: { en: 'Perumpoludhu (Six Seasons)', ta: 'பெரும்பொழுது (அறுபருவம்)' },
    transliteration: 'Perumpoludu',
    meaning: {
      en: 'The six two-month Sangam Tamil seasons: Ila-venil, Mudhu-venil, Kaar, Koodhir, Mun-pani, and Pin-pani.',
      ta: 'தொல்காப்பியம் கூறும் ஆறு பெரும் பருவங்கள்: இளவேனில், முதுவேனில், கார், கூதிர், முன்பனி, பின்பனி.',
    },
    href: '/learn/sixty-tamil-years-and-seasons',
  },
  {
    id: 'kari-naal',
    category: 'time',
    term: { en: 'Kari Naal', ta: 'கரிநாள்' },
    transliteration: 'Karināḷ',
    meaning: {
      en: 'Fixed solar dates in each Tamil month traditionally set aside for routine reflection rather than grand ceremonies.',
      ta: 'ஒவ்வொரு தமிழ் மாதத்திலும் சுப நிகழ்வுகளுக்குத் தவிர்த்து அன்றாடப் பணிகளுக்கு ஒதுக்கப்படும் குறிப்பிட்ட சூரிய நாட்கள்.',
    },
    href: '/today',
  },
  {
    id: 'nokku-naal',
    category: 'sky',
    term: { en: 'Mel / Keel / Sama Nokku Naal', ta: 'மேல்நோக்கு / கீழ்நோக்கு / சமநோக்கு நாள்' },
    transliteration: 'Nōkku Nāḷ',
    meaning: {
      en: 'Agricultural and architectural star classification grouping the 27 nakshatras into upward-looking (building, planting trees), downward-looking (wells, roots), and level days.',
      ta: '27 நட்சத்திரங்களைக் கட்டிடம்/மரம் நடல் (மேல்நோக்கு), கிணறு/அடித்தளம் (கீழ்நோக்கு), சமநிலை (சமநோக்கு) எனப் பிரிக்கும் தமிழ் மரபு.',
    },
    href: '/today',
  },
  {
    id: 'natpu-pagai',
    category: 'chart',
    term: { en: 'Natpu, Pagai & Samam', ta: 'நட்பு, பகை, சமம்' },
    transliteration: 'Naṭpu / Pakai / Samam',
    meaning: {
      en: 'Planetary friendship, enmity, and neutrality — the classical court of affinities that reveals whether a graha feels welcomed or tested in another graha’s rasi.',
      ta: 'ஒன்பது கிரகங்களுக்கிடையேயான இயற்கை நட்பு, பகை, சமம் என்ற உறவு அமைப்பு.',
    },
    href: '/learn/graha-friendships',
  },
  {
    id: 'yogakaraka',
    category: 'chart',
    term: { en: 'Yogakaraka', ta: 'யோககாரகன்' },
    transliteration: 'Yogakāraka',
    meaning: {
      en: 'A single graha that simultaneously owns both a Kendra (1, 4, 7, 10) and a Trikona (1, 5, 9) house for a given Lagnam, acting as the chart’s chief benefactor.',
      ta: 'ஒரு லக்னத்திற்குக் கேந்திரம் மற்றும் திரிகோணம் இரண்டிற்கும் அதிபதியாக வரும் மிகச்சிறந்த நற்பலன் கிரகம்.',
    },
    href: '/learn/graha-friendships',
  },
  {
    id: 'varga-kattam',
    category: 'chart',
    term: { en: 'Varga Kattam (Divisional Charts)', ta: 'வர்க்கக் கட்டங்கள்' },
    transliteration: 'Varga / Shodasavarga',
    meaning: {
      en: 'Sixteen harmonic micro-charts (like Navamsam D-9, Drekkana D-3, Dasamsam D-10) created by dividing each 30° rasi into equal arcs to study specific life domains.',
      ta: 'ராசியை நுட்பமாகப் பகுத்து வரையப்படும் நவாம்சம், திரேக்காணம், தசாம்சம் உள்ளிட்ட 16 துணை வரைபடங்கள்.',
    },
    href: '/learn/varga-divisional-charts',
  },
  {
    id: 'vargottamam',
    category: 'chart',
    term: { en: 'Vargottamam', ta: 'வர்க்கோத்தமம்' },
    transliteration: 'Vargottamam',
    meaning: {
      en: 'When a graha or Lagnam occupies the exact same rasi in both the Rasi chart (D-1) and the Navamsam chart (D-9), lending steady inner clarity.',
      ta: 'ஒரு கிரகம் ராசி கட்டத்திலும் நவாம்ச கட்டத்திலும் ஒரே ராசியில் நிற்கும் வலுவான அமைப்பு.',
    },
    href: '/learn/varga-divisional-charts',
  },
  {
    id: 'drekkana',
    category: 'chart',
    term: { en: 'Drekkana (D-3)', ta: 'திரேக்காணம்' },
    transliteration: 'Drekkāṇa',
    meaning: {
      en: 'The third-division Varga chart splitting each 30° rasi into three 10° decans, studied for initiative, courage, and sibling bonds.',
      ta: 'ஒவ்வொரு ராசியையும் மூன்று 10° பாகங்களாகப் பிரித்துத் துணிவு, முயற்சி, சகோதர உறவுகளைக் காட்டும் கட்டம்.',
    },
    href: '/learn/varga-divisional-charts',
  },
  {
    id: 'rajju-porutham',
    category: 'tradition',
    term: { en: 'Rajju Porutham', ta: 'ரஜ்ஜுப் பொருத்தம்' },
    transliteration: 'Rajju Poruttam',
    meaning: {
      en: 'One of the central Ten Poruthams in Tamil matching, grouping the 27 stars into five body zones (foot, thigh, navel, neck, crown) to seek complementary rhythm.',
      ta: '27 நட்சத்திரங்களை ஐந்து பிரிவுகளாகப் பகுத்து, இணையரின் வாழ்க்கைப் பயண சமநிலையை ஆராயும் முதன்மைப் பொருத்தம்.',
    },
    href: '/learn/thirumana-porutham',
  },
  {
    id: 'tarabalam',
    category: 'sky',
    term: { en: 'Tarabalam', ta: 'தாரா பலம்' },
    transliteration: 'Tārābalam',
    meaning: {
      en: 'Counting from one’s birth star to today’s transiting Moon star in groups of nine to gauge whether the day’s star rhythm feels effortless or deliberate.',
      ta: 'ஜென்ம நட்சத்திரத்திலிருந்து இன்றைய நட்சத்திரத்தை ஒன்பதாக எண்ணி, இன்றைய நாளின் இணக்கத்தை அறியும் முறை.',
    },
    href: '/nakshatras',
  },
  {
    id: 'pancha-pakshi',
    category: 'tradition',
    term: { en: 'Pancha Pakshi Shastram', ta: 'பஞ்சபட்சி சாஸ்திரம்' },
    transliteration: 'Pañca Pakṣi',
    meaning: {
      en: 'A uniquely Tamil Siddhar timing tradition mapping birth stars to five symbolic birds (Vulture, Owl, Crow, Cock, Peacock) cycling through five daily states of energy.',
      ta: 'பிறந்த நட்சத்திரத்தை ஐந்து பறவைகளோடு இணைத்து, நாளின் ஆற்றல் நிலைகளைக் கணிக்கும் தனித்துவத் தமிழ் சித்தர் கலை.',
    },
    href: '/learn',
  },
];
