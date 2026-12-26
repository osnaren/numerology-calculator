/**
 * Pure SceneRig state, frame-rate-independent damping, and responsive pose resolution.
 *
 * One persistent near-photographic 3D Graha + golden Sanctum Atmosphere driven by one
 * continuous GSAP ScrollTrigger timeline across Acts I and II, sleeping cleanly before Act III
 * so zero 3D element ever bleeds onto lower sections.
 */

export interface SceneRig {
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  lookAtX: number;
  lookAtY: number;
  lookAtZ: number;
  lightX: number;
  lightY: number;
  lightZ: number;
  lightIntensity: number;
  /** Persistent hero/story 3D Graha visibility (0..1). */
  grahaOpacity: number;
  grahaX: number;
  grahaY: number;
  grahaZ: number;
  grahaScale: number;
  grahaYaw: number;
  grahaPitch: number;
  /** Subtle pointer parallax (-1..1). */
  pointerX: number;
  pointerY: number;
  /** Subtle golden sanctum motes visibility (0..1). */
  motesOpacity: number;
}

export type ViewportProfile = 'desktop' | 'phone' | 'shortPhone';

export interface ResponsivePoses<T> {
  readonly desktop: T;
  readonly phone: T;
  readonly shortPhone?: T;
}

export const DEFAULT_RIG: Readonly<SceneRig> = {
  cameraX: 0,
  cameraY: 0,
  cameraZ: 7.6,
  lookAtX: 0,
  lookAtY: 0,
  lookAtZ: 0,
  lightX: -6,
  lightY: 3.4,
  lightZ: 7,
  lightIntensity: 3.2,
  grahaOpacity: 1,
  grahaX: 1.48,
  grahaY: -0.06,
  grahaZ: 0,
  grahaScale: 1.04,
  grahaYaw: 0,
  grahaPitch: 0,
  pointerX: 0,
  pointerY: 0,
  motesOpacity: 0.65,
};

const RIG_KEYS = Object.keys(DEFAULT_RIG) as (keyof SceneRig)[];

/** Returns a fresh mutable rig initialized from defaults + optional overrides. */
export function createRig(overrides?: Partial<SceneRig>): SceneRig {
  return { ...DEFAULT_RIG, ...overrides };
}

/** Copies every numeric channel from `source` into `dest` in place. */
export function copyRig(dest: SceneRig, source: Readonly<Partial<SceneRig>>): void {
  for (const key of RIG_KEYS) {
    const val = source[key];
    if (typeof val === 'number') dest[key] = val;
  }
}

/**
 * Frame-rate-independent exponential damping from `current` toward `target`.
 * Guarantees identical feel on 60 Hz, 120 Hz ProMotion, and constrained mobile GPUs.
 */
export function dampRig(
  current: SceneRig,
  target: Readonly<SceneRig>,
  dt: number,
  lambda = 7,
): void {
  const clampedDt = Math.min(Math.max(dt, 0), 1 / 15);
  const alpha = 1 - Math.exp(-lambda * clampedDt);
  for (const key of RIG_KEYS) {
    const cur = current[key];
    const tgt = target[key];
    const diff = tgt - cur;
    current[key] = Math.abs(diff) < 1e-4 ? tgt : cur + diff * alpha;
  }
}

/** Classifies viewport dimensions into one of three choreographed pose profiles. */
export function detectViewportProfile(width: number, height: number): ViewportProfile {
  if (width >= 1024) return 'desktop';
  if (height <= 700) return 'shortPhone';
  return 'phone';
}

/** Selects the right pose for the active viewport profile. */
export function resolvePose<T>(poses: ResponsivePoses<T>, profile: ViewportProfile): T {
  if (profile === 'desktop') return poses.desktop;
  if (profile === 'shortPhone') return poses.shortPhone ?? poses.phone;
  return poses.phone;
}
