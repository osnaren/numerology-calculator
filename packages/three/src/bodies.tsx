'use client';

import type { GrahaId } from '@naazhi/core';
import { Billboard, useTexture } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import {
  CustomBlending,
  OneFactor,
  Color,
  DoubleSide,
  type Group,
  type Mesh,
  RingGeometry,
  type ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  Vector3,
} from 'three';
import { frameRadius, GRAHA_LOOKS } from './looks';
import { atmosphereFragment, atmosphereVertex } from './shaders/atmosphere';
import { billboardVertex, coronaFragment, flareFragment } from './shaders/corona';
import { ringFragment, ringVertex } from './shaders/ring';
import { sunFragment, surfaceVertex } from './shaders/sun';

/** Where the Sun is, seen from every view: upper left and a little in front. */
export const LIGHT_DIR = new Vector3(-0.62, 0.34, 0.71).normalize();

/** 0 → body hidden in darkness, 1 → fully lit. Shared by every material of one view. */
export type FadeRef = RefObject<number>;

const SEGMENTS = 128;

function useAnisotropy(textures: Texture[], srgb: boolean[]) {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    const max = Math.min(8, gl.capabilities.getMaxAnisotropy());
    textures.forEach((t, i) => {
      t.anisotropy = max;
      if (srgb[i]) t.colorSpace = SRGBColorSpace;
      t.needsUpdate = true;
    });
  }, [gl, textures, srgb]);
}

function Atmosphere({
  color,
  power,
  intensity,
  fade,
  lightDir,
}: {
  color: string;
  power: number;
  intensity: number;
  fade: FadeRef;
  lightDir?: RefObject<Vector3>;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(color) },
      uLightDir: { value: LIGHT_DIR.clone() },
      uPower: { value: power },
      uIntensity: { value: intensity },
      uFade: { value: 0 },
    }),
    [color, power, intensity],
  );
  useFrame(() => {
    if (!mat.current) return;
    mat.current.uniforms.uFade!.value = fade.current ?? 1;
    if (lightDir?.current) {
      (mat.current.uniforms.uLightDir!.value as Vector3).copy(lightDir.current).normalize();
    }
  });
  return (
    <mesh scale={1.01}>
      <sphereGeometry args={[1, SEGMENTS, SEGMENTS / 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={atmosphereVertex}
        fragmentShader={atmosphereFragment}
        uniforms={uniforms}
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneFactor}
        blendSrcAlpha={OneFactor}
        blendDstAlpha={OneFactor}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function Corona({
  fade,
  scale,
  color,
  rimColor,
  falloff,
  streamers,
  intensity,
  rim,
}: {
  fade: FadeRef;
  scale: number;
  color: string;
  rimColor: string;
  falloff: number;
  streamers: number;
  intensity: number;
  rim: number;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFade: { value: 0 },
      uScale: { value: scale },
      uColor: { value: new Color(color) },
      uRimColor: { value: new Color(rimColor) },
      uFalloff: { value: falloff },
      uStreamers: { value: streamers },
      uIntensity: { value: intensity },
      uRim: { value: rim },
    }),
    [scale, color, rimColor, falloff, streamers, intensity, rim],
  );
  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime!.value += dt;
    mat.current.uniforms.uFade!.value = fade.current ?? 1;
  });
  return (
    <Billboard>
      <mesh renderOrder={-1}>
        <planeGeometry args={[scale * 2, scale * 2]} />
        <shaderMaterial
          ref={mat}
          vertexShader={billboardVertex}
          fragmentShader={coronaFragment}
          uniforms={uniforms}
          blending={CustomBlending}
          blendSrc={OneFactor}
          blendDst={OneFactor}
          blendSrcAlpha={OneFactor}
          blendDstAlpha={OneFactor}
          transparent
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}

function Sun({ fade }: { fade: FadeRef }) {
  const mat = useRef<ShaderMaterial>(null);
  const mesh = useRef<Mesh>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFade: { value: 0 } }), []);
  useFrame((_, dt) => {
    if (mesh.current) mesh.current.rotation.y += dt * 0.02;
    if (!mat.current) return;
    mat.current.uniforms.uTime!.value += dt;
    mat.current.uniforms.uFade!.value = fade.current ?? 1;
  });
  return (
    <group>
      <Corona
        fade={fade}
        scale={frameRadius('suriyan') * 1.1}
        color="#ff8a2a"
        rimColor="#ffc27a"
        falloff={5.5}
        streamers={0.3}
        intensity={0.9}
        rim={0.7}
      />
      <mesh ref={mesh}>
        <sphereGeometry args={[1, SEGMENTS, SEGMENTS / 2]} />
        <shaderMaterial
          ref={mat}
          vertexShader={surfaceVertex}
          fragmentShader={sunFragment}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}

