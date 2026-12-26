'use client';

import { cn } from '@naazhi/ui';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

/**
 * The nine as an editorial index. On wide screens a sticky frame beside the list shows the
 * graha under the pointer, live; on phones each row carries its own small portrait.
 */
export function GrahaIndex({
  grahas,
  shadowLabel,
  readMore,
}: {
  grahas: GrahaCard[];
  shadowLabel: string;
  readMore: string;
}) {
  const [active, setActive] = useState(4);
  const feedback = useFeedback();
  const g = grahas[active]!;

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ol className="border-t border-line lg:col-span-7">
        {grahas.map((item, i) => (
          <li key={item.id}>
            <Link
              href={`/grahas/${item.id}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                setActive(i);
                feedback.play('hover');
              }}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 border-b border-line py-4 sm:grid-cols-[3.5rem_1fr_9rem_auto] sm:py-6"
            >
              <span className="font-mono text-xs tracking-[0.2em] text-muted">
                {String(item.number).padStart(2, '0')}
              </span>
              <span>
                <span
                  className={cn(
                    'block font-display text-[clamp(1.9rem,3.6vw,3.2rem)] leading-[1.05] transition-[color,transform] duration-700 ease-out-expo lang-ta:text-[clamp(1.4rem,2.6vw,2.3rem)]',
                    i === active ? 'lg:translate-x-2 lg:text-ink' : 'lg:text-ink/55',
                  )}
                >
                  {item.name}
                </span>
                <span className="mt-1 block text-sm text-ink-soft">{item.alt}</span>
              </span>
              <span className="hidden font-mono text-xs tracking-[0.16em] text-muted uppercase sm:block lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
                {item.weekday ?? shadowLabel}
              </span>
              <span className="flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element -- small static portrait */}
                <img
                  src={`/portraits/${item.id}.webp`}
                  alt=""
                  loading="lazy"
                  className="size-14 object-contain lg:hidden"
                />
                <ArrowUpRight
                  className={cn(
                    'hidden size-5 text-gold transition-opacity duration-500 lg:block',
                    i === active ? 'opacity-100' : 'opacity-0',
                  )}
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <aside className="hidden lg:col-span-5 lg:block" aria-hidden>
        <div className="sticky top-28 space-y-6">
          <div className="relative aspect-square">
            <div
              className="planet-wash absolute inset-[4%] rounded-full transition-[--graha] duration-700"
              style={{ ['--graha' as string]: g.color }}
            />
            <Planet graha={g.id} fill={0.8} className="absolute inset-0" />
          </div>
          <div
            key={g.id}
            className="animate-[fade-up_800ms_var(--ease-out-expo)_both] space-y-3 border-t border-line pt-5"
          >
            <p className="font-display text-2xl text-ink italic lang-ta:not-italic">{g.epithet}</p>
            <p className="text-ink-soft">{g.summary}</p>
            <p className="font-mono text-[0.7rem] tracking-[0.2em] text-gold uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
              {readMore}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
