'use client';
/* Throwaway hero sketches (Dec 2026). Rejected; kept for reference. See README.md here. */
import { Environment, Lightformer, Line, useTexture } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  type Group,
  LatheGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { GrahaId } from '@naazhi/core';
import { GrahaBody, LIGHT_DIR } from './bodies';
import { Starfield } from './starfield';
import { ALL_TEXTURES } from './looks';

const one = { current: 1 };

function Body({ id, p, s }: { id: GrahaId; p: [number, number, number]; s: number }) {
  return (
    <group position={p} scale={s}>
      <GrahaBody id={id} fade={one} />
    </group>
  );
}

/* A: Navagraha mandapam, Agama layout, north away from camera, east to the right. */
const AGAMA: [GrahaId, number, number][] = [
  ['suriyan', 0, 0],
  ['chandran', 1, 0],
  ['budhan', 0, 1],
  ['guru', -1, 0],
  ['sukran', 0, -1],
  ['sevvai', 1, 1],
  ['sani', -1, 1],
  ['rahu', -1, -1],
  ['kethu', 1, -1],
];
function Mandapam() {
  const g = useRef<Group>(null);
  useFrame((st) => {
    if (g.current) g.current.rotation.y = Math.sin(st.clock.elapsedTime * 0.08) * 0.12;
  });
  const step = 2.7;
  return (
    <group ref={g} position={[2.4, -0.6, 0.4]}>
      <mesh position={[0, -0.75, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.5, 9.4]} />
        <meshStandardMaterial color="#17130f" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <boxGeometry args={[8.8, 0.12, 8.8]} />
        <meshStandardMaterial color="#1f1a15" roughness={0.7} metalness={0.15} />
      </mesh>
      {AGAMA.map(([id, x, z]) => (
        <group key={id} position={[x * step, 0, z * step]}>
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.95, 1.05, 0.22, 64]} />
            <meshStandardMaterial color="#2a221a" roughness={0.5} metalness={0.4} />
          </mesh>
          <Body
            id={id}
            p={[0, id === 'suriyan' ? 0.75 : 0.62, 0]}
            s={id === 'suriyan' ? 0.62 : id === 'sani' ? 0.36 : 0.5}
          />
        </group>
      ))}
    </group>
  );
}

/* B: the living sky, Earth-centred, sidereal longitudes from a low-precision model. */
function skyNow(date: Date) {
  const d = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const r = Math.PI / 180;
  const n = (x: number) => ((x % 360) + 360) % 360;
  const g = n(357.528 + 0.9856003 * d);
  const sun = n(280.46 + 0.9856474 * d + 1.915 * Math.sin(g * r) + 0.02 * Math.sin(2 * g * r));
  const moon = n(218.316 + 13.176396 * d + 6.289 * Math.sin(n(134.963 + 13.064993 * d) * r));
  const node = n(125.045 - 0.0529538 * d);
  const earth = [Math.cos((sun + 180) * r), Math.sin((sun + 180) * r)];
  const helio = (L0: number, rate: number, a: number) => {
    const L = n(L0 + rate * d) * r;
    const x = a * Math.cos(L) - earth[0]!,
      y = a * Math.sin(L) - earth[1]!;
    return n(Math.atan2(y, x) / r);
  };
  const ay = 23.85 + (date.getUTCFullYear() - 2000) * 0.01397;
  const sid = (x: number) => n(x - ay);
  return {
    suriyan: sid(sun),
    chandran: sid(moon),
    budhan: sid(helio(252.25, 4.09233, 0.387)),
    sukran: sid(helio(181.98, 1.60213, 0.723)),
    sevvai: sid(helio(355.43, 0.52403, 1.524)),
    guru: sid(helio(34.35, 0.08309, 5.203)),
    sani: sid(helio(50.08, 0.03346, 9.537)),
    rahu: sid(node),
    kethu: sid(node + 180),
  } as Record<GrahaId, number>;
}
function ring(r: number, seg = 256) {
  return Array.from({ length: seg + 1 }, (_, i) => {
    const a = (i / seg) * Math.PI * 2;
    return new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
  });
}
function ticks(r0: number, r1: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return [
      new Vector3(Math.cos(a) * r0, 0, Math.sin(a) * r0),
      new Vector3(Math.cos(a) * r1, 0, Math.sin(a) * r1),
    ];
  });
}
function Sky() {
  const pos = useMemo(() => skyNow(new Date()), []);
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.01;
  });
  const R = 3.3;
  const brass = '#c2944a';
  return (
    <group ref={g} position={[2.2, 0, 0.6]}>
      <Line points={ring(R)} color={brass} lineWidth={1} transparent opacity={0.55} />
      <Line points={ring(R + 0.9)} color={brass} lineWidth={0.8} transparent opacity={0.35} />
      <Line points={ring(R + 1.5)} color="#ece7de" lineWidth={0.6} transparent opacity={0.25} />
      {ticks(R, R + 0.9, 12).map((p, i) => (
        <Line key={`r${i}`} points={p} color={brass} lineWidth={1} transparent opacity={0.5} />
      ))}
      {ticks(R + 0.9, R + 1.15, 27).map((p, i) => (
        <Line key={`n${i}`} points={p} color="#ece7de" lineWidth={0.8} transparent opacity={0.45} />
      ))}
      {ticks(R + 1.5, R + 1.62, 60).map((p, i) => (
        <Line
          key={`z${i}`}
          points={p}
          color="#ece7de"
          lineWidth={0.6}
          transparent
          opacity={i % 5 === 0 ? 0.6 : 0.25}
        />
      ))}
      {(Object.keys(pos) as GrahaId[]).map((id) => {
        const a = -pos[id] * (Math.PI / 180);
        return (
          <Body
            key={id}
            id={id}
            p={[Math.cos(a) * R, 0.0, Math.sin(a) * R]}
            s={id === 'suriyan' ? 0.5 : id === 'sani' ? 0.24 : 0.32}
          />
        );
      })}
      <mesh>
        <sphereGeometry args={[0.06, 16, 8]} />
        <meshBasicMaterial color={brass} />
      </mesh>
    </group>
  );
}

