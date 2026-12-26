import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'outline' | 'kolam' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  /** Engraved Nachiarkoil brass plate (Cheppu Pattayam) with stepped Chola bevel. */
  primary:
    'brass-plate chola-bevel font-semibold tracking-[0.02em] hover:-translate-y-0.5 active:translate-y-0.5',
  /** Living Kolam frame whose corner brackets draw closed on hover. */
  outline: 'kolam-frame font-medium',
  kolam: 'kolam-frame font-medium',
  ghost: 'text-ink-soft hover:text-ink hover:bg-surface',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[0.84rem] gap-2',
  md: 'h-12 px-6 text-[0.94rem] gap-2.5',
  lg: 'h-14 px-8 text-[0.98rem] gap-3',
};

/** Shared class list so links can look like buttons without a wrapper element. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  return cn(
    'relative inline-flex items-center justify-center whitespace-nowrap select-none',
    'transition-[background-color,color,border-color,box-shadow,transform,filter] duration-300 ease-out-expo',
    'active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, className, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {variant === 'primary' && (
        <span aria-hidden className="size-1 shrink-0 rounded-full bg-[#4e2a0a]/70" />
      )}
      {icon}
      {children}
    </button>
  );
});
