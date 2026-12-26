import { getGraha, getNumber } from '@naazhi/content';
import { isRootNumber, ROOT_NUMBERS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { buttonClasses, Container, Eyebrow } from '@naazhi/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { GrahaStage } from '@/features/grahas/graha-stage';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; n: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ROOT_NUMBERS.map((n) => ({ locale, n: String(n) })));
}
export const dynamicParams = false;

function parse(n: string) {
  const value = Number(n);
  return isRootNumber(value) ? value : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, n } = await params;
  const value = parse(n);
  if (!value) return {};
  const content = getNumber(value);
  const graha = getGraha(content.graha);
  const title =
    locale === 'ta'
      ? `எண் ${value}: ${pick(content.title, locale)}`
      : `Number ${value}: ${pick(content.title, locale)}`;
  return buildMetadata({
    locale,
    path: `/numbers/${value}`,
    title: `${title} · ${pick(graha.name, locale)}`,
    description: pick(content.summary, locale),
    type: 'article',
  });
}

export default async function NumberPage({ params }: Props) {
  const { locale, n } = await params;
  const value = parse(n);
  if (!value) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numbers' });
  const g = await getTranslations({ locale, namespace: 'grahas' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const content = getNumber(value);
  const graha = getGraha(content.graha);
  const prev = value === 1 ? 9 : value - 1;
  const next = value === 9 ? 1 : value + 1;

  const label =
    'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';
  const columns = [
    { k: t('keywords'), items: pick(content.keywords, locale) },
    { k: t('strengths'), items: pick(content.strengths, locale) },
    { k: t('challenges'), items: pick(content.challenges, locale) },
  ];

  return (
    <article style={{ ['--graha' as string]: graha.visual.base }}>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numbers'), path: '/numbers' },
          { name: String(value), path: `/numbers/${value}` },
        ])}
      />
      <Container
        size="wide"
        className="grid items-center gap-12 pt-28 pb-16 sm:pt-32 lg:grid-cols-12"
      >
        <div className="space-y-8 lg:col-span-7">
          <Eyebrow>
            <Link href="/numbers" className="hover:text-ink">
              {t('eyebrow')}
            </Link>
          </Eyebrow>
          <div className="flex items-end gap-6 sm:gap-10">
            <span
              aria-hidden
              className="font-display text-[clamp(9rem,22vw,18rem)] leading-[0.75] text-gold-bright tabular-nums"
            >
              {value}
            </span>
            <h1 className="pb-3 font-display text-[clamp(2.4rem,5vw,4.8rem)] leading-[0.95] text-balance text-ink lang-ta:text-[clamp(1.9rem,3.4vw,3.2rem)] lang-ta:leading-[1.25]">
              <span className="sr-only">{value} · </span>
              {pick(content.title, locale)}
            </h1>
          </div>
          <p className="max-w-xl text-[1.15rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.25rem]">
            {pick(content.summary, locale)}
          </p>
          <p className="flex items-center gap-3 border-t border-line pt-5 text-ink-soft">
            {t('ruledBy')}
            <Link
              href={`/grahas/${graha.id}`}
              className="font-display text-2xl text-ink underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
            >
              {pick(graha.name, locale)}
            </Link>
          </p>
        </div>
        <div className="lg:col-span-5">
          <GrahaStage
            graha={graha.id}
            label={pick(graha.name, locale)}
            color={graha.visual.base}
            hint={g('dragHint')}
          />
        </div>
      </Container>

      <Container size="wide" className="space-y-20 pb-24">
        <Reveal stagger className="grid gap-10 border-t border-line pt-10 md:grid-cols-3">
          {columns.map((col) => (
            <div key={col.k} className="space-y-4">
              <p className={label}>{col.k}</p>
              <ul className="space-y-2">
                {col.items.map((x) => (
                  <li
                    key={x}
                    className="font-display text-2xl leading-snug text-ink lang-ta:text-lg"
                  >
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          <p className={`${label} lg:col-span-3`}>{t('reading')}</p>
          <Reveal className="space-y-6 lg:col-span-6">
            {pick(content.reading, locale).map((p, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? 'font-display text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.25] text-pretty text-ink lang-ta:text-[1.3rem] lang-ta:leading-[1.7]'
                    : 'text-[1.15rem] leading-[1.75] text-pretty text-ink-soft'
                }
              >
                {p}
              </p>
            ))}
          </Reveal>
          <aside className="space-y-4 lg:col-span-3">
            <p className={label}>{t('friendly')}</p>
            <p className="flex gap-5 font-display text-5xl">
              {content.friendly.map((f) => (
                <Link key={f} href={`/numbers/${f}`} className="text-ink hover:text-gold-bright">
                  {f}
                </Link>
              ))}
            </p>
          </aside>
        </div>
      </Container>

      <nav className="border-t border-line" aria-label={t('all')}>
        <Container size="wide" className="flex items-center justify-between gap-4 py-10">
          <Link
            href={`/numbers/${prev}`}
            className="group flex items-center gap-4 font-display text-5xl text-ink"
          >
            <ArrowLeft
              className="size-5 text-muted transition-transform group-hover:-translate-x-1"
              aria-hidden
            />{' '}
            {prev}
          </Link>
          <Link href="/numerology" className={buttonClasses()}>
            {t('calculate')} <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href={`/numbers/${next}`}
            className="group flex items-center gap-4 font-display text-5xl text-ink"
          >
            {next}{' '}
            <ArrowRight
              className="size-5 text-muted transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Container>
      </nav>
    </article>
  );
}
