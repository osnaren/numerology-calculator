'use client';

import type { GrahaId } from '@naazhi/core';
import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef, useState } from 'react';
import { type DirectionalLight, type Group, type PerspectiveCamera as Cam } from 'three';
import { GrahaBody, LIGHT_DIR } from '../bodies';
import { frameRadius, GRAHA_LOOKS } from '../looks';
import { copyRig, dampRig } from './rig';
import { SanctumAtmosphere } from './sanctum-atmosphere';
import { useDirectorStore } from './store';

/**
 * Full-viewport persistent 3D Graha Director rendered inside the site's single WebGL canvas.
 *
 * Keeps ONE near-photographic 3D planet alive continuously from Act I (Radiant Living Surya)
 * through Act II (all 9 Grahas) with smooth dusk-to-dawn morph crossfades whenever the target
 * graha changes, dynamic orbiting directional light, subtle pointer parallax, and automatic
 * clean sleep when scrolled past Act II.
 */
export function DirectorScene() {
  const targetGraha = useDirectorStore((s) => s.graha);
  const lightColor = useDirectorStore((s) => s.lightColor);
  const reducedMotion = useDirectorStore((s) => s.reducedMotion);

  const [shownGraha, setShownGraha] = useState<GrahaId>(targetGraha);
  const targetRef = useRef<GrahaId>(targetGraha);
  targetRef.current = targetGraha;

  const camRef = useRef<Cam>(null);
  const lightRef = useRef<DirectionalLight>(null);
  const grahaGroup = useRef<Group>(null);

  const rigCurrentRef = useRef(useDirectorStore.getState().rig.current);
  const swapFadeRef = useRef(1);
  const effectiveFadeRef = useRef(1);
  const dynamicLightDir = useRef(LIGHT_DIR.clone());

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 15);
    const state = useDirectorStore.getState();
    const { current, target } = state.rig;
    rigCurrentRef.current = current;

    if (state.reducedMotion) {
      copyRig(current, target);
    } else {
      dampRig(current, target, dt, 6.5);
    }

    // Smooth dusk-to-dawn crossfade whenever target graha changes (never pops abruptly)
    if (targetRef.current !== shownGraha) {
      swapFadeRef.current = Math.max(0, swapFadeRef.current - dt * (state.reducedMotion ? 8 : 3.8));
      if (swapFadeRef.current === 0) {
        setShownGraha(targetRef.current);
      }
    } else {
      swapFadeRef.current = Math.min(1, swapFadeRef.current + dt * (state.reducedMotion ? 8 : 2.2));
    }

    const swapEase = 1 - Math.pow(1 - swapFadeRef.current, 3);
    const combinedOpacity = current.grahaOpacity * swapEase;
    effectiveFadeRef.current = combinedOpacity;

    if (camRef.current) {
      camRef.current.position.set(current.cameraX, current.cameraY, current.cameraZ);
      camRef.current.lookAt(current.lookAtX, current.lookAtY, current.lookAtZ);
    }

    dynamicLightDir.current.set(current.lightX, current.lightY, current.lightZ).normalize();
    if (lightRef.current) {
      const look = GRAHA_LOOKS[shownGraha];
      const baseIntensity =
        look.kind === 'body' ? (look.lightIntensity ?? current.lightIntensity) : 0;
      lightRef.current.position.set(current.lightX, current.lightY, current.lightZ);
      lightRef.current.intensity = baseIntensity * combinedOpacity;
    }

    if (grahaGroup.current) {
      const visible = combinedOpacity > 0.005;
      grahaGroup.current.visible = visible;
      if (visible) {
        // Normalize visual footprint across planets (Surya corona, Saturn rings, rocky globes)
        const normalizedScale =
          current.grahaScale * (1.36 / Math.max(1.08, frameRadius(shownGraha)));
        const breathe = 0.92 + 0.08 * swapEase;
        grahaGroup.current.position.set(
          current.grahaX + current.pointerX * 0.08,
          current.grahaY - current.pointerY * 0.06,
          current.grahaZ,
        );
        grahaGroup.current.scale.setScalar(normalizedScale * breathe);
        grahaGroup.current.rotation.set(
          current.grahaPitch + current.pointerY * 0.09,
          current.grahaYaw + current.pointerX * 0.14,
          0,
        );
      }
    }
  });

  return (
    <>
      <PerspectiveCamera
        ref={camRef}
        makeDefault
        fov={28}
        position={[0, 0, 7.6]}
        near={0.1}
        far={120}
      />
      <ambientLight intensity={0.03} color="#f5e2bc" />
      <directionalLight ref={lightRef} position={[-6, 3.4, 7]} color={lightColor} intensity={0} />

      <SanctumAtmosphere rigRef={rigCurrentRef} reducedMotion={reducedMotion} />

      <group ref={grahaGroup}>
        <Suspense fallback={null}>
          <GrahaBody
            key={shownGraha}
            id={shownGraha}
            fade={effectiveFadeRef}
            lightDir={dynamicLightDir}
          />
        </Suspense>
      </group>
    </>
  );
}