/* C: the lamp. A kuthuvilakku turned on a lathe, five flames, nine grahas in its light. */
const PROFILE: [number, number][] = [
  [0, 0],
  [1.05, 0],
  [1.08, 0.05],
  [1.0, 0.12],
  [0.86, 0.18],
  [0.7, 0.3],
  [0.5, 0.42],
  [0.34, 0.5],
  [0.2, 0.56],
  [0.16, 0.62],
  [0.24, 0.68],
  [0.16, 0.74],
  [0.12, 0.8],
  [0.11, 1.4],
  [0.2, 1.48],
  [0.12, 1.56],
  [0.11, 2.2],
  [0.24, 2.3],
  [0.13, 2.4],
  [0.12, 2.75],
  [0.3, 2.8],
  [0.62, 2.86],
  [0.82, 2.96],
  [0.86, 3.04],
  [0.8, 3.08],
  [0.58, 3.02],
  [0.2, 2.98],
  [0.12, 3.05],
  [0.1, 3.4],
  [0.2, 3.48],
  [0.1, 3.56],
  [0.09, 3.85],
  [0.16, 3.95],
  [0.05, 4.15],
  [0, 4.2],
];
const flameVertex = `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`;
const flameFragment = `uniform float uTime; uniform float uSeed; varying vec2 vUv;
void main(){ vec2 p = vUv - vec2(0.5, 0.18); float w = 0.5 + 0.06*sin(uTime*9.0+uSeed) ; p.x += 0.03*sin(uTime*6.0+p.y*8.0+uSeed);
 float h = clamp(p.y/0.72, 0.0, 1.0); float width = 0.16*(1.0-h)*sqrt(h+0.02)*2.2*w; float d = abs(p.x)/max(width,1e-3);
 float core = smoothstep(1.0, 0.0, d) * smoothstep(1.0, 0.75, h) * step(0.0, p.y + 0.03);
 float glow = exp(-length(p*vec2(2.4,1.3))*4.0)*0.55;
 vec3 c = mix(vec3(1.0,0.45,0.08), vec3(1.0,0.93,0.7), smoothstep(0.2,1.0,core)) * core * 1.6 + vec3(1.0,0.55,0.15)*glow;
 gl_FragColor = vec4(c, max(max(c.r,c.g),c.b)); }`;
