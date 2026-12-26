import { GANA_LABEL, getGraha, getRasi, NAKSHATRAS } from '@naazhi/content';
import { NAKSHATRA_IDS } from '@naazhi/core';
import { LOCALES, pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { Container, Eyebrow, GRAHA_WORLDS, KuduFrame } from '@naazhi/ui';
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
  return LOCALES.flatMap((locale) => NAKSHATRA_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const star = NAKSHATRAS.find((n) => n.id === slug);
  if (!star) return {};
  const name = pick(star.name, locale);
  const title =
    locale === 'en' ? `${name} (${star.sanskrit}) · Tamil Nakshatra` : `${name} நட்சத்திரம்`;
  return buildMetadata({
    locale,
    path: `/nakshatras/${slug}`,
    title,
    description: pick(star.summary, locale),
    type: 'article',
  });
}

export default async function NakshatraDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const star = NAKSHATRAS.find((n) => n.id === slug);
  if (!star) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'nakshatras' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const lord = getGraha(star.lord);
  const world = GRAHA_WORLDS[lord.id];
  const name = pick(star.name, locale);
  const other = locale === 'ta' ? star.name.en : star.name.ta;
  const prev = NAKSHATRAS[(star.index + NAKSHATRAS.length - 1) % NAKSHATRAS.length]!;
  const next = NAKSHATRAS[(star.index + 1) % NAKSHATRAS.length]!;

  const label =
    'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case';

  const startDeg = (star.index * (360 / 27)).toFixed(2);
  const endDeg = ((star.index + 1) * (360 / 27)).toFixed(2);

  return (
    <article
      style={{
        background: `radial-gradient(ellipse 68% 42% at 68% 12%, ${world.glow}, transparent 65%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('nakshatras'), path: '/nakshatras' },
          { name, path: `/nakshatras/${star.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-24 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          <Eyebrow>
            <Link href="/nakshatras" className="hover:text-ink">
              {t('eyebrow')}
            </Link>
            <span className="text-gold">
              {toTamilNumerals(star.index + 1)} · {String(star.index + 1).padStart(2, '0')} / 27
            </span>
          </Eyebrow>
          <div className="space-y-2">
            <h1 className="font-display text-[clamp(3rem,7.5vw,7rem)] leading-[0.92] text-ink lang-ta:text-[clamp(2.3rem,5vw,4.6rem)] lang-ta:leading-[1.18]">
              {name}
            </h1>
            <p className="font-display text-2xl text-ink-soft italic lang-ta:not-italic">
              {other} · {star.sanskrit} · {startDeg}° – {endDeg}°
            </p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
            {pick(star.summary, locale)}
          </p>

          <dl className="grid grid-cols-2 gap-6 border-y border-line py-6 sm:grid-cols-3">
            <div>
              <dt className={label}>{t('lord')}</dt>
              <dd className="mt-1.5">
                <Link
                  href={`/grahas/${lord.id}`}
                  className="inline-flex items-center gap-2 font-display text-2xl text-gold-bright hover:underline"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                  <img
                    src={`/portraits/${lord.id}.webp`}
                    alt=""
                    className="size-6 object-contain"
                  />
                  {pick(lord.name, locale)}
                </Link>
              </dd>
            </div>
            <div>
              <dt className={label}>{t('deity')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">{pick(star.deity, locale)}</dd>
            </div>
            <div>
              <dt className={label}>{t('symbol')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">{pick(star.symbol, locale)}</dd>
            </div>
            <div>
              <dt className={label}>{t('gana')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">
                {pick(GANA_LABEL[star.gana], locale)}
              </dd>
            </div>
            <div>
              <dt className={label}>{t('yoni')}</dt>
              <dd className="mt-1.5 font-display text-2xl text-ink">{pick(star.yoni, locale)}</dd>
            </div>
            <div>
              <dt className={label}>{t('rasis')}</dt>
              <dd className="mt-1.5 flex flex-wrap gap-2">
                {star.rasis.map((rid) => (
                  <Link
                    key={rid}
                    href={`/rasis/${rid}`}
                    className="font-display text-xl text-gold-bright hover:underline"
                  >
                    {pick(getRasi(rid).name, locale)}
                  </Link>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <KuduFrame
            crown
            className="flex flex-col items-center gap-4 bg-surface/80 p-8 text-center"
          >
            <NakshatraAsterism index={star.index} className="h-44 w-full" />
            <p className="font-mono text-xs tracking-[0.18em] text-gold uppercase">
              {startDeg}° – {endDeg}° SIDEREAL · 4 PADAMS
            </p>
          </KuduFrame>
        </div>
      </Container>

      <nav className="border-t border-line" aria-label={t('all')}>
        <Container size="wide" className="grid sm:grid-cols-2">
          <Link
            href={`/nakshatras/${prev.id}`}
            className="group flex items-center gap-4 py-10 sm:pr-10"
          >
            <ArrowLeft className="size-4 text-gold" aria-hidden />
            <div>
              <span className={label}>{toTamilNumerals(prev.index + 1)} / 27</span>
              <span className="block font-display text-3xl text-ink group-hover:text-gold-bright">
                {pick(prev.name, locale)}
              </span>
            </div>
          </Link>
          <Link
            href={`/nakshatras/${next.id}`}
            className="group flex items-center justify-end gap-4 border-t border-line py-10 text-right sm:border-t-0 sm:border-l sm:pl-10"
          >
            <div>
              <span className={label}>{toTamilNumerals(next.index + 1)} / 27</span>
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
