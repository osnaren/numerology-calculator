import type { Localized } from '@naazhi/i18n';

export type ToolStatus = 'live' | 'building' | 'planned';
export type ToolPillar = 'explore' | 'learn' | 'calculate' | 'today';
/** Distinguishes interactive calculators/instruments from reference atlas and lessons. */
export type ToolKind = 'instrument' | 'atlas' | 'learn';
export type ToolIcon =
  | 'numbers'
  | 'grahas'
  | 'book'
  | 'star'
  | 'orbit'
  | 'calendar'
  | 'clock'
  | 'chart'
  | 'timeline'
  | 'rings'
  | 'name'
  | 'sunrise'
  | 'sparkle';

export interface Tool {
  readonly id: string;
  /** Path without the locale prefix. Only live tools need one. */
  readonly href?: string;
  readonly title: Localized;
  readonly description: Localized;
  readonly icon: ToolIcon;
  readonly pillar: ToolPillar;
  readonly kind: ToolKind;
  readonly status: ToolStatus;
  readonly phase: number;
  /** Shown in the main navigation. */
  readonly nav?: boolean;
}

/**
 * The single list of everything Naazhi offers or will offer. Navigation, the home page grid,
 * the roadmap and the sitemap all read from here, so adding a tool is one entry plus its
 * feature folder and route.
 */
