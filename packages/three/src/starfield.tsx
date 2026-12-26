'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  BufferAttribute,
  CustomBlending,
  OneFactor,
  BufferGeometry,
  type ShaderMaterial,
} from 'three';

const vertex = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vColor = aColor;
  vAlpha = 0.55 + 0.45 * sin(uTime * (0.6 + aPhase) + aPhase * 40.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uPixelRatio;
  gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  a *= a;
  vec3 c = vColor * a * vAlpha;
  gl_FragColor = vec4(c, max(max(c.r, c.g), c.b));
}
`;

/** Fine, sparse stars: sharp pin-points with a few warm and cool ones, never blurry blobs. */
export function Starfield({ count = 1400, radius = 60 }: { count?: number; radius?: number }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const mat = useRef<ShaderMaterial>(null);
  const geometry = useMemo(() => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = radius * (0.7 + rand() * 0.3);
      pos.set([r * s * Math.cos(th), r * u, -Math.abs(r * s * Math.sin(th)) - 8], i * 3);
      const bright = Math.pow(rand(), 6);
      size[i] = 0.8 + bright * 2.6;
      phase[i] = rand();
      const warm = rand();
      const tone = warm < 0.12 ? [1, 0.82, 0.62] : warm > 0.9 ? [0.72, 0.8, 1] : [0.92, 0.92, 0.95];
      const k = 0.35 + bright * 0.9;
      color.set(
        tone.map((c) => c * k),
        i * 3,
      );
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSize', new BufferAttribute(size, 1));
    g.setAttribute('aPhase', new BufferAttribute(phase, 1));
    g.setAttribute('aColor', new BufferAttribute(color, 3));
    return g;
  }, [count, radius]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 } }), []);
  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime!.value += dt;
    mat.current.uniforms.uPixelRatio!.value = dpr;
  });
  return (
    <points geometry={geometry} renderOrder={-2}>
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        blending={CustomBlending}
        blendSrc={OneFactor}
        blendDst={OneFactor}
        blendSrcAlpha={OneFactor}
        blendDstAlpha={OneFactor}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
