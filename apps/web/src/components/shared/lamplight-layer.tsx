'use client';

import { useReducedMotion } from '@naazhi/motion';
import { useEffect, useRef, useState } from 'react';

interface TouchBloom {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

const EIGHT_DOTS = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  return { cx: 24 + Math.cos(angle) * 16, cy: 24 + Math.sin(angle) * 16 };
});

/**
 * Subtle Tamil atmospheric feedback layer:
 *  - On fine pointers (desktop): a warm ghee-lamp radial halo tracks the cursor on dark scenes.
 *  - On coarse pointers (touch): an 8-dot pulli bloom gently fades out where the finger taps.
 * Automatically disabled when reduced motion is active.
 */
export function LamplightLayer() {
  const reduced = useReducedMotion();
  const auraRef = useRef<HTMLDivElement>(null);
  const [blooms, setBlooms] = useState<TouchBloom[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    if (reduced) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const onMove = (e: PointerEvent) => {
      if (!finePointer || !auraRef.current) return;
      auraRef.current.style.setProperty('--lamp-x', `${e.clientX}px`);
      auraRef.current.style.setProperty('--lamp-y', `${e.clientY}px`);
      auraRef.current.style.opacity = '1';
    };

    const onLeave = () => {
      if (auraRef.current) auraRef.current.style.opacity = '0';
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const id = ++nextId.current;
      setBlooms((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setBlooms((prev) => prev.filter((b) => b.id !== id));
      }, 650);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <>
      <div
        ref={auraRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-20 opacity-0 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(420px circle at var(--lamp-x, 50%) var(--lamp-y, 35%), var(--nz-lamp-glow), transparent 68%)',
        }}
      />
      {blooms.map((b) => (
        <svg
          key={b.id}
          aria-hidden
          viewBox="0 0 48 48"
          className="pointer-events-none fixed z-40 size-12 -translate-x-1/2 -translate-y-1/2 animate-[ping_620ms_cubic-bezier(0.22,1,0.36,1)_forwards] text-gold-bright"
          style={{ left: b.x, top: b.y }}
        >
          {EIGHT_DOTS.map((d, i) => (
            <circle key={i} cx={d.cx} cy={d.cy} r="1.6" fill="currentColor" opacity="0.85" />
          ))}
        </svg>
      ))}
    </>
  );
}