export const TOOLS: readonly Tool[] = [
  {
    id: 'today',
    href: '/today',
    title: { en: 'Today in Tamil time', ta: 'இன்றைய தமிழ் நேரம்' },
    description: {
      en: 'Live Naazhigai water clock, local sunrise/sunset, ruling graha, Rahu Kalam, Yamagandam, Gulikai and Nalla Neram per city.',
      ta: 'நேரடி நாழிகை வட்டில், சூரிய உதயம், ராகு காலம், எமகண்டம், குளிகை, நல்ல நேரம் — ஊர் வாரியாக.',
    },
    icon: 'clock',
    pillar: 'today',
    kind: 'instrument',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'numerology',
    href: '/numerology',
    title: { en: 'Name numerology', ta: 'பெயர் எண் கணிதம்' },
    description: {
      en: 'Count a name letter by letter in Chaldean or Pythagorean, generate your personal Sikku Kolam, and meet its ruling graha.',
      ta: 'கல்தேய அல்லது பித்தகோரஸ் முறையில் பெயரை எழுத்து எழுத்தாகக் கணக்கிட்டு, தனிப்பட்ட சிக்கு கோலத்தையும் ஆளும் கிரகத்தையும் அறியுங்கள்.',
    },
    icon: 'name',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'calendar',
    href: '/calendar',
    title: { en: 'Tamil calendar, bhavas & dasa', ta: 'தமிழ் நாட்காட்டி, பாவங்கள் & தசா' },
    description: {
      en: 'The 12 Tamil solar months, interactive 12-house Lagnam simulator, and 120-year Vimshottari dasa wheel.',
      ta: '12 தமிழ் மாதங்கள், லக்னம் மாறும் 12 பாவக் கட்டம், 120 ஆண்டு விம்சோத்தரி தசா வரிசை.',
    },
    icon: 'calendar',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
  },
  {
    id: 'grahas',
    href: '/grahas',
    title: { en: 'The nine grahas', ta: 'நவகிரகங்கள்' },
    description: {
      en: 'Days, colours, gems, grains, stars and the Navagraha temples of Tamil Nadu.',
      ta: 'நாள், நிறம், ரத்தினம், தானியம், நட்சத்திரம், தமிழ்நாட்டின் நவகிரகத் தலங்கள்.',
    },
    icon: 'grahas',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'rasis',
    href: '/rasis',
    title: { en: 'Twelve rasis', ta: 'பன்னிரண்டு ராசிகள்' },
    description: {
      en: 'The twelve fixed houses of the South Indian square chart, with lords and elements.',
      ta: 'தென்னிந்திய சதுரக் கட்டத்தின் 12 ராசிகள், அதிபதிகள், பூதங்கள் மற்றும் சின்னங்கள்.',
    },
    icon: 'chart',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'nakshatras',
    href: '/nakshatras',
    title: { en: 'Twenty-seven nakshatras', ta: 'இருபத்தேழு நட்சத்திரங்கள்' },
    description: {
      en: 'Every lunar star mansion along the ecliptic, with asterisms, deities and Vimshottari lords.',
      ta: 'சந்திரன் கடக்கும் 27 நட்சத்திரங்கள், விண்மீன் வடிவங்கள், தேவதைகள், அதிபதிகள்.',
    },
    icon: 'star',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'numbers',
    href: '/numbers',
    title: { en: 'Numbers 1 to 9', ta: 'எண்கள் 1 முதல் 9' },
    description: {
      en: 'What tradition says about each root number and the graha behind it.',
      ta: 'ஒவ்வொரு மூல எண்ணைப் பற்றியும் அதன் கிரகத்தைப் பற்றியும் மரபு சொல்வது.',
    },
    icon: 'numbers',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'learn',
    href: '/learn',
    title: { en: 'Lessons', ta: 'பாடங்கள்' },
    description: {
      en: 'Eight illustrated lessons on josiyam, its history, the grahas, rasis, bhavas, panchangam and dasa.',
      ta: 'ஜோதிடம், அதன் வரலாறு, கிரகங்கள், ராசிகள், பாவங்கள், பஞ்சாங்கம், தசா பற்றிய எட்டுப் பாடங்கள்.',
    },
    icon: 'book',
    pillar: 'learn',
    kind: 'learn',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'glossary',
    href: '/glossary',
    title: { en: 'Tamil astrology glossary', ta: 'ஜோதிடச் சொற்களஞ்சியம்' },
    description: {
      en: 'Searchable bilingual guide to 24 essential Tamil and Sanskrit sky-craft terms.',
      ta: 'நாழிகை முதல் நவாம்சம் வரை 24 முக்கிய தமிழ் ஜோதிடச் சொற்களுக்கான எளிய விளக்கங்கள்.',
    },
    icon: 'book',
    pillar: 'learn',
    kind: 'learn',
    status: 'live',
    phase: 1,
  },
  {
    id: 'sky',
    title: { en: 'Live sky explorer', ta: 'நேரடி வான் ஆய்வு' },
    description: {
      en: 'See where every graha stands right now, then scrub time to any day.',
      ta: 'ஒவ்வொரு கிரகமும் இப்போது எங்கே உள்ளது எனப் பார்த்து, எந்த நாளுக்கும் காலத்தை நகர்த்துங்கள்.',
    },
    icon: 'orbit',
    pillar: 'explore',
    kind: 'instrument',
    status: 'planned',
    phase: 2,
  },
  {
    id: 'rasi-nakshatra',
    title: { en: 'Rasi, nakshatra and lagnam finder', ta: 'ராசி, நட்சத்திரம், லக்னம் கணிப்பான்' },
    description: {
      en: 'Find your birth rasi, star and padam from your birth time, with the reasoning shown.',
      ta: 'பிறந்த நேரத்தைக் கொண்டு உங்கள் ராசி, நட்சத்திரம், பாதத்தைக் கணக்குடன் காணுங்கள்.',
    },
    icon: 'star',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 2,
  },
  {
    id: 'panchangam',
    title: { en: 'Full daily panchangam', ta: 'முழு தினசரி பஞ்சாங்கம்' },
    description: {
      en: 'Thithi, nakshatram, yogam, karanam and Gowri panchangam for your city, with exact transition times.',
      ta: 'உங்கள் ஊருக்கான திதி, நட்சத்திரம், யோகம், கரணம், கௌரி பஞ்சாங்கம் — சரியான முடிவு நேரத்துடன்.',
    },
    icon: 'calendar',
    pillar: 'today',
    kind: 'instrument',
    status: 'building',
    phase: 2,
  },
  {
    id: 'rasi-palan',
    title: { en: 'Daily rasi palan', ta: 'தினசரி ராசி பலன்' },
    description: {
      en: 'The day for each rasi, read from where the Moon and grahas are travelling.',
      ta: 'சந்திரனும் கிரகங்களும் செல்லும் இடத்தைக் கொண்டு ஒவ்வொரு ராசிக்கும் இன்றைய நாள்.',
    },
    icon: 'sunrise',
    pillar: 'today',
    kind: 'instrument',
    status: 'planned',
    phase: 3,
  },
  {
    id: 'jathagam',
    title: { en: 'Jathagam generator', ta: 'ஜாதகக் கட்டம்' },
    description: {
      en: 'Your South Indian rasi and navamsam charts, drawn and explained square by square.',
      ta: 'தென்னிந்திய முறையில் ராசி, நவாம்சக் கட்டங்கள், ஒவ்வொரு கட்டமாக விளக்கத்துடன்.',
    },
    icon: 'chart',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 4,
  },
  {
    id: 'dasa',
    title: { en: 'Dasa and bhukti timeline', ta: 'தசா புக்தி காலவரிசை' },
    description: {
      en: 'Your Vimshottari dasa periods as a timeline you can scroll through.',
      ta: 'உங்கள் விம்சோத்தரி தசா காலங்கள், உருட்டிப் பார்க்கக்கூடிய காலவரிசையாக.',
    },
    icon: 'timeline',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 4,
  },
  {
    id: 'porutham',
    title: { en: 'Thirumana porutham', ta: 'திருமணப் பொருத்தம்' },
    description: {
      en: 'All ten poruthams for a match, each one explained, never reduced to a scary score.',
      ta: 'பத்துப் பொருத்தங்களும், ஒவ்வொன்றும் விளக்கத்துடன், பயமுறுத்தும் மதிப்பெண்ணாக அல்ல.',
    },
    icon: 'rings',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 5,
  },
  {
    id: 'baby-names',
    title: { en: 'Names by nakshatra', ta: 'நட்சத்திரப்படி பெயர்கள்' },
    description: {
      en: 'Name sounds for each nakshatra padam, with their numbers.',
      ta: 'ஒவ்வொரு நட்சத்திரப் பாதத்துக்கும் உரிய பெயர் எழுத்துகள், எண்களுடன்.',
    },
    icon: 'sparkle',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 5,
  },
  {
    id: 'muhurtham',
    title: { en: 'Muhurtham finder', ta: 'முகூர்த்த நாள் தேடல்' },
    description: {
      en: 'Find auspicious days for an event, with the reasons for each day.',
      ta: 'ஒரு நிகழ்வுக்கான நல்ல நாட்களை, ஒவ்வொரு நாளுக்குமான காரணங்களுடன் கண்டறியுங்கள்.',
    },
    icon: 'sunrise',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'planned',
    phase: 5,
  },
];

export const liveTools = (): Tool[] => TOOLS.filter((t) => t.status === 'live');
export const navTools = (): Tool[] => TOOLS.filter((t) => t.nav && t.href);
export const instrumentTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'instrument');
export const atlasTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'atlas');
export const learnTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'learn');
