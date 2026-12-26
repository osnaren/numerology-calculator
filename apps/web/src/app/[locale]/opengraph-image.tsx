import { LOCALES, MESSAGES, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi, Tamil astrology beautifully explained';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  await params;
  const m = MESSAGES.en;
  // Social cards are drawn by Satori, which cannot shape Tamil script (vowel signs land in
  // the wrong place), so every card uses the English text plus the Tamil brand mark.
  return ogCard({
    eyebrow: m.brand.tagline,
    title: m.home.title,
    planet: 'guru',
  });
}
