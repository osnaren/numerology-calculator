'use client';

import type { GrahaId } from '@naazhi/core';
import { PerspectiveCamera, View } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { type DirectionalLight, type Group, MathUtils, type PerspectiveCamera as Cam } from 'three';
import { GrahaBody, LIGHT_DIR } from './bodies';
import { frameRadius, GRAHA_LOOKS } from './looks';
import { Starfield } from './starfield';

export interface PlanetViewProps {
  graha: GrahaId;
  /** Share of the view's shorter side the body (with corona or rings) fills. */
  fill?: number;
  /** Fine stars behind the body. */
  stars?: boolean;
  /** Change to replay the rise out of darkness. */
  revealKey?: string | number;
  /** Pointer drag and parallax, in -1..1, written by the DOM wrapper. */
  pointer?: RefObject<{ x: number; y: number; dragX: number; dragY: number }>;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}

const FOV = 24;

function Scene({
  graha,
  fill,
  stars,
  revealKey,
  pointer,
  reducedMotion,
}: Required<Pick<PlanetViewProps, 'graha' | 'fill'>> &
  Omit<PlanetViewProps, 'graha' | 'fill' | 'className' | 'style'>) {
  const [shown, setShown] = useState<GrahaId>(graha);
  const fade = useRef(0);
  const rise = useRef(0);
  const target = useRef(graha);
  target.current = graha;
  const light = useRef<DirectionalLight>(null);
  const cam = useRef<Cam>(null);
  const tilt = useRef<Group>(null);
  const size = useThree((s) => s.size);
  const look = GRAHA_LOOKS[shown];

  useEffect(() => {
    fade.current = 0;
    rise.current = 0;
  }, [revealKey]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    if (target.current !== shown) {
      fade.current = Math.max(0, fade.current - dt * (reducedMotion ? 6 : 2.4));
      if (fade.current === 0) {
        rise.current = 0;
        setShown(target.current);
      }
    } else {
      fade.current = Math.min(1, fade.current + dt * (reducedMotion ? 6 : 0.9));
    }
    rise.current = Math.min(1, rise.current + dt * (reducedMotion ? 6 : 0.55));
    const eased = 1 - Math.pow(1 - fade.current, 3);
    if (light.current) {
      const base = look.kind === 'body' ? (look.lightIntensity ?? 3.2) : 0;
      light.current.intensity = base * eased;
    }
    if (cam.current) {
      const aspect = size.width / Math.max(1, size.height);
      const half = Math.tan(MathUtils.degToRad(FOV / 2)) * Math.min(1, aspect);
      const dist = frameRadius(shown) / (half * fill);
      const r = 1 - Math.pow(1 - rise.current, 4);
      cam.current.position.z = MathUtils.lerp(
        cam.current.position.z,
        dist * (1.12 - 0.12 * r),
        0.12,
      );
      cam.current.aspect = aspect;
      cam.current.updateProjectionMatrix();
    }
    if (tilt.current) {
      const p = pointer?.current;
      const yaw = (p?.dragX ?? 0) + (reducedMotion ? 0 : (p?.x ?? 0) * 0.12);
      const pitch = (p?.dragY ?? 0) + (reducedMotion ? 0 : (p?.y ?? 0) * 0.08);
      tilt.current.rotation.y = MathUtils.lerp(tilt.current.rotation.y, yaw, 0.08);
      tilt.current.rotation.x = MathUtils.lerp(tilt.current.rotation.x, pitch, 0.08);
    }
  });

  return (
    <>
      <PerspectiveCamera
        ref={cam}
        makeDefault
        fov={FOV}
        position={[0, 0, 8]}
        near={0.1}
        far={200}
      />
      <ambientLight intensity={0.012} />
      <directionalLight
        ref={light}
        position={[LIGHT_DIR.x * 10, LIGHT_DIR.y * 10, LIGHT_DIR.z * 10]}
        color={look.kind === 'body' ? (look.light ?? '#fff6ea') : '#ffffff'}
        intensity={0}
      />
      {stars && <Starfield />}
      <group ref={tilt}>
        <Suspense fallback={null}>
          <GrahaBody key={shown} id={shown} fade={fade} />
        </Suspense>
      </group>
    </>
  );
}

/**
 * A window into the shared canvas showing one graha. Place it anywhere in the page; it is
 * drawn by the single <StageCanvas> through a scissor rectangle that follows the element.
 */
export default function PlanetView({
  graha,
  fill = 0.82,
  stars = false,
  revealKey,
  pointer,
  reducedMotion = false,
  className,
  style,
}: PlanetViewProps) {
  return (
    <View className={className} style={style}>
      <Scene
        graha={graha}
        fill={fill}
        stars={stars}
        revealKey={revealKey}
        pointer={pointer}
        reducedMotion={reducedMotion}
      />
    </View>
  );
}
