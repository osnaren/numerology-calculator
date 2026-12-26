'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Points,
  type PointsMaterial,
} from 'three';
import type { SceneRig } from './rig';

/**
 * Ethereal golden dust / temple incense motes floating gently through the sanctum.
 * Adaptive particle count (desktop: 110, phone: 36) and completely omitted on reduced motion.
 */
export function SanctumAtmosphere({
  rigRef,
  reducedMotion,
}: {
  rigRef: RefObject<SceneRig>;
  reducedMotion: boolean;
}) {
  const width = useThree((s) => s.size.width);
  const count = width < 768 ? 36 : 110;
  const pointsRef = useRef<Points>(null);
  const matRef = useRef<PointsMaterial>(null);

  const geometry = useMemo(() => {
    const g = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    // Deterministic pseudo-random distribution so SSR/CSR stay consistent and pleasant
    let seed = 108108;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (next() - 0.5) * 14;
      positions[i * 3 + 1] = (next() - 0.5) * 8;
      positions[i * 3 + 2] = (next() - 0.5) * 6 - 1.5;
    }
    g.setAttribute('position', new BufferAttribute(positions, 3));
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, dt) => {
    const r = rigRef.current;
    if (!pointsRef.current || !matRef.current || !r) return;
    const opacity = reducedMotion ? 0 : r.motesOpacity;
    pointsRef.current.visible = opacity > 0.01;
    if (!pointsRef.current.visible) return;
    pointsRef.current.rotation.y += dt * 0.012;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
    matRef.current.opacity = opacity * 0.42;
  });

  if (reducedMotion) return null;

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        color={new Color('#f3cb78')}
        size={0.042}
        sizeAttenuation
        transparent
        opacity={0.3}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
