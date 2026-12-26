'use client';

import { LOCALE_LABELS, LOCALES, type Locale } from '@naazhi/i18n';
import { cn } from '@naazhi/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/** Switches language and keeps you on the same page. */
export function LocaleSwitch({ className }: { className?: string }) {
  const t = useTranslations('controls');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const feedback = useFeedback();
  const [pending, startTransition] = useTransition();

  const change = (next: Locale) => {
    if (next === locale) return;
    feedback.play('toggle');
    startTransition(() => {
      // @ts-expect-error -- params always match the current pathname
      router.replace({ pathname, params }, { locale: next, scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label={t('language')}
      className={cn(
        'chola-bevel-sm inline-flex items-center gap-0.5 border border-line-strong bg-surface/85 p-0.5 text-[0.78rem]',
        pending && 'opacity-60',
        className,
      )}
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => change(l)}
          className={cn(
            'chola-bevel-sm inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 transition-colors duration-300',
            l === locale
              ? 'bg-gold/22 font-medium text-gold-bright'
              : 'text-ink-soft hover:text-ink',
          )}
        >
          {l === locale && <span aria-hidden className="size-1.5 rounded-full bg-kungumam" />}
          {LOCALE_LABELS[l].native}
        </button>
      ))}
    </div>
  );
}