function Flare({
  fade,
  position,
  size,
}: {
  fade: FadeRef;
  position: [number, number, number];
  size: number;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uFade: { value: 0 }, uColor: { value: new Color('#fff6ea') } }),
    [],
  );
  useFrame((state) => {
    if (!mat.current) return;
    const pulse = 0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 1.3);
    mat.current.uniforms.uFade!.value = (fade.current ?? 1) * pulse;
  });
  return (
    <Billboard position={position}>
      <mesh renderOrder={2}>
        <planeGeometry args={[size, size]} />
        <shaderMaterial
          ref={mat}
          vertexShader={billboardVertex}
          fragmentShader={flareFragment}
          uniforms={uniforms}
          blending={CustomBlending}
          blendSrc={OneFactor}
          blendDst={OneFactor}
          blendSrcAlpha={OneFactor}
          blendDstAlpha={OneFactor}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </Billboard>
  );
}

/** Rahu: the shadow that swallows the Sun. A total eclipse with a pearly corona. */
function Eclipse({ fade }: { fade: FadeRef }) {
  const a = -0.78;
  return (
    <group>
      <Corona
        fade={fade}
        scale={frameRadius('rahu') * 1.1}
        color="#c9d3ff"
        rimColor="#ff4f6a"
        falloff={3.6}
        streamers={1}
        intensity={0.62}
        rim={1.1}
      />
      <mesh>
        <sphereGeometry args={[1, 64, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <Flare fade={fade} position={[Math.cos(a) * 0.99, Math.sin(a) * 0.99, 0.3]} size={0.9} />
    </group>
  );
}

function Ring({
  url,
  fade,
  light,
  lightDir,
}: {
  url: string;
  fade: FadeRef;
  light: number;
  lightDir?: RefObject<Vector3>;
}) {
  const map = useTexture(url);
  useAnisotropy(
    useMemo(() => [map], [map]),
    useMemo(() => [true], []),
  );
  const mat = useRef<ShaderMaterial>(null);
  const ref = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const inner = 1.2361;
    const outer = 2.3329;
    const g = new RingGeometry(inner, outer, 256, 1);
    const pos = g.attributes.position!;
    const uv = g.attributes.uv!;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    return g;
  }, []);
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uLightDir: { value: LIGHT_DIR.clone() },
      uCenter: { value: new Vector3() },
      uRadius: { value: 1 },
      uFade: { value: 0 },
      uLight: { value: light },
    }),
    [map, light],
  );
  useFrame(() => {
    if (!mat.current || !ref.current) return;
    mat.current.uniforms.uFade!.value = fade.current ?? 1;
    ref.current.getWorldPosition(mat.current.uniforms.uCenter!.value as Vector3);
    if (lightDir?.current) {
      (mat.current.uniforms.uLightDir!.value as Vector3).copy(lightDir.current).normalize();
    }
  });
  return (
    <mesh ref={ref} geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <shaderMaterial
        ref={mat}
        vertexShader={ringVertex}
        fragmentShader={ringFragment}
        uniforms={uniforms}
        side={DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

function TexturedBody({
  id,
  fade,
  lightDir,
}: {
  id: GrahaId;
  fade: FadeRef;
  lightDir?: RefObject<Vector3>;
}) {
  const look = GRAHA_LOOKS[id];
  if (look.kind !== 'body') throw new Error(`${id} is not a textured body`);
  const urls = useMemo(() => (look.bump ? [look.map, look.bump] : [look.map]), [look]);
  const textures = useTexture(urls);
  const [map, bump] = textures;
  useAnisotropy(
    textures,
    useMemo(() => [true, false], []),
  );
  const spin = useRef<Group>(null);
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * look.spin;
  });
  return (
    <group rotation={[look.pitch ?? 0.18, 0, look.tilt]}>
      <group ref={spin}>
        <mesh>
          <sphereGeometry args={[1, SEGMENTS, SEGMENTS / 2]} />
          <meshStandardMaterial
            map={map}
            bumpMap={bump}
            bumpScale={look.bumpScale ?? 1}
            color={look.tint ?? '#ffffff'}
            roughness={look.roughness ?? 0.95}
            metalness={0}
          />
        </mesh>
      </group>
      {look.atmosphere && <Atmosphere {...look.atmosphere} fade={fade} lightDir={lightDir} />}
      {look.ring && <Ring url={look.ring} fade={fade} light={1} lightDir={lightDir} />}
    </group>
  );
}

/** One graha, drawn at the origin with radius 1. Supports optional dynamic lightDir. */
export function GrahaBody({
  id,
  fade,
  lightDir,
}: {
  id: GrahaId;
  fade: FadeRef;
  lightDir?: RefObject<Vector3>;
}) {
  const look = GRAHA_LOOKS[id];
  if (look.kind === 'sun') return <Sun fade={fade} />;
  if (look.kind === 'eclipse') return <Eclipse fade={fade} />;
  return <TexturedBody id={id} fade={fade} lightDir={lightDir} />;
}
