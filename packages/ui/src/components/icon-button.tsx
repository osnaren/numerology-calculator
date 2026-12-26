import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name. Required because the button shows only an icon. */
  label: string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, active, className, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'chola-bevel-sm inline-flex size-10 cursor-pointer items-center justify-center border border-transparent',
        'text-ink-soft transition-[color,border-color,background-color,transform] duration-200 ease-out',
        'hover:border-line-strong hover:bg-surface/80 hover:text-gold-bright active:scale-[0.95]',
        active && 'border-gold/60 bg-surface text-gold-bright',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
