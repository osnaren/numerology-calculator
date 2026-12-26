'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { cn } from '@naazhi/ui';
import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn('border-b border-line', className)} {...props} />;
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          'group flex flex-1 cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-medium text-ink transition-colors hover:text-gold-bright [&[data-state=open]>svg]:rotate-180',
          className,
        )}
        {...props}
      >
        <span>{children}</span>
        <ChevronDown
          className="size-4 shrink-0 text-gold transition-transform duration-200 ease-out"
          aria-hidden
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className={cn(
        'overflow-hidden text-sm leading-relaxed text-ink-soft transition-all',
        className,
      )}
      {...props}
    >
      <div className="pb-4">{children}</div>
    </AccordionPrimitive.Content>
  );
}
