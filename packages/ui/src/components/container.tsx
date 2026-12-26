import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: 'prose' | 'default' | 'wide';
}

const SIZES = { prose: 'max-w-3xl', default: 'max-w-7xl', wide: 'max-w-[100rem]' } as const;

export function Container({
  as: Tag = 'div',
  size = 'default',
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn('mx-auto w-full px-5 sm:px-10 lg:px-14', SIZES[size], className)}
      {...props}
    />
  );
}
