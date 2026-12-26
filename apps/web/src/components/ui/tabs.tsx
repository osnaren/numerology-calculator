'use client';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@naazhi/ui';
import type { ComponentPropsWithoutRef } from 'react';

export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        'chola-bevel-sm inline-flex items-center gap-1 border border-line bg-surface/80 p-1 backdrop-blur-sm',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'chola-bevel-sm inline-flex cursor-pointer items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-ink-soft transition-[background-color,color,transform] duration-200 hover:text-ink active:scale-[0.97] data-[state=active]:bg-gold/18 data-[state=active]:text-gold-bright data-[state=active]:shadow-[inset_0_0_0_1px_rgb(201_150_66_/_0.45)]',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('outline-none focus-visible:ring-1 focus-visible:ring-gold', className)}
      {...props}
    />
  );
}
