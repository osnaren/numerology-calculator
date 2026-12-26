import { findLesson, LESSONS } from '@naazhi/content';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi lesson';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LESSONS.map((l) => ({ locale, slug: l.slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { slug } = await params;
  const lesson = findLesson(slug) ?? LESSONS[0]!;
  // Social cards are drawn by Satori, which cannot shape Tamil script (vowel signs land in
  // the wrong place), so every card uses the English text plus the Tamil brand mark.
  return ogCard({
    eyebrow: `Lesson ${lesson.order}`,
    title: pick(lesson.title, 'en'),
    subtitle: pick(lesson.description, 'en'),
  });
}