function Flame({ p, seed }: { p: [number, number, number]; seed: number }) {
  const u = useMemo(() => ({ uTime: { value: 0 }, uSeed: { value: seed } }), [seed]);
  useFrame((st) => {
    u.uTime.value = st.clock.elapsedTime;
  });
  return (
    <mesh position={p}>
      <planeGeometry args={[0.55, 0.85]} />
      <shaderMaterial
        vertexShader={flameVertex}
        fragmentShader={flameFragment}
        uniforms={u}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
function Lamp() {
  const geo = useMemo(
    () =>
      new LatheGeometry(
        PROFILE.map(([x, y]) => new Vector2(x, y)),
        160,
      ),
    [],
  );
  const spouts = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI * 2 + 0.3);
  return (
    <group position={[2.4, -2.25, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color="#d6a453"
          metalness={1}
          roughness={0.26}
          envMapIntensity={1.2}
        />
      </mesh>
      {spouts.map((a, i) => (
        <group
          key={i}
          position={[Math.cos(a) * 0.84, 3.02, Math.sin(a) * 0.84]}
          rotation={[0, -a, 0]}
        >
          <mesh rotation={[0, 0, -Math.PI / 2 + 0.25]} position={[0.08, 0, 0]}>
            <coneGeometry args={[0.1, 0.3, 24]} />
            <meshStandardMaterial color="#d6a453" metalness={1} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {spouts.map((a, i) => (
        <Flame key={i} seed={i * 1.7} p={[Math.cos(a) * 1.02, 3.38, Math.sin(a) * 1.02]} />
      ))}
      <pointLight
        position={[0, 3.6, 0.6]}
        intensity={14}
        distance={14}
        decay={1.6}
        color="#ffb35c"
      />
    </group>
  );
}
const ARC: GrahaId[] = [
  'rahu',
  'sani',
  'guru',
  'sevvai',
  'suriyan',
  'sukran',
  'budhan',
  'chandran',
  'kethu',
];
function LampScene() {
  return (
    <>
      <Lamp />
      {ARC.map((id, i) => {
        const t = (i - 4) / 4;
        const a = t * 1.15;
        return (
          <Body
            key={id}
            id={id}
            p={[
              2.4 + Math.sin(a) * 5.4,
              1.6 + Math.cos(a * 1.4) * 1.2 - 0.6,
              -Math.cos(a) * 4.2 - 1.2,
            ]}
            s={id === 'suriyan' ? 0.62 : 0.42}
          />
        );
      })}
    </>
  );
}

function Scene({ dir }: { dir: string }) {
  return (
    <>
      <ambientLight intensity={0.02} />
      <directionalLight
        position={LIGHT_DIR.clone().multiplyScalar(10)}
        intensity={dir === 'c' ? 1.2 : 3.0}
        color="#fff3e2"
      />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3}
          color="#ffd9a0"
          position={[-4, 4, 3]}
          scale={[6, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#ffffff"
          position={[5, 2, -2]}
          scale={[3, 6, 1]}
        />
        <Lightformer form="ring" intensity={2} color="#ffb060" position={[0, 6, 0]} scale={3} />
      </Environment>
      <Starfield />
      {dir === 'a' && <Mandapam />}
      {dir === 'b' && <Sky />}
      {dir === 'c' && <LampScene />}
    </>
  );
}

const CAMS: Record<string, { pos: [number, number, number]; fov: number }> = {
  a: { pos: [2.4, 8.2, 11.2], fov: 36 },
  b: { pos: [2.2, 7.4, 8.6], fov: 44 },
  c: { pos: [2.4, 0.8, 9.6], fov: 42 },
};
const COPY: Record<string, { eyebrow: string; title: string; ta: string; body: string }> = {
  a: {
    eyebrow: 'Navagraha mandapam',
    title: 'Nine lights, as the temple keeps them',
    ta: 'நவக்கிரகம்',
    body: 'Surya at the centre, the other eight around him, no two facing each other.',
  },
  b: {
    eyebrow: 'The sky tonight',
    title: 'Where the nine stand right now',
    ta: 'வான்',
    body: 'Twelve rasis, twenty-seven stars and sixty naazhigai, turning with the real sky.',
  },
  c: {
    eyebrow: 'Jyotisha',
    title: 'The study of light begins with a lamp',
    ta: 'ஒளி',
    body: 'Light the lamp, and the nine grahas come out of the dark.',
  },
};

export default function Proto({ dir, phone }: { dir: string; phone: boolean }) {
  useMemo(() => ALL_TEXTURES.forEach((u) => useTexture.preload(u)), []);
  const cam = CAMS[dir] ?? CAMS.a!;
  const copy = COPY[dir] ?? COPY.a!;
  const p = phone
    ? {
        pos: [
          cam.pos[0],
          cam.pos[1] * (dir === 'b' ? 1.25 : 1.5),
          cam.pos[2] * (dir === 'b' ? 1.35 : 1.7),
        ] as [number, number, number],
        fov: cam.fov + 14,
      }
    : cam;
  return (
    <div
      id="proto"
      className="fixed inset-0 z-[9999] overflow-hidden"
      style={{
        background: 'radial-gradient(120% 90% at 50% 30%, #1b1611 0%, #0d0b09 60%, #070605 100%)',
      }}
    >
      <style>
        {
          'body > *:not(:has(#proto)) {display:none !important} header, footer {display:none !important} canvas:not(#proto canvas) {display:none !important}'
        }
      </style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 text-center font-[family-name:var(--font-tamil-serif,serif)] leading-none select-none"
        style={{
          top: phone ? '12%' : '8%',
          fontSize: phone ? '30vw' : '22vw',
          color: 'rgba(242,230,204,0.045)',
        }}
      >
        {copy.ta}
      </div>
      <Canvas
        className="!absolute inset-0"
        dpr={[1, 1.5]}
        camera={{ position: p.pos, fov: p.fov }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0, 0);
          gl.toneMapping = ACESFilmicToneMapping;
          camera.lookAt(
            phone ? (dir === 'b' ? 2.2 : 2.4) : dir === 'b' ? 1.0 : 1.1,
            dir === 'c' ? 0.3 : phone ? -1.2 : 0,
            0,
          );
        }}
      >
        <Suspense fallback={null}>
          <Scene dir={dir} />
        </Suspense>
      </Canvas>
      <div
        className={phone ? 'absolute inset-x-5 bottom-8' : 'absolute bottom-16 left-14 max-w-md'}
      >
        <p
          className="font-mono text-[11px] tracking-[0.2em] uppercase"
          style={{ color: '#c2944a' }}
        >
          {copy.eyebrow}
        </p>
        <h1
          className="mt-3 font-[family-name:var(--font-instrument)] text-[44px] leading-[1.02]"
          style={{ color: '#f2e6cc' }}
        >
          {copy.title}
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: 'rgba(242,230,204,0.7)' }}>
          {copy.body}
        </p>
      </div>
    </div>
  );
}
