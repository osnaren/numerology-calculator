import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface OlaiSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Shows dark wooden sattam end-boards clamping top & bottom like a bound Olai Chuvadi. */
  sattam?: boolean;
  /** Shows punched circular tulai binding holes on left & right margins. */
  bindingHoles?: boolean;
  /** Shows twin ezhuthani stylus-incised inner margin border. */
  incisedBorder?: boolean;
  /** Optional subtle epigraph line rendered in Kavivanar stylus script at the top rail. */
  epigraph?: ReactNode;
}

/**
 * A Panai Olai (Tamil palm-leaf manuscript) relief surface.
 *
 * Grounded in real Olai Chuvadi craft: gently trimmed leaf corners (so fibres don't split),
 * fine horizontal leaf veins, twin stylus-incised inner rules, optional dark wooden sattam
 * clamping rails, and punched tulai binding eyelets.
 */
export function OlaiSurface({
  as: Tag = 'div',
  sattam = false,
  bindingHoles = true,
  incisedBorder = true,
  epigraph,
  className,
  children,
  ...props
}: OlaiSurfaceProps) {
  return (
    <Tag
      className={cn(
        'olai-grain relative overflow-hidden rounded-[1.125rem] border border-olai-line bg-olai text-olai-ink',
        'shadow-[0_24px_60px_rgb(0_0_0_/_0.26)]',
        className,
      )}
      {...props}
    >
      {sattam && (
        <div
          aria-hidden
          className="flex h-3 items-center justify-between border-b border-gold/40 bg-sattam px-6"
        >
          <span className="h-px flex-1 bg-gold/25" />
          <span className="mx-3 size-1.5 rotate-45 bg-kungumam" />
          <span className="h-px flex-1 bg-gold/25" />
        </div>
      )}

      <div className="relative p-6 sm:p-8 lg:p-10">
        {incisedBorder && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-2.5 rounded-[0.85rem] border border-olai-line/85 sm:inset-3.5"
          >
            <div className="absolute inset-1 rounded-[0.65rem] border border-olai-line/45" />
          </div>
        )}

        {bindingHoles && (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 hidden size-3 -translate-y-1/2 rounded-full border border-olai-line bg-sattam/85 shadow-[inset_0_1px_2px_rgb(0_0_0_/_0.65)] sm:block"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-4 hidden size-3 -translate-y-1/2 rounded-full border border-olai-line bg-sattam/85 shadow-[inset_0_1px_2px_rgb(0_0_0_/_0.65)] sm:block"
            />
          </>
        )}

        <div className={cn('relative z-[1]', bindingHoles && 'sm:px-4')}>
          {epigraph && (
            <p className="mb-4 font-epigraph text-sm text-olai-soft/90 italic">{epigraph}</p>
          )}
          {children}
        </div>
      </div>

      {sattam && <div aria-hidden className="h-2.5 border-t border-gold/40 bg-sattam" />}
    </Tag>
  );
}
