import { ELEMENT_LABEL, getGraha, MODALITY_LABEL, NAKSHATRAS, RASIS } from '@naazhi/content';
import { RASI_IDS, type RasiId } from '@naazhi/core';
import { LOCALES, pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import {
  AdhishthanaRule,
  Container,
  Eyebrow,
  GRAHA_WORLDS,
  OlaiSurface,
  SouthIndianChart,
  type ChartHouseData,
  type SouthIndianRasiId,
} from '@naazhi/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => RASI_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const rasi = RASIS.find((r) => r.id === slug);
  if (!rasi) return {};
  const name = pick(rasi.name, locale);
  const title = locale === 'en' ? `${name} (${rasi.western}) · Tamil Rasi` : `${name} ராசி`;
  return buildMetadata({
    locale,
    path: `/rasis/${slug}`,
    title,
    description: pick(rasi.summary, locale),
    type: 'article',
  });
}

export default async function RasiDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const rasi = RASIS.find((r) => r.id === slug);
  if (!rasi) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'rasis' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const lord = getGraha(rasi.lord);
  const world = GRAHA_WORLDS[lord.id];
  const name = pick(rasi.name, locale);
  const other = locale === 'ta' ? rasi.name.en : rasi.name.ta;

  const stars = NAKSHATRAS.filter((n) => n.rasis.includes(rasi.id as RasiId));
  const prev = RASIS[(rasi.index + RASIS.length - 1) % RASIS.length]!;
  const next = RASIS[(rasi.index + 1) % RASIS.length]!;

  const houses: Partial<Record<SouthIndianRasiId, ChartHouseData>> = Object.fromEntries(
    RASIS.map((r) => [
      r.id,
      {
        id: r.id,
        name: pick(r.name, locale),
        altName: locale === 'ta' ? r.name.en : r.name.ta,
        occupants: r.id === rasi.id ? [{ id: lord.id, label: pick(lord.name, locale) }] : [],
      } satisfies ChartHouseData,
    ]),
  );

  const label =
    'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case';

  return (
    <article
      style={{
        background: `radial-gradient(ellipse 68% 42% at 68% 12%, ${world.glow}, transparent 65%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('rasis'), path: '/rasis' },
          { name, path: `/rasis/${rasi.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-20 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-6">
          <Eyebrow>
            <Link href="/rasis" className="hover:text-ink">
              {t('eyebrow')}
            </Link>
            <span className="text-gold">
              {toTamilNumerals(rasi.index + 1)} · {String(rasi.index + 1).padStart(2, '0')} / 12
            </span>
          </Eyebrow>
          <div className="space-y-2">
            <h1 className="font-display text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.9] text-ink lang-ta:text-[clamp(2.4rem,5.5vw,4.8rem)] lang-ta:leading-[1.18]">
              {name}
            </h1>
            <p className="font-display text-2xl text-ink-soft italic lang-ta:not-italic">
              {other} · {rasi.western} · <span className="glyph text-gold">{rasi.glyph}</span>
            </p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
            {pick(rasi.summary, locale)}
          </p>

          <dl className="grid grid-cols-2 gap-6 border-y border-line py-6">
            <div>
              <dt className={label}>{t('lord')}</dt>
              <dd className="mt-1.5">
                <Link
                  href={`/grahas/${lord.id}`}
                  className="inline-flex items-center gap-2.5 font-display text-2xl text-gold-bright hover:underline"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                  <img
                    src={`/portraits/${lord.id}.webp`}
                    alt=""
                    className="size-7 object-contain"
                  />
                  {pick(lord.name, locale)}
                </Link>
              </dd>
            </div>
            <div>
              <dt className={label}>{t('symbol')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">{pick(rasi.symbol, locale)}</dd>
            </div>
            <div>
              <dt className={label}>{t('element')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">
                {pick(ELEMENT_LABEL[rasi.element], locale)}
              </dd>
            </div>
            <div>
              <dt className={label}>{t('modality')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">
                {pick(MODALITY_LABEL[rasi.modality], locale)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6">
          <OlaiSurface sattam>
            <SouthIndianChart
              houses={houses}
              activeId={rasi.id}
              tone="olai"
              center={
                <div className="space-y-1">
                  <span className="glyph text-3xl text-gold">{rasi.glyph}</span>
                  <p className="font-display text-2xl text-olai-ink">{name}</p>
                  <p className="font-mono text-[0.65rem] text-olai-soft uppercase">
                    {rasi.index * 30}° – {(rasi.index + 1) * 30}°
                  </p>
                </div>
              }
            />
          </OlaiSurface>
        </div>
      </Container>

      <Container size="wide" className="space-y-8 pb-24">
        <AdhishthanaRule numeral={toTamilNumerals(stars.length)} label={t('nakshatrasIn')} />
        <div className="grid gap-5 sm:grid-cols-3">
          {stars.map((s) => (
            <Link
              key={s.id}
              href={`/nakshatras/${s.id}`}
              className="group space-y-4 border border-line bg-surface p-6 transition-colors hover:border-gold"
            >
              <NakshatraAsterism index={s.index} className="h-16 w-full" />
              <div className="space-y-1">
                <p className="font-mono text-[0.65rem] text-gold uppercase">
                  {toTamilNumerals(s.index + 1)} / 27
                </p>
                <h2 className="font-display text-2xl text-ink group-hover:text-gold-bright">
                  {pick(s.name, locale)}
                </h2>
                <p className="text-sm text-ink-soft">{pick(s.summary, locale)}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>

      <nav className="border-t border-line" aria-label={t('all')}>
        <Container size="wide" className="grid sm:grid-cols-2">
          <Link href={`/rasis/${prev.id}`} className="group flex items-center gap-4 py-10 sm:pr-10">
            <ArrowLeft className="size-4 text-gold" aria-hidden />
            <div>
              <span className={label}>{toTamilNumerals(prev.index + 1)} / 12</span>
              <span className="block font-display text-3xl text-ink group-hover:text-gold-bright">
                {pick(prev.name, locale)}
              </span>
            </div>
          </Link>
          <Link
            href={`/rasis/${next.id}`}
            className="group flex items-center justify-end gap-4 border-t border-line py-10 text-right sm:border-t-0 sm:border-l sm:pl-10"
          >
            <div>
              <span className={label}>{toTamilNumerals(next.index + 1)} / 12</span>
              <span className="block font-display text-3xl text-ink group-hover:text-gold-bright">
                {pick(next.name, locale)}
              </span>
            </div>
            <ArrowRight className="size-4 text-gold" aria-hidden />
          </Link>
        </Container>
      </nav>
    </article>
  );
}
