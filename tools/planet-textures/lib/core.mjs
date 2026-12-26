// Shared deterministic maths: seeded RNG, simplex noise helpers, small utilities.
import { createNoise3D } from 'simplex-noise';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const r = mulberry32(seed);
  const rng = {
    next: r,
    range: (a, b) => a + (b - a) * r(),
    int: (a, b) => Math.floor(a + (b - a + 1) * r()),
    normal: () => {
      const u = Math.max(1e-12, r());
      const v = r();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    /** uniformly distributed unit vector */
    unitVec: () => {
      const z = 2 * r() - 1;
      const t = 2 * Math.PI * r();
      const s = Math.sqrt(1 - z * z);
      return [s * Math.cos(t), z, s * Math.sin(t)];
    },
  };
  return rng;
}

/** A seeded 3D simplex noise with fractal helpers. All inputs are 3D so sphere sampling is seamless. */
export function makeNoise(seed) {
  const n3 = createNoise3D(mulberry32(seed * 7919 + 17));
  function fbm(x, y, z, oct = 5, lac = 2.0, gain = 0.5) {
    let s = 0,
      a = 1,
      f = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      s += a * n3(x * f + i * 11.7, y * f - i * 5.3, z * f + i * 3.1);
      norm += a;
      a *= gain;
      f *= lac;
    }
    return s / norm;
  }
  function ridged(x, y, z, oct = 5, lac = 2.0, gain = 0.5) {
    let s = 0,
      a = 1,
      f = 1,
      norm = 0,
      prev = 1;
    for (let i = 0; i < oct; i++) {
      let v = 1 - Math.abs(n3(x * f + i * 7.3, y * f + i * 2.9, z * f - i * 4.1));
      v *= v;
      s += a * v * prev;
      prev = v;
      norm += a;
      a *= gain;
      f *= lac;
    }
    return s / norm;
  }
  function turb(x, y, z, oct = 5, lac = 2.0, gain = 0.5) {
    let s = 0,
      a = 1,
      f = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      s += a * Math.abs(n3(x * f + i * 13.1, y * f + i * 1.7, z * f + i * 8.9));
      norm += a;
      a *= gain;
      f *= lac;
    }
    return s / norm;
  }
  return { n3, fbm, ridged, turb };
}

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}
export const DEG = Math.PI / 180;

/** sRGB byte colour -> linear float */
export function srgbToLin(c) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
export function linToSrgb(v) {
  v = clamp(v);
  return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
}

/** latitude/longitude (radians) -> unit vector. Y is the north pole; lon 0 faces +Z, east is +X. */
export function llToVec(lat, lon) {
  const c = Math.cos(lat);
  return [c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)];
}
export function vecToLat(p) {
  return Math.asin(clamp(p[1], -1, 1));
}
export function vecToLon(p) {
  return Math.atan2(p[0], p[2]);
}

/** local east/north unit vectors at a unit vector p */
export function tangentFrame(p) {
  let ex = p[2],
    ez = -p[0];
  let l = Math.hypot(ex, ez);
  if (l < 1e-9) {
    ex = 1;
    ez = 0;
    l = 1;
  }
  const E = [ex / l, 0, ez / l];
  const N = [p[1] * E[2] - p[2] * E[1], p[2] * E[0] - p[0] * E[2], p[0] * E[1] - p[1] * E[0]];
  // N = p x E  (points toward +Y in the northern direction)
  return { E, N };
}
