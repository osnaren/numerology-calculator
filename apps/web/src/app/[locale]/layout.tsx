import { LOCALES, type Locale } from '@naazhi/i18n';
import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Kavivanar,
  Noto_Sans_Tamil,
  Noto_Serif_Tamil,
  Tiro_Tamil,
} from 'next/font/google';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { AppProviders } from '@/components/providers/app-providers';
import { LamplightLayer } from '@/components/shared/lamplight-layer';
import { StageHost } from '@/components/stage/stage-host';
import { SITE } from '@/config/site';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo/metadata';
import '../globals.css';

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
});
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});
const tiroTamil = Tiro_Tamil({
  subsets: ['tamil'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-tiro-tamil',
  display: 'swap',
});
const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ['tamil'],
  style: ['normal', 'italic'],
  variable: '--font-noto-serif-tamil',
  display: 'swap',
});
const notoSansTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  variable: '--font-noto-sans-tamil',
  display: 'swap',
});
const kavivanar = Kavivanar({
  subsets: ['tamil'],
  weight: '400',
  variable: '--font-kavivanar',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: SITE.themeColor,
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'home' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${brand('name')} · ${brand('tagline')}`, template: `%s · ${brand('name')}` },
    applicationName: brand('name'),
    authors: [{ name: SITE.author }],
    creator: SITE.author,
    category: 'education',
    keywords:
      locale === 'ta'
        ? ['ஜோதிடம்', 'எண் கணிதம்', 'பெயர் எண்', 'நவகிரகம்', 'ராசி', 'நட்சத்திரம்', 'பஞ்சாங்கம்', 'நாழி']
        : [
            'Tamil astrology',
            'josiyam',
            'numerology',
            'name numerology',
            'Chaldean numerology',
            'navagraha',
            'rasi',
            'nakshatra',
            'panchangam',
          ],
    formatDetection: { telephone: false },
    appleWebApp: { capable: true, title: brand('name'), statusBarStyle: 'black-translucent' },
    ...buildMetadata({
      locale,
      path: '/',
      title: `${brand('name')} · ${brand('tagline')}`,
      description: t('lead'),
      absoluteTitle: true,
    }),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${instrument.variable} ${geist.variable} ${geistMono.variable} ${tiroTamil.variable} ${notoSerifTamil.variable} ${notoSansTamil.variable} ${kavivanar.variable}`}
    >
      <body className="grain">
        <NextIntlClientProvider>
          <AppProviders>
            <a
              href="#main"
              className="sr-only z-50 rounded-full bg-gold px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
            >
              {t('skip')}
            </a>
            <LamplightLayer />
            <StageHost />
            <SiteHeader locale={locale as Locale} />
            <main id="main" className="relative z-[1]">
              {children}
            </main>
            <div className="relative z-[1]">
              <SiteFooter locale={locale as Locale} />
            </div>
          </AppProviders>
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
