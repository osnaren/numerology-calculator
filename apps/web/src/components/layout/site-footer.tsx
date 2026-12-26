import type { Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LogoMark } from '../shared/logo';
import { SanctumFooterStage } from './sanctum-footer-stage';

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const year = new Date().getFullYear();
  const label =
    'font-mono text-[0.68rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';

  const atlasLinks = [
    { href: '/grahas', label: nav('grahas') },
    { href: '/rasis', label: nav('rasis') },
    { href: '/nakshatras', label: nav('nakshatras') },
    { href: '/numbers', label: nav('numbers') },
  ];

  const toolLinks = [
    { href: '/today', label: nav('today') },
    { href: '/numerology', label: nav('numerology') },
    { href: '/calendar', label: nav('calendar') },
    { href: '/tools', label: nav('tools') },
  ];

  const knowledgeLinks = [
    { href: '/learn', label: nav('learn') },
    { href: '/glossary', label: nav('glossary') },
    { href: '/roadmap', label: nav('roadmap') },
  ];

  return (
    <footer className="relative mt-16 overflow-hidden bg-bg-deep pt-6">
      <Container size="wide">
        <AdhishthanaRule numeral="நாழி" />
      </Container>

      <Container size="wide" className="grid gap-12 pt-14 pb-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <div className="flex items-center gap-3">
            <LogoMark className="size-9" />
            <span className="font-display text-2xl text-ink">
              {brand('name')}{' '}
              <span className="font-tamil-serif text-base text-gold">
                {locale === 'ta' ? 'Naazhi' : 'நாழி'}
              </span>
            </span>
          </div>
          <p className="max-w-md text-ink-soft">{brand('tagline')}</p>
          <p className="max-w-md text-sm leading-relaxed text-muted">{t('note')}</p>
        </div>

        <nav
          aria-label={t('explore')}
          className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8"
        >
          <div className="space-y-3">
            <h2 className={label}>{nav('explore')}</h2>
            <ul className="border-t border-line">
              {atlasLinks.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link
                    href={l.href}
                    className="block py-2.5 text-sm text-ink-soft transition-colors hover:text-gold-bright"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h2 className={label}>{nav('tools')}</h2>
            <ul className="border-t border-line">
              {toolLinks.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link
                    href={l.href}
                    className="block py-2.5 text-sm text-ink-soft transition-colors hover:text-gold-bright"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h2 className={label}>{nav('learn')}</h2>
            <ul className="border-t border-line">
              {knowledgeLinks.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link
                    href={l.href}
                    className="block py-2.5 text-sm text-ink-soft transition-colors hover:text-gold-bright"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </Container>

      <SanctumFooterStage
        locale={locale}
        skyLabel={t('sky')}
        backToTopLabel={t('backToTop')}
        kolamLabel={t('weaveKolam')}
        pauseMotionLabel={t('pauseMotion')}
        resumeMotionLabel={t('resumeMotion')}
      />

      <div className="border-t border-line bg-bg-deep">
        <Container
          size="wide"
          className="flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between"
        >
          <span>
            © {year} {brand('name')}. {t('rights')}
          </span>
          <span>{t('made')}</span>
        </Container>
      </div>
    </footer>
  );
}
