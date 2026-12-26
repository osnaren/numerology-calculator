'use client';

import { toTamilNumerals } from '@naazhi/i18n';
import { cn, IconButton, SikkuKolam } from '@naazhi/ui';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { LocaleSwitch } from './locale-switch';

/**
 * Smooth, Radix-backed mobile sanctum drawer with GPU-accelerated enter AND exit transitions,
 * portal to `document.body`, keyboard focus trap, staggered link reveal, and Tamil numeral indices.
 */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const feedback = useFeedback();

  // Close smoothly when navigating to a new route
  const [openedAt, setOpenedAt] = useState(pathname);
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    if (open) setOpen(false);
  }

  return (
    <div className="lg:hidden">
      <Sheet
        open={open}
        onOpenChange={(next) => {
          feedback.play('tap');
          setOpen(next);
        }}
      >
        <SheetTrigger asChild>
          <IconButton label={open ? t('close') : t('menu')} active={open}>
            <Menu className="size-5" />
          </IconButton>
        </SheetTrigger>

        <SheetContent>
          {/* Top bar matching header height */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-6 sm:h-18">
            <SheetTitle className="font-mono text-[0.72rem] tracking-[0.22em] text-gold uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
              {t('menu')}
            </SheetTitle>
            <SheetDescription className="sr-only">{t('primary')}</SheetDescription>
            <SheetClose asChild>
              <IconButton label={t('close')} active>
                <X className="size-5" />
              </IconButton>
            </SheetClose>
          </div>

          {/* Scrollable link list with crisp staggered CSS reveals */}
          <nav
            aria-label={t('primary')}
            className="flex-1 overflow-y-auto overscroll-contain px-6 py-6"
          >
            <ul className="border-t border-line">
              {links.map((l, idx) => {
                const isActive = pathname === l.href || pathname.startsWith(`${l.href}/`);
                return (
                  <li
                    key={l.href}
                    style={{
                      animation: `fade-up 240ms cubic-bezier(0.23, 1, 0.32, 1) ${25 + idx * 22}ms both`,
                    }}
                    className="border-b border-line"
                  >
                    <Link
                      href={l.href}
                      onClick={() => {
                        feedback.play('tap');
                        setOpen(false);
                      }}
                      className={cn(
                        'flex items-center justify-between py-3.5 transition-[color,transform] duration-150 active:scale-[0.98]',
                        isActive ? 'text-gold-bright' : 'text-ink hover:text-gold-bright',
                      )}
                    >
                      <span className="flex items-center gap-3.5">
                        <span className="w-6 font-tamil-serif text-sm text-gold/75">
                          {toTamilNumerals(idx + 1)}
                        </span>
                        <span className="font-display text-3xl leading-tight lang-ta:text-2xl">
                          {l.label}
                        </span>
                      </span>
                      {isActive && (
                        <span
                          aria-hidden
                          className="size-2 rotate-45 bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom bar: Language switch + animated Sikku Kolam */}
          <div className="flex shrink-0 items-center justify-between border-t border-line bg-bg-deep/85 px-6 py-4">
            <LocaleSwitch />
            <SikkuKolam
              pattern="lotus"
              size={5}
              seed={216}
              kaaviAccent
              className="size-12 text-gold-bright opacity-85"
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
