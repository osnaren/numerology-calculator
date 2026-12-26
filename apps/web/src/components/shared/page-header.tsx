import { SplitText } from '@naazhi/motion';
import { Container, Eyebrow, Lead } from '@naazhi/ui';
import type { ReactNode } from 'react';

/** Page opening on the editorial grid: words on the left, an optional aside on the right. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  locale,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  locale: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <Container
      as="header"
      size="wide"
      className="grid gap-10 pt-32 pb-16 sm:pt-40 sm:pb-20 lg:grid-cols-12 lg:items-end"
    >
      <div className="space-y-7 lg:col-span-8">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="font-display text-[clamp(3rem,7.5vw,7.5rem)] leading-[0.92] tracking-[-0.025em] text-balance text-ink lang-ta:text-[clamp(2.2rem,4.8vw,4.4rem)] lang-ta:leading-[1.2]">
          <SplitText text={title} by="words" immediate lang={locale} />
        </h1>
        {lead && <Lead>{lead}</Lead>}
        {children}
      </div>
      {aside && <div className="lg:col-span-4">{aside}</div>}
    </Container>
  );
}
