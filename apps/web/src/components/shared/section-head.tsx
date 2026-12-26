import { Eyebrow, Heading, cn } from '@naazhi/ui';
import type { ReactNode } from 'react';

/** Eyebrow, title and an optional aside, laid out on the editorial grid. */
export function SectionHead({
  index,
  eyebrow,
  title,
  aside,
  className,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('grid gap-6 lg:grid-cols-12 lg:items-end', className)}>
      <div className="space-y-5 lg:col-span-7">
        <Eyebrow>
          {index && <span className="text-gold">{index}</span>}
          {eyebrow}
        </Eyebrow>
        <Heading size="xl">{title}</Heading>
      </div>
      {aside && (
        <div className="text-lg leading-relaxed text-ink-soft lg:col-span-5 lg:pb-2">{aside}</div>
      )}
    </div>
  );
}
