import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, toTamilNumerals, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Container } from '@naazhi/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { LessonDiagram } from '@/components/illustrations/lesson-diagrams';
import { PageHeader } from '@/components/shared/page-header';
import { SITE } from '@/config/site';
import {
  LessonCompletionBanner,
  LessonFaqAccordion,
  LessonSidebar,
  ReadingProgressBar,
} from '@/features/learn/lesson-reader';
import { LessonInteractiveLab } from '@/features/learn/lesson-widgets';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd, organization } from '@/lib/seo/json-ld';
import { buildMetadata, localizedUrl } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LESSONS.map((l) => ({ locale, slug: l.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = findLesson(slug);
  if (!lesson) return {};
  return buildMetadata({
    locale,
    path: `/learn/${slug}`,
    title: pick(lesson.title, locale),
    description: pick(lesson.description, locale),
    type: 'article',
  });
}

const slugify = (s: string, i: number) =>
  `section-${i + 1}-${s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)}`;

export default async function LessonPage({ params }: Props) {
  const { locale, slug } = await params;
  const lesson = findLesson(slug);
  if (!lesson) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const prev = LESSONS.find((l) => l.order === lesson.order - 1) ?? null;
  const next = LESSONS.find((l) => l.order === lesson.order + 1) ?? LESSONS[0]!;
  const title = pick(lesson.title, locale);
  const lang = locale === 'ta' ? 'ta-IN' : 'en-IN';
  const tocSections = lesson.sections.map((section, i) => ({
    id: slugify(pick(section.heading, 'en'), i),
    heading: pick(section.heading, locale),
  }));

  return (
    <>
      <ReadingProgressBar />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          description: pick(lesson.description, locale),
          inLanguage: lang,
          url: localizedUrl(locale, `/learn/${slug}`),
          mainEntityOfPage: localizedUrl(locale, `/learn/${slug}`),
          author: organization,
          publisher: organization,
          image: `${SITE.url}/${locale}/learn/${slug}/opengraph-image`,
          timeRequired: `PT${lesson.minutes}M`,
        }}
      />
      {lesson.faq.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            inLanguage: lang,
            mainEntity: lesson.faq.map((f) => ({
              '@type': 'Question',
              name: pick(f.q, locale),
              acceptedAnswer: { '@type': 'Answer', text: pick(f.a, locale) },
            })),
          }}
        />
      )}
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
          { name: title, path: `/learn/${slug}` },
        ])}
      />
      <PageHeader
        eyebrow={`${t('lesson', { n: lesson.order })} · ${t('minutes', { n: lesson.minutes })}`}
        title={title}
        lead={pick(lesson.description, locale)}
        locale={locale}
      />
      <Container size="wide" className="grid gap-12 pb-24 lg:grid-cols-12">
        <LessonSidebar
          slug={lesson.slug}
          locale={locale}
          contentsLabel={t('contents')}
          sections={tocSections}
        />

        <article className="space-y-14 lg:col-span-8">
          <LessonDiagram slug={lesson.slug} locale={locale} />

          {lesson.sections.map((section, i) => {
            const id = tocSections[i]!.id;
            const paragraphs = pick(section.body, locale);
            return (
              <Reveal
                as="section"
                key={i}
                aria-labelledby={id}
                className="scroll-mt-28 space-y-5"
                id={`s-${id}`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-tamil-serif text-base text-gold-bright">
                    {toTamilNumerals(i + 1)}
                  </span>
                  <span className="h-px w-8 bg-gold/40" aria-hidden />
                  <span className="font-mono text-xs text-muted">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h2
                  id={id}
                  className="scroll-mt-28 font-display text-[clamp(1.9rem,3.2vw,2.8rem)] leading-[1.08] text-ink lang-ta:text-[1.75rem] lang-ta:leading-snug"
                >
                  {pick(section.heading, locale)}
                </h2>
                {paragraphs.map((p, j) => (
                  <p
                    key={j}
                    className={
                      j === 0 && i === 0
                        ? 'text-[1.24rem] leading-[1.78] font-normal text-pretty text-ink'
                        : 'text-[1.12rem] leading-[1.82] text-pretty text-ink-soft'
                    }
                  >
                    {p}
                  </p>
                ))}
              </Reveal>
            );
          })}

          {/* Live Interactive Lab embedded right inside matching lessons */}
          <LessonInteractiveLab slug={lesson.slug} locale={locale} />

          <LessonCompletionBanner slug={lesson.slug} locale={locale} />

          <LessonFaqAccordion
            title={t('faq')}
            items={lesson.faq.map((f) => ({ q: pick(f.q, locale), a: pick(f.a, locale) }))}
          />
        </article>
      </Container>

      <nav className="border-t border-line" aria-label={t('next')}>
        <Container size="wide" className="grid gap-6 py-14 sm:grid-cols-2 sm:py-16">
          <div>
            {prev && (
              <Link
                href={`/learn/${prev.slug}`}
                className="group flex flex-col gap-2 border border-line bg-surface/65 p-6 transition-colors hover:border-gold"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase">
                  <ArrowLeft className="size-3.5" aria-hidden />
                  {String(prev.order).padStart(2, '0')}
                </span>
                <span className="font-display text-2xl text-ink group-hover:text-gold-bright">
                  {pick(prev.title, locale)}
                </span>
              </Link>
            )}
          </div>
          <div>
            <Link
              href={`/learn/${next.slug}`}
              className="group flex flex-col items-end gap-2 border border-line bg-surface/65 p-6 text-right transition-colors hover:border-gold"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase">
                {t('next')} · {String(next.order).padStart(2, '0')}
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
              <span className="font-display text-2xl text-ink group-hover:text-gold-bright">
                {pick(next.title, locale)}
              </span>
            </Link>
          </div>
        </Container>
      </nav>
    </>
  );
}
