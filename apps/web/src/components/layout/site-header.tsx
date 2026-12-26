import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '../shared/logo';
import { HeaderShell } from './header-shell';
import { LiveNaazhigaiBadge } from './live-naazhigai-badge';
import { LocaleSwitch } from './locale-switch';
import { MobileMenu } from './mobile-menu';
import { NavLink } from './nav-link';
import { SettingsPanel } from './settings-panel';
import { SoundToggle } from './sound-toggle';

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const brand = await getTranslations({ locale, namespace: 'brand' });

  const desktopLinks = [
    { href: '/today', label: t('today') },
    { href: '/numerology', label: t('numerology') },
    { href: '/grahas', label: t('grahas') },
    { href: '/rasis', label: t('rasis') },
    { href: '/learn', label: t('learn') },
    { href: '/tools', label: t('tools') },
  ];

  const mobileLinks = [
    { href: '/today', label: t('today') },
    { href: '/tools', label: t('tools') },
    { href: '/numerology', label: t('numerology') },
    { href: '/grahas', label: t('grahas') },
    { href: '/rasis', label: t('rasis') },
    { href: '/nakshatras', label: t('nakshatras') },
    { href: '/numbers', label: t('numbers') },
    { href: '/calendar', label: t('calendar') },
    { href: '/glossary', label: t('glossary') },
    { href: '/learn', label: t('learn') },
    { href: '/roadmap', label: t('roadmap') },
  ];

  return (
    <HeaderShell>
      <Container size="wide" className="flex h-16 items-center justify-between gap-4 sm:h-18">
        <Link href="/" className="shrink-0 rounded-sm" aria-label={brand('name')}>
          <Logo name={brand('name')} />
        </Link>
        <nav aria-label={t('primary')} className="hidden lg:block">
          <ul className="flex items-center">
            {desktopLinks.map((l) => (
              <li key={l.href}>
                <NavLink href={l.href}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5">
          <LiveNaazhigaiBadge />
          <LocaleSwitch className="hidden sm:inline-flex" />
          <SoundToggle />
          <SettingsPanel />
          <MobileMenu links={mobileLinks} />
        </div>
      </Container>
    </HeaderShell>
  );
}
