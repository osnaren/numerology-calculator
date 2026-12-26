'use client';

import { Kolam } from '@naazhi/ui';
import { useEffect, useRef } from 'react';

/** A kolam that draws its line once it scrolls into view. */
export function DrawKolam({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.add('is-drawn');
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Kolam ref={ref} draw className={className} />;
}
