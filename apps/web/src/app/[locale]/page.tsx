import { getGraha, RASIS, ELEMENT_LABEL, MODALITY_LABEL } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container, KuduFrame } from '@naazhi/ui';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { KaveriDeltaMap } from '@/components/illustrations/kaveri-delta-map';
import { SITE } from '@/config/site';
import { NameKolamAct } from '@/features/home/acts/name-kolam-act';
import { SanctumLedgeAct } from '@/features/home/acts/sanctum-ledge-act';
import { SkyFoldChartAct, type RasiPreviewItem } from '@/features/home/acts/sky-fold-chart-act';
import { CelestialScrollJourney } from '@/features/home/celestial-scroll-journey';
import { ScrollCompass } from '@/features/home/scroll-compass';
import { grahaCards } from '@/lib/content/graha-cards';
import { JsonLd, organization } from '@/lib/seo/json-ld';
import { localizedUrl } from '@/lib/seo/metadata';
import { TOOLS } from '@/registry/tools';

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const a7 = await getTranslations({ locale, namespace: 'home.acts.act7' });
  const brand = await getTranslations({ locale, namespace: 'brand' });

  const grahas = grahaCards(locale);
  const rasis: RasiPreviewItem[] = RASIS.map((r) => {
    const lord = getGraha(r.lord);
    return {
      id: r.id,
      name: pick(r.name, locale),
      altName: locale === 'ta' ? r.name.en : r.name.ta,
      glyph: r.glyph,
      symbol: pick(r.symbol, locale),
      lordName: pick(lord.name, locale),
      lordId: lord.id,
      element: pick(ELEMENT_LABEL[r.element], locale),
      modality: pick(MODALITY_LABEL[r.modality], locale),
      summary: pick(r.summary, locale),
    };
  });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: brand('name'),
          alternateName: locale === 'ta' ? SITE.name : SITE.nameTa,
          url: localizedUrl(locale, '/'),
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          description: t('lead'),
          publisher: organization,
        }}
      />

      {/* Right-edge 60-Naazhigai Chapter Compass */}
      <ScrollCompass />

      {/* Acts I–III: Continuous Scroll-Driven 3D Choreography (Eclipse -> Flying 9 Grahas -> 3D Brass Astrolabe) */}
      <CelestialScrollJourney grahas={grahas} />

      {/* Act IV: The Fold — Warm Panai Olai South Indian Square Chart */}
      <SkyFoldChartAct rasis={rasis} />

      {/* Act V: Your Name as a Living Sikku Kolam */}
      <NameKolamAct defaultName={t('numbers.example')} grahas={grahas} />

      {/* Act VI: The Sanctum Ledge — Nachiarkoil Brass Lamps for Live & Upcoming Tools */}
      <SanctumLedgeAct tools={TOOLS} locale={locale} />

      {/* Act VII: Kaveri Delta Nine Shrine Towns + Why Naazhi */}
      <section id="act-7" className="relative py-20 sm:py-28">
        <Container size="wide" className="space-y-12">
          <AdhishthanaRule numeral={a7('numeral')} label={a7('eyebrow')} />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <h2 className="font-display text-[clamp(2.2rem,4.5vw,3.9rem)] leading-[1.02] text-balance text-ink lang-ta:text-[clamp(1.8rem,3.4vw,2.9rem)] lang-ta:leading-[1.24]">
                {a7('title')}
              </h2>
              <p className="text-base leading-relaxed text-ink-soft">{a7('body')}</p>
              <blockquote className="border-l-2 border-gold/60 pl-5 font-display text-xl leading-snug text-ink/90 italic sm:text-2xl lang-ta:not-italic">
                {brand('meaning')}
              </blockquote>
            </div>
            <KuduFrame crown className="p-4 sm:p-7 lg:col-span-7">
              <KaveriDeltaMap locale={locale} activeGraha="suriyan" />
            </KuduFrame>
          </div>
        </Container>
      </section>
    </>
  );
}
