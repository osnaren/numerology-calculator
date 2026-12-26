'use client';

import type { GrahaId } from '@naazhi/core';
import { Dial } from '@/components/stage/dial';
import { Planet } from '@/components/stage/planet';

/** A graha's portrait frame: tinted wash, instrument ring and the live planet you can turn. */
export function GrahaStage({
  graha,
  label,
  color,
  hint,
}: {
  graha: GrahaId;
  label: string;
  color: string;
  hint: string;
}) {
  return (
    <figure className="relative mx-auto w-full max-w-[44rem]">
      <div className="relative aspect-square">
        <div
          className="planet-wash absolute inset-[4%] rounded-full"
          style={{ ['--graha' as string]: color }}
        />
        <Dial className="absolute inset-0 size-full" />
        <Planet
          graha={graha}
          label={label}
          fill={0.86}
          stars
          interactive
          className="absolute inset-[9%]"
        />
      </div>
      <figcaption className="mt-3 text-center font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
        {hint}
      </figcaption>
    </figure>
  );
}
