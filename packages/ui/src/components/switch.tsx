'use client';

import { cn } from '../lib/cn';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export function Switch({ checked, onCheckedChange, label, description, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn('flex w-full items-center justify-between gap-4 text-left', className)}
    >
      <span>
        <span className="block text-sm text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300',
          checked ? 'border-gold bg-gold/30' : 'border-line bg-surface',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-4.5 rounded-full transition-transform duration-300 ease-out-expo',
            checked ? 'translate-x-5 bg-gold' : 'bg-muted',
          )}
        />
      </span>
    </button>
  );
}
