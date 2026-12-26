'use client';

import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: string;
}

export interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  size?: 'sm' | 'md';
}

/** An accessible radio group drawn as a stitched Panai Olai strip (systems, themes, languages). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  size = 'md',
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset
      className={cn(
        'chola-bevel-sm inline-flex items-center gap-0.5 border border-line-strong bg-surface p-1',
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      <span
        aria-hidden
        className="mx-1.5 hidden size-1.5 shrink-0 rounded-full border border-gold/60 sm:inline-block"
      />
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            title={option.description}
            className={cn(
              'chola-bevel-sm relative inline-flex cursor-pointer items-center gap-2 font-medium transition-colors duration-300',
              size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm',
              checked
                ? 'bg-gold/20 text-gold-bright'
                : 'text-ink-soft hover:bg-surface-strong hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {checked && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-kungumam" />}
            {option.label}
          </label>
        );
      })}
      <span
        aria-hidden
        className="mx-1.5 hidden size-1.5 shrink-0 rounded-full border border-gold/60 sm:inline-block"
      />
    </fieldset>
  );
}
