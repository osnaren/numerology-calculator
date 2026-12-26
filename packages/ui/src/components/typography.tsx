import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[0.7rem] tracking-[0.2em] text-gold uppercase',
        'before:size-1.5 before:rotate-45 before:bg-kungumam',
        'lang-ta:font-sans lang-ta:text-[0.8rem] lang-ta:normal-case',
        className,
      )}
      {...props}
    />
  );
}

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: ElementType;
  size?: 'hero' | 'xl' | 'lg' | 'md';
}

const HEADING_SIZES = {
  hero: 'text-[clamp(3.4rem,9.5vw,9.5rem)] leading-[0.9] tracking-[-0.025em] lang-ta:text-[clamp(2.3rem,6vw,5.6rem)] lang-ta:leading-[1.15]',
  xl: 'text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.02em] lang-ta:text-[clamp(2rem,4.4vw,3.8rem)] lang-ta:leading-[1.2]',
  lg: 'text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.02] tracking-[-0.015em] lang-ta:text-[clamp(1.6rem,2.8vw,2.5rem)] lang-ta:leading-[1.3]',
  md: 'text-[1.75rem] leading-tight lang-ta:text-[1.4rem] lang-ta:leading-snug',
} as const;

export function Heading({ as: Tag = 'h2', size = 'lg', className, ...props }: HeadingProps) {
  return (
    <Tag
      className={cn(
        'font-display font-normal text-balance text-ink',
        HEADING_SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

export function Lead({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'max-w-2xl text-[1.1rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.25rem] lang-ta:text-[1.05rem]',
        className,
      )}
      {...props}
    />
  );
}
