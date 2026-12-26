'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@naazhi/ui';
import type { ComponentPropsWithoutRef } from 'react';

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetTitle = DialogPrimitive.Title;
export const SheetDescription = DialogPrimitive.Description;

export function SheetContent({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="nz-sheet-overlay fixed inset-0 z-[70] bg-bg-deep/75 backdrop-blur-md" />
      <DialogPrimitive.Content
        className={cn(
          'nz-sheet-drawer fixed inset-y-0 right-0 z-[75] flex w-full max-w-md flex-col border-l border-gold/25 bg-bg/98 shadow-[-24px_0_72px_rgb(0_0_0_/_0.72)] backdrop-blur-xl outline-none sm:max-w-sm',
          className,
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
