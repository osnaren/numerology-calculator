'use client';

import { useMemo, useRef, type ElementType } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from './reduced-motion';
import { graphemes, words } from './split';
import { STAGGER } from './tokens';

export interface SplitTextProps {
  text: string;
  as?: ElementType;
  className?: string;
  /** Letters for short display lines, words for longer or Tamil text. */
  by?: 'letters' | 'words';
  /** Play on mount instead of on scroll. */
  immediate?: boolean;
  delay?: number;
  lang?: string;
}

/**
 * Display text that rises letter by letter (or word by word) from behind a mask.
 * Screen readers get the plain sentence; the pieces are hidden from them.
 */
export function SplitText({
  text,
  as: Tag = 'span',
  className,
  by = 'letters',
  immediate,
  delay = 0,
  lang,
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const parts = useMemo(() => {
    return words(text).map((word) =>
      /^\s+$/.test(word) ? word : by === 'letters' ? graphemes(word, lang) : [word],
    );
  }, [text, by, lang]);

  useGSAP(
    () => {
      if (reduced || !ref.current) return;
      const pieces = ref.current.querySelectorAll('[data-piece]');
      gsap.from(pieces, {
        yPercent: 110,
        rotate: by === 'letters' ? 6 : 2,
        opacity: 0,
        duration: 1.3,
        delay,
        ease: 'expo.out',
        stagger: by === 'letters' ? STAGGER.letter : STAGGER.word,
        scrollTrigger: immediate
          ? undefined
          : { trigger: ref.current, start: 'top 88%', once: true },
      });
    },
    { scope: ref, dependencies: [reduced, text] },
  );

  return (
    <Tag ref={ref} className={className} aria-label={text} lang={lang}>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          <span key={i} aria-hidden>
            {part}
          </span>
        ) : (
          <span
            key={i}
            aria-hidden
            className="inline-block overflow-hidden pb-[0.12em] align-bottom"
          >
            {part.map((piece, j) => (
              <span key={j} data-piece className="inline-block will-change-transform">
                {piece}
              </span>
            ))}
          </span>
        ),
      )}
    </Tag>
  );
}
