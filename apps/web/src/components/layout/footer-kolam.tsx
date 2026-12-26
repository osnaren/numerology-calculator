'use client';

import { SikkuKolam } from '@naazhi/ui';
import { useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

/**
 * Interactive closing Sikku Kolam for the Naazhi footer.
 * Clicking or tapping cycles to a new symmetric seed with a soft rice-flour whisper.
 */
export function FooterKolam({ label }: { label: string }) {
  const feedback = useFeedback();
  const [seed, setSeed] = useState(108);

  const cycle = () => {
    setSeed((s) => s + 27);
    feedback.play('kolamDraw');
  };

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      className="group flex cursor-pointer flex-col items-center gap-2 focus-visible:outline-2"
    >
      <SikkuKolam
        size={5}
        kind="diamond"
        seed={seed}
        kaaviAccent
        strokeWidth={1.3}
        className="size-24 text-gold-bright transition-transform duration-500 ease-out-expo group-hover:scale-105"
      />
      <span className="font-mono text-[0.62rem] tracking-[0.18em] text-muted uppercase transition-colors group-hover:text-gold-bright">
        {label}
      </span>
    </button>
  );
}
