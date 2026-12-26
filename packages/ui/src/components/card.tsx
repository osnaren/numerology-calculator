import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
}

/** Architectural stone panel unified with Naazhi's Chola hairline & stepped-corner grammar. */
export function Card({ as: Tag = 'div', interactive, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'relative overflow-hidden border border-line bg-surface p-6 sm:p-8',
        interactive &&
          'transition-[border-color,background-color,transform] duration-250 ease-out hover:border-gold/55 hover:bg-surface-strong active:scale-[0.99]',
        className,
      )}
      {...props}
    />
  );
}
