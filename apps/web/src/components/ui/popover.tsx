'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn, KuduFrame } from '@naazhi/ui';
import type { ComponentPropsWithoutRef } from 'react';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverClose = PopoverPrimitive.Close;

export function PopoverContent({
  className,
  align = 'end',
  sideOffset = 10,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={12}
        className={cn('nz-popover-content z-[75] w-[min(92vw,21.5rem)] outline-none', className)}
        {...props}
      >
        <KuduFrame className="space-y-5 bg-surface-strong/98 p-5 shadow-[0_24px_64px_rgb(0_0_0_/_0.68)] backdrop-blur-xl">
          {children}
        </KuduFrame>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
