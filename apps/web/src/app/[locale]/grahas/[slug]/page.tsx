import { findGraha, getNakshatra, getRasi, GRAHAS } from '@naazhi/content';
import { GRAHA_IDS, type RasiId } from '@naazhi/core';
import { LOCALES, pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { Reveal, SplitText } from '@naazhi/motion';
import { buttonClasses, Container, Eyebrow, GRAHA_WORLDS, KuduFrame } from '@naazhi/ui';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { KaveriDeltaMap } from '@/components/illustrations/kaveri-delta-map';
import { GrahaStage } from '@/features/grahas/graha-stage';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => GRAHA_IDS.map((slug) => ({ locale, slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const graha = findGraha(slug);
  if (!graha) return {};
  const name = pick(graha.name, locale);
  const title =
    locale === 'en'
      ? `${name} (${graha.transliteration}): ${pick(graha.epithet, locale)}`
      : `${name}: ${pick(graha.epithet, locale)}`;
  return buildMetadata({
    locale,
    path: `/grahas/${slug}`,
    title,
    description: pick(graha.summary, locale),
    type: 'article',
  });
}

const label =
  'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case';

export default async function GrahaPage({ params }: Props) {
  const { locale, slug } = await params;
  const graha = findGraha(slug);
  if (!graha) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const index = GRAHAS.findIndex((g) => g.id === graha.id);
  const prev = GRAHAS[(index + GRAHAS.length - 1) % GRAHAS.length]!;
  const next = GRAHAS[(index + 1) % GRAHAS.length]!;
  const name = pick(graha.name, locale);
  const other = locale === 'ta' ? graha.name.en : graha.name.ta;
  const rasi = (id: RasiId | null) => (id ? pick(getRasi(id).name, locale) : t('none'));

  const facts: [string, string][] = [
    [t('number'), String(graha.number)],
    ...(graha.weekday ? [[t('weekday'), pick(graha.weekday, locale)] as [string, string]] : []),
    [t('colour'), pick(graha.colour, locale)],
    [t('gem'), pick(graha.gem, locale)],
    [t('metal'), pick(graha.metal, locale)],
    [t('grain'), pick(graha.grain, locale)],
    [t('deity'), pick(graha.deity, locale)],
    [t('dasa'), t('years', { n: graha.dasaYears })],
  ];
  const placements: [string, string][] = [
    [t('owns'), graha.owns.length ? graha.owns.map((id) => rasi(id)).join(', ') : t('none')],
    [t('exalted'), rasi(graha.exalted)],
    [t('debilitated'), rasi(graha.debilitated)],
    [t('nature'), pick(graha.nature, locale)],
  ];

  const world = GRAHA_WORLDS[graha.id];

  return (
    <article
      style={{
        ['--graha' as string]: world.accent,
        background: `radial-gradient(ellipse 72% 32% at 68% 8%, ${world.glow}, transparent 68%)`,
      }}
    >
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('grahas'), path: '/grahas' },
          { name, path: `/grahas/${graha.id}` },
        ])}
      />

      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-16 sm:pt-32 lg:min-h-[100svh] lg:grid-cols-12 lg:pb-10"
      >
        <div className="order-2 space-y-8 lg:order-1 lg:col-span-6">
          <Eyebrow>
            <Link href="/grahas" className="hover:text-ink">
              {t('eyebrow')}
            </Link>
            <span className="text-gold">{String(graha.number).padStart(2, '0')} / 09</span>
          </Eyebrow>
          <div className="space-y-3">
            <h1 className="font-display text-[clamp(4rem,11vw,10.5rem)] leading-[0.85] tracking-[-0.03em] text-ink lang-ta:text-[clamp(2.8rem,7vw,6.2rem)] lang-ta:leading-[1.15]">
              <SplitText text={name} by="letters" immediate lang={locale} />
            </h1>
            <p className="font-display text-[clamp(1.6rem,3vw,2.6rem)] text-ink-soft italic lang-ta:not-italic">
              {other} · {graha.sanskrit}
            </p>
          </div>
          <p className="max-w-xl text-[1.15rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.25rem]">
            {pick(graha.summary, locale)}
          </p>
          <p className="flex items-center gap-4 border-t border-line pt-5 font-display text-2xl text-ink">
            <span className="glyph text-3xl text-gold">{graha.glyph}</span>
            {pick(graha.epithet, locale)}
          </p>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-6">
          <GrahaStage
            graha={graha.id}
            label={name}
            color={graha.visual.base}
            hint={t('dragHint')}
          />
        </div>
      </Container>

      <Container size="wide">
        <Reveal as="dl" stagger className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {facts.map(([k, v]) => (
            <div
              key={k}
              className="space-y-2 border-line py-6 pr-4 odd:border-r md:border-r md:pl-6 md:first:pl-0 md:[&:nth-child(4n)]:border-r-0 [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:nth-child(n+5)]:border-t"
            >
              <dt className={label}>{k}</dt>
              <dd className="font-display text-[1.65rem] leading-tight text-ink lang-ta:text-xl">
                {v}
              </dd>
            </div>
          ))}
        </Reveal>
      </Container>

      <Container size="wide" className="grid gap-14 py-24 sm:py-32 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className={`${label} lg:sticky lg:top-28`}>{t('story')}</p>
        </div>
        <Reveal className="space-y-7 lg:col-span-6">
          {pick(graha.story, locale).map((p, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? 'font-display text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.25] text-pretty text-ink lang-ta:text-[1.2rem] lang-ta:leading-[1.75]'
                  : 'text-[1.15rem] leading-[1.75] text-pretty text-ink-soft'
              }
            >
              {p}
            </p>
          ))}
        </Reveal>
        <aside className="space-y-5 lg:col-span-3">
          <p className={label}>{t('signifies')}</p>
          <ul className="border-t border-line">
            {pick(graha.signifies, locale).map((s) => (
              <li key={s} className="border-b border-line py-3 text-ink">
                {s}
              </li>
            ))}
          </ul>
        </aside>
      </Container>

      <Container size="wide" className="space-y-16 pb-24">
        <Reveal as="dl" stagger className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {placements.map(([k, v]) => (
            <div
              key={k}
              className="space-y-2 border-b border-line py-6 sm:pr-6 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className={label}>{k}</dt>
              <dd className="font-display text-2xl text-ink lang-ta:text-xl">{v}</dd>
            </div>
          ))}
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          <p className={`${label} lg:col-span-3`}>{t('nakshatras')}</p>
          <ul className="flex flex-wrap gap-x-10 gap-y-4 lg:col-span-9">
            {graha.nakshatras.map((id) => (
              <li key={id}>
                <Link
                  href={`/nakshatras/${id}`}
                  className="font-display text-[clamp(1.8rem,3vw,2.8rem)] leading-none text-ink transition-colors hover:text-gold-bright lang-ta:text-[1.6rem]"
                >
                  {pick(getNakshatra(id).name, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Reveal>
          <KuduFrame crown className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className={`${label} flex items-center gap-2`}>
                <MapPin className="size-4 text-gold" aria-hidden /> {t('temple')} ·{' '}
                {toTamilNumerals(graha.number)}
              </p>
              <p className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] text-ink lang-ta:text-[1.8rem]">
                {pick(graha.temple.name, locale)}
              </p>
              <p className="text-gold-bright/90">{pick(graha.temple.place, locale)}</p>
              <p className="text-base leading-relaxed text-ink-soft">
                {pick(graha.temple.note, locale)}
              </p>
              <Link
                href={`/numbers/${graha.number}`}
                className={buttonClasses({ variant: 'primary', size: 'sm', className: 'mt-2' })}
              >
                {t('numberLink', { n: graha.number })}{' '}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <div className="lg:col-span-7">
              <KaveriDeltaMap locale={locale} activeGraha={graha.id} />
            </div>
          </KuduFrame>
        </Reveal>
      </Container>

      <nav className="border-t border-line" aria-label={t('all')}>
        <Container size="wide" className="grid sm:grid-cols-2">
          {[
            { g: prev, dir: 'prev' as const },
            { g: next, dir: 'next' as const },
          ].map(({ g, dir }) => (
            <Link
              key={dir}
              href={`/grahas/${g.id}`}
              className={`group flex items-center gap-6 py-10 sm:py-14 ${dir === 'next' ? 'border-t border-line sm:flex-row-reverse sm:border-t-0 sm:border-l sm:pl-10 sm:text-right' : 'sm:pr-10'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
              <img
                src={`/portraits/${g.id}.webp`}
                alt=""
                loading="lazy"
                className="size-20 object-contain transition-transform duration-700 ease-out-expo group-hover:scale-110 sm:size-28"
              />
              <span className="space-y-1">
                <span
                  className={`${label} flex items-center gap-2 ${dir === 'next' ? 'sm:justify-end' : ''}`}
                >
                  {dir === 'prev' && <ArrowLeft className="size-3.5" aria-hidden />}
                  {String(g.number).padStart(2, '0')}
                  {dir === 'next' && <ArrowRight className="size-3.5" aria-hidden />}
                </span>
                <span className="block font-display text-4xl text-ink lang-ta:text-3xl">
                  {pick(g.name, locale)}
                </span>
              </span>
            </Link>
          ))}
        </Container>
      </nav>
    </article>
  );
}
