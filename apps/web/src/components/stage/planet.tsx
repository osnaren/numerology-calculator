'use client';

import type { GrahaId } from '@naazhi/core';
import { useReducedMotion } from '@naazhi/motion';
import { supportsWebGL, useStage } from '@naazhi/three';
import { cn } from '@naazhi/ui';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';

const PlanetView = dynamic(() => import('@naazhi/three/view'), { ssr: false });
const noopSubscribe = () => () => {};

export interface PlanetProps {
  graha: GrahaId;
  /** Accessible name; leave empty when the planet is decorative. */
  label?: string;
  fill?: number;
  stars?: boolean;
  revealKey?: string | number;
  /** Drag to turn the planet. */
  interactive?: boolean;
  /** Follow the pointer anywhere on the page with a slight turn. */
  parallax?: boolean;
  className?: string;
}

/**
 * A planet in its own frame. Shows a still portrait at once (so there is never an empty
 * box, and no-WebGL browsers still see the planet), then hands over to the live 3D view.
 */
export function Planet({
  graha,
  label,
  fill = 0.82,
  stars = false,
  revealKey,
  interactive = false,
  parallax = false,
  className,
}: PlanetProps) {
  const reduced = useReducedMotion();
  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);
  const stageReady = useStage((s) => s.ready);
  const [live, setLive] = useState(false);
  const pointer = useRef({ x: 0, y: 0, dragX: 0, dragY: 0 });
  const drag = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (!stageReady) return;
    const id = window.setTimeout(() => setLive(true), 900);
    return () => window.clearTimeout(id);
  }, [stageReady]);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (e: globalThis.PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [parallax]);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      dx: pointer.current.dragX,
      dy: pointer.current.dragY,
    };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    pointer.current.dragX = d.dx + (e.clientX - d.x) * 0.008;
    pointer.current.dragY = Math.max(-0.6, Math.min(0.6, d.dy + (e.clientY - d.y) * 0.006));
  };
  const onUp = () => {
    drag.current = null;
  };

  return (
    <div
      data-planet={graha}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'relative select-none',
        interactive && 'cursor-grab touch-pan-y active:cursor-grabbing',
        className,
      )}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static, pre-sized portrait */}
      <img
        src={`/portraits/${graha}.webp`}
        alt=""
        draggable={false}
        decoding="async"
        className={cn(
          'absolute inset-0 m-auto size-full object-contain transition-opacity duration-700',
          live && webgl ? 'opacity-0' : 'opacity-100',
        )}
      />
      {webgl && stageReady && (
        <PlanetView
          graha={graha}
          fill={fill}
          stars={stars}
          revealKey={revealKey}
          pointer={pointer}
          reducedMotion={reduced}
          className="absolute inset-0"
        />
      )}
    </div>
  );
}
