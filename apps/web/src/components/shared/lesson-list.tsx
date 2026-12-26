import { LESSONS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/** Lessons as a typographic table of contents: number, title, description, reading time. */
export async function LessonList({ locale, limit }: { locale: Locale; limit?: number }) {
  const t = await getTranslations({ locale, namespace: 'learn' });
  const lessons = [...LESSONS].sort((a, b) => a.order - b.order).slice(0, limit);
  return (
    <ol className="border-t border-line">
      {lessons.map((lesson) => (
        <li key={lesson.slug}>
          <Link
            href={`/learn/${lesson.slug}`}
            className="group grid gap-x-8 gap-y-2 border-b border-line py-7 sm:grid-cols-[4rem_1fr_auto] sm:py-9 lg:grid-cols-[5rem_1fr_1fr_auto]"
          >
            <span className="font-mono text-xs tracking-[0.2em] text-muted">
              {String(lesson.order).padStart(2, '0')}
            </span>
            <span className="font-display text-[clamp(1.7rem,2.8vw,2.6rem)] leading-[1.05] text-ink transition-transform duration-700 ease-out-expo group-hover:translate-x-2 lang-ta:text-[clamp(1.35rem,2.2vw,2rem)] lang-ta:leading-snug">
              {pick(lesson.title, locale)}
            </span>
            <span className="text-ink-soft sm:col-start-2 lg:col-start-3 lg:row-start-1">
              {pick(lesson.description, locale)}
            </span>
            <span className="flex items-center gap-3 font-mono text-[0.7rem] tracking-[0.18em] whitespace-nowrap text-muted uppercase sm:col-start-3 sm:row-start-1 lg:col-start-4 lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
              {t('minutes', { n: lesson.minutes })}
              <ArrowUpRight
                className="size-4 text-gold transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
