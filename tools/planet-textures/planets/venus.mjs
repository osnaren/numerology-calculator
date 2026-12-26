// Venus: a featureless-looking cream/ochre cloud deck. Very low-contrast banding, the sideways "Y"
// chevrons of the super-rotating upper clouds, swirls, bright polar collars and darker polar vortices.
import { makeNoise, clamp, smoothstep, lerp, DEG } from '../lib/core.mjs';
import { makeGrid } from '../lib/sphere.mjs';
import { renderParallel } from '../lib/parallel.mjs';

const SEED = 2402;

export async function venusShader(_params, { width, height }) {
  const grid = makeGrid(width, height);
  const nz = makeNoise(SEED),
    nz2 = makeNoise(SEED + 1),
    nz3 = makeNoise(SEED + 2),
    nz4 = makeNoise(SEED + 3);
  const p = [0, 0, 0];
  return (x, y, out, off) => {
    grid.vec(x, y, p);
    const lat = grid.lat[y],
      latd = lat / DEG,
      sl = Math.abs(Math.sin(lat));
    // chevrons: rotate the sampling point about the pole by an angle that grows with |latitude|,
    // so east-west streaks bend into a "<" whose tip sits on the equator
    const a = -1.7 * Math.pow(sl, 0.7);
    const ca = Math.cos(a),
      sa = Math.sin(a);
    let qx = p[0] * ca + p[2] * sa,
      qy = p[1],
      qz = -p[0] * sa + p[2] * ca;
    // swirl: domain warp
    const w1 = nz.fbm(qx * 2.5, qy * 4, qz * 2.5, 5),
      w2 = nz.fbm(qx * 2.5 + 7, qy * 4, qz * 2.5 - 3, 5);
    qx += 0.22 * w1;
    qz += 0.22 * w2;
    qy += 0.06 * w1;
    const band = nz2.fbm(qx * 1.6, qy * 9, qz * 1.6, 6);
    const streak = nz3.fbm(qx * 6, qy * 34, qz * 6, 5);
    const mottle = nz4.fbm(p[0] * 9, p[1] * 9, p[2] * 9, 5);
    const yfeat = nz4.fbm(qx * 0.7 + 3, qy * 2.6, qz * 0.7, 3); // large dark "Y"-like belts
    // broad tone: slightly darker equatorial belt, bright cold collars near ±65°, darker vortices at the poles
    const collar = Math.exp(-(((Math.abs(latd) - 64) / 7) ** 2));
    const vortex = smoothstep(74, 88, Math.abs(latd));
    let t =
      0.5 +
      0.15 * band +
      0.08 * streak +
      0.03 * mottle +
      0.14 * yfeat +
      0.07 * collar -
      0.05 * smoothstep(30, 0, Math.abs(latd)) -
      0.09 * vortex;
    // palette: ochre shadow -> cream -> pale ivory (very low contrast overall)
    const lo = [0.8, 0.69, 0.48],
      mid = [0.9, 0.82, 0.63],
      hi = [0.95, 0.91, 0.78];
    t = clamp(t);
    const c =
      t < 0.5
        ? [lerp(lo[0], mid[0], t * 2), lerp(lo[1], mid[1], t * 2), lerp(lo[2], mid[2], t * 2)]
        : [
            lerp(mid[0], hi[0], t * 2 - 1),
            lerp(mid[1], hi[1], t * 2 - 1),
            lerp(mid[2], hi[2], t * 2 - 1),
          ];
    out[off] = c[0];
    out[off + 1] = c[1];
    out[off + 2] = c[2];
  };
}

export async function bakeVenus({ W = 2048, H = 1024 } = {}) {
  const col = await renderParallel({
    module: new URL(import.meta.url),
    factory: 'venusShader',
    width: W,
    height: H,
    channels: 3,
  });
  return { col, W, H };
}
