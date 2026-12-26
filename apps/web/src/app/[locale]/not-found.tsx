import { buttonClasses, Container, Kolam } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <Container
      size="prose"
      className="flex min-h-[80vh] flex-col items-center justify-center space-y-8 pt-32 text-center"
    >
      <Kolam className="size-24 animate-spin-slow opacity-70" />
      <h1 className="font-display text-5xl font-light text-ink">{t('title')}</h1>
      <p className="text-lg text-ink-soft">{t('body')}</p>
      <Link href="/" className={buttonClasses()}>
        {t('home')}
      </Link>
    </Container>
  );
}
