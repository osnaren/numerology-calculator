import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface AdhishthanaRuleProps {
  /** Optional chapter numeral (e.g. Tamil ௧, ௨, ௩). */
  numeral?: string;
  /** Optional short label shown at the center of the stepped plinth rule. */
  label?: ReactNode;
  className?: string;
}

/**
 * A double-stepped horizontal divider inspired by Chola adhishthana temple plinth mouldings,
 * centered on a sacred kumkum diamond mark.
 */
export function AdhishthanaRule({ numeral, label, className }: AdhishthanaRuleProps) {
  return (
    <div
      className={cn('flex items-center gap-4 sm:gap-5', className)}
      role="separator"
      aria-label={typeof label === 'string' ? label : undefined}
    >
      <span
        aria-hidden
        className="h-[7px] flex-1 border-t border-b border-t-line-strong border-b-line bg-gradient-to-r from-transparent via-gold/15 to-gold/25"
      />
      {numeral || label ? (
        <span className="inline-flex items-center gap-2.5 font-mono text-[0.7rem] tracking-[0.22em] text-gold-bright uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
          <span
            aria-hidden
            className="size-1.5 rotate-45 bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]"
          />
          {numeral && <span className="font-tamil-serif text-sm text-gold">{numeral}</span>}
          {numeral && label && (
            <span aria-hidden className="text-muted">
              ·
            </span>
          )}
          {label && <span>{label}</span>}
          <span
            aria-hidden
            className="size-1.5 rotate-45 bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]"
          />
        </span>
      ) : (
        <span aria-hidden className="size-2 rotate-45 border border-gold/70 bg-kungumam/85" />
      )}
      <span
        aria-hidden
        className="h-[7px] flex-1 border-t border-b border-t-line-strong border-b-line bg-gradient-to-l from-transparent via-gold/15 to-gold/25"
      />
    </div>
  );
}

export interface KuduFrameProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** Shows a minimal geometric kudu / temple crown notch centered along the top edge. */
  crown?: boolean;
  interactive?: boolean;
}

/**
 * Architectural stone & brass container framed by stepped Chola pothigai corner brackets
 * and an optional minimal kudu arch crown. Replaces generic rounded cards for instrument panels.
 */
export function KuduFrame({
  as: Tag = 'div',
  crown = false,
  interactive = false,
  className,
  children,
  ...props
}: KuduFrameProps) {
  return (
    <Tag
      className={cn(
        'relative border border-line bg-surface p-6 sm:p-8',
        interactive &&
          'transition-[border-color,background-color,transform] duration-500 ease-out-expo hover:border-line-strong hover:bg-surface-strong',
        className,
      )}
      {...props}
    >
      {/* Four stepped pothigai corner brackets */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-px -left-px size-3.5 border-t-2 border-l-2 border-gold/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-px -right-px size-3.5 border-t-2 border-r-2 border-gold/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-px -left-px size-3.5 border-b-2 border-l-2 border-gold/70"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -right-px -bottom-px size-3.5 border-r-2 border-b-2 border-gold/70"
      />

      {/* Minimal geometric kudu arch crest */}
      {crown && (
        <svg
          aria-hidden
          viewBox="0 0 64 16"
          fill="none"
          className="pointer-events-none absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 text-gold"
        >
          <path
            d="M4 14 C16 14 20 2 32 2 C44 2 48 14 60 14"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="var(--nz-bg)"
          />
          <circle cx="32" cy="9" r="2" fill="var(--nz-kungumam)" />
        </svg>
      )}

      {children}
    </Tag>
  );
}
