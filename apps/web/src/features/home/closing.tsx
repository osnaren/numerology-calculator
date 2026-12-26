import { PHASES } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { buttonClasses, Container, Eyebrow, cn } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/** Where Naazhi is going, then what the name means. */
export async function Closing({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home.closing' });
  const r = await getTranslations({ locale, namespace: 'roadmap' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return (
    <>
      <section className="py-24 sm:py-32">
        <Container size="wide" className="space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-5">
              <Eyebrow>
                <span className="text-gold">04</span>
                {r('eyebrow')}
              </Eyebrow>
              <h2 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95] text-ink lang-ta:text-[clamp(2rem,4.4vw,3.8rem)] lang-ta:leading-[1.2]">
                {r('title')}
              </h2>
            </div>
            <Link href="/roadmap" className={buttonClasses({ variant: 'outline' })}>
              {t('cta')} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ol className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-5">
            {PHASES.map((p) => (
              <li
                key={p.n}
                className="space-y-4 border-b border-line py-7 sm:pr-8 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0"
              >
                <p className="flex items-center gap-3 font-mono text-[0.68rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                  <span
                    className={cn(
                      'size-1.5 rounded-full',
                      p.status === 'live'
                        ? 'bg-gold'
                        : p.status === 'building'
                          ? 'bg-ink-soft'
                          : 'bg-line-strong',
                    )}
                  />
                  {r('phase', { n: p.n })} · {r(`status.${p.status}`)}
                </p>
                <p className="font-display text-2xl leading-tight text-ink lang-ta:text-xl">
                  {pick(p.title, locale)}
                </p>
                <p className="text-sm leading-relaxed text-ink-soft">{pick(p.summary, locale)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      <section className="border-t border-line py-28 sm:py-40">
        <Container size="wide" className="grid gap-10 lg:grid-cols-12">
          <p className="font-mono text-[0.7rem] tracking-[0.2em] text-muted uppercase lg:col-span-3 lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
            {t('title')}
          </p>
          <blockquote className="font-display text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.12] text-balance text-ink lg:col-span-9 lang-ta:text-[clamp(1.4rem,2.6vw,2.4rem)] lang-ta:leading-[1.45]">
            {brand('meaning')}
          </blockquote>
        </Container>
      </section>
    </>
  );
}
