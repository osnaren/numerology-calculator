// Impact craters stamped directly on the sphere (no equirect distortion).
// Heights are in units of the planet radius; angles in radians.
import { forEachInCap } from './sphere.mjs';
import { clamp, smoothstep, tangentFrame } from './core.mjs';

/** radius from a truncated power law: N(>r) ∝ r^-exponent */
export function sampleRadius(rng, rMin, rMax, exponent = 2) {
  const u = rng.next();
  const A = Math.pow(rMin, -exponent),
    B = Math.pow(rMax, -exponent);
  return Math.pow(A - u * (A - B), -1 / exponent);
}

/**
 * Build a crater population.
 * transR: simple-to-complex transition radius (radians). depthRatio: depth/diameter of fresh simple craters.
 */
export function makeCraters(
  rng,
  {
    count,
    rMin,
    rMax,
    exponent = 2,
    transR,
    depthRatio = 0.2,
    rimRatio = 0.22,
    irr = 0.06,
    at = null,
    oldR = Infinity,
  },
) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const R = sampleRadius(rng, rMin, rMax, exponent);
    const c = at ? at(rng) : rng.unitVec();
    // large craters are overwhelmingly ancient: skew their ages old
    const age = Math.pow(rng.next(), 1 / (1 + 3 * Math.min(1, R / oldR)));
    list.push(makeCrater(c, R, age, rng, { transR, depthRatio, rimRatio, irr }));
  }
  list.sort((a, b) => b.age - a.age); // oldest first
  return list;
}

export function makeCrater(
  c,
  R,
  age,
  rng,
  { transR, depthRatio = 0.2, rimRatio = 0.22, irr = 0.06 },
) {
  const fresh = 1 - age;
  let depth =
    R < transR ? 2 * depthRatio * R : 2 * depthRatio * transR * Math.pow(R / transR, 0.32);
  let rim = depth * rimRatio;
  const floor = R < transR ? 0 : clamp(0.25 + 0.17 * Math.log(R / transR), 0, 0.62);
  let peak = R > 2.2 * transR && R < 40 * transR ? depth * 0.32 * (0.6 + 0.4 * rng.next()) : 0;
  const deg = 0.3 + 0.7 * Math.sqrt(fresh);
  depth *= deg;
  rim *= 0.15 + 0.85 * fresh;
  peak *= deg;
  return {
    c,
    R,
    age,
    fresh,
    depth,
    rim,
    floor,
    peak,
    wallExp: 1.25 + 1.45 * fresh,
    irr: irr * (0.6 + 0.8 * rng.next()),
    seed: [rng.range(-500, 500), rng.range(-500, 500), rng.range(-500, 500)],
    ejecta: 0,
    rays: 0,
    rayLen: 0,
    interiorAlb: 0,
    rayList: null,
  };
}

/** give a crater an explicit ray system: n rays of random azimuth, width, length and brightness */
export function addRays(cr, rng, { n = 14, len = 12, bright = 0.2 }) {
  cr.rays = bright;
  cr.rayLen = len;
  cr.rayList = [];
  for (let k = 0; k < n; k++) {
    const major = k < Math.ceil(n * 0.3);
    cr.rayList.push({
      a: rng.range(-Math.PI, Math.PI),
      w: (major ? 0.38 : 0.2) * (0.6 + 0.8 * rng.next()),
      L: len * (major ? 0.6 + 0.4 * rng.next() : 0.15 + 0.45 * rng.next()),
      b: major ? 0.7 + 0.3 * rng.next() : 0.3 + 0.4 * rng.next(),
      wob: rng.range(0.02, 0.09),
      s: rng.range(-100, 100),
    });
  }
  return cr;
}

/** crater height profile at normalised distance d (1 = rim crest) */
export function profile(cr, d) {
  if (d < 1) {
    let h;
    if (d <= cr.floor) h = -cr.depth;
    else {
      const t = (d - cr.floor) / (1 - cr.floor);
      h = -cr.depth + (cr.depth + cr.rim) * Math.pow(t, cr.wallExp);
    }
    if (cr.peak > 0) h += cr.peak * Math.exp(-(d * d) / 0.018);
    return h;
  }
  if (d > 3) return 0;
  const outer = 1 + (1 - cr.fresh) * 0.6; // older rims are broader and softer
  return cr.rim * Math.pow(d, -4.2 / outer) * (1 - smoothstep(2.0, 3.0, d));
}

/**
 * Stamp one crater into the layers. hCr: crater relief layer; alb: additive albedo layer.
 * Younger craters partially erase what lies inside them.
 */
export function stampCrater(grid, layers, cr, noise, opts = {}) {
  const { hCr, alb } = layers;
  const W = grid.W;
  const pxAng = Math.PI / grid.H;
  const ext = cr.R * Math.max(3, cr.rays ? cr.rayLen : 0);
  const { E, N } = tangentFrame(cr.c);
  const p = [0, 0, 0];
  const f = 2.2 / cr.R;
  const useIrr = cr.R > 1.2 * pxAng && cr.irr > 0;
  const ejectaAlb = cr.ejecta;
  const s = cr.seed;
  const obl = opts.obliterate ?? 0.9;
  forEachInCap(grid, cr.c, ext, (x, y, cosd) => {
    const i = y * W + x;
    const ang = Math.acos(cosd > 1 ? 1 : cosd);
    let d = ang / cr.R;
    if (useIrr && d < 3.2) {
      grid.vec(x, y, p);
      d *= 1 + cr.irr * noise.n3(p[0] * f + s[0], p[1] * f + s[1], p[2] * f + s[2]);
    }
    if (d < 3) {
      const dh = profile(cr, d);
      if (d < 1.05) {
        const w = obl * (0.35 + 0.65 * cr.fresh) * (1 - smoothstep(0.8, 1.05, d));
        hCr[i] = hCr[i] * (1 - w) + dh;
        if (alb) alb[i] *= 1 - w;
      } else {
        hCr[i] += dh;
      }
      if (alb) {
        if (ejectaAlb > 0) {
          grid.vec(x, y, p);
          let e = d < 1 ? 0.5 + 0.5 * d : Math.exp(-(d - 1) * 2.2);
          if (d >= 1) {
            // ejecta blankets are streaky and patchy, not uniform discs
            const pe = p[0] * E[0] + p[1] * E[1] + p[2] * E[2];
            const pn = p[0] * N[0] + p[1] * N[1] + p[2] * N[2];
            const a = Math.atan2(pn, pe);
            const st =
              0.5 +
              0.5 * noise.n3(Math.cos(a) * 11 + s[0], Math.sin(a) * 11 + s[1], d * 0.8 + s[2]);
            e *= 0.25 + 1.1 * st * st;
          }
          const k = 5 / cr.R;
          e *=
            0.55 + 0.45 * (0.5 + 0.5 * noise.n3(p[0] * k - s[1], p[1] * k + s[2], p[2] * k + s[0]));
          alb[i] += ejectaAlb * e;
        }
        if (cr.interiorAlb && d < 1) alb[i] += cr.interiorAlb * (1 - smoothstep(0.6, 1.0, d));
      }
    }
    if (cr.rayList && alb && d > 0.85) {
      grid.vec(x, y, p);
      const pe = p[0] * E[0] + p[1] * E[1] + p[2] * E[2];
      const pn = p[0] * N[0] + p[1] * N[1] + p[2] * N[2];
      const a = Math.atan2(pn, pe);
      let sum = 0;
      for (const r of cr.rayList) {
        if (d > r.L) continue;
        // rays wander slightly along their length and widen a little with distance
        let da = a - r.a - r.wob * noise.n3(d * 0.06 + r.s, r.s * 0.7, 3.3);
        da -= 2 * Math.PI * Math.round(da / (2 * Math.PI));
        const off = (da * d) / (r.w * (1 + d * 0.015));
        if (off > 3 || off < -3) continue;
        const along = 0.55 + 0.45 * noise.n3(d * 0.35 + r.s, r.s, 7.1);
        sum +=
          r.b *
          Math.exp(-off * off) *
          along *
          (1 - smoothstep(0.45 * r.L, r.L, d)) *
          smoothstep(1.0, 3.5, d);
      }
      // diffuse bright nimbus of fine streaks close to the crater
      const st = 0.5 + 0.5 * noise.n3(Math.cos(a) * 30 + s[0], Math.sin(a) * 30 + s[1], d * 0.3);
      const halo = Math.exp(-Math.max(0, d - 1) / 1.6) * (0.35 + 0.65 * st * st);
      alb[i] += cr.rays * (sum + 0.5 * halo);
    }
  });
}

/** hill-shade relief baked into a colour map: returns a multiplier per pixel */
export function bakeShade(
  grid,
  h,
  { azimuth = -90, elevation = 35, strength = 0.5, exaggerate = 1 } = {},
) {
  const { W, H, cosLat } = grid;
  const dLon = (2 * Math.PI) / W,
    dLat = Math.PI / H;
  const az = (azimuth * Math.PI) / 180,
    el = (elevation * Math.PI) / 180;
  // light direction in local (east, north, up)
  const le = Math.sin(az) * Math.cos(el),
    ln = Math.cos(az) * Math.cos(el),
    lu = Math.sin(el);
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const ya = Math.max(0, y - 1),
      yb = Math.min(H - 1, y + 1);
    const cl = Math.max(0.02, cosLat[y]);
    for (let x = 0; x < W; x++) {
      const xa = (x - 1 + W) % W,
        xb = (x + 1) % W;
      const sx = ((h[y * W + xb] - h[y * W + xa]) / (2 * dLon * cl)) * exaggerate;
      const sy = ((h[ya * W + x] - h[yb * W + x]) / ((yb - ya) * dLat)) * exaggerate;
      // linear hill-shade: mean brightness of rough ground is preserved (no bright crater floors)
      const rel = (-sx * le - sy * ln) / lu;
      const v = 1 + strength * rel;
      out[y * W + x] = v < 0.2 ? 0.2 + 0.1 * Math.tanh((v - 0.2) * 5) : v > 1.7 ? 1.7 : v;
    }
  }
  return out;
}

/** slope magnitude (rise per radian) of a height map */
export function slopeMag(grid, h) {
  const { W, H, cosLat } = grid;
  const dLon = (2 * Math.PI) / W,
    dLat = Math.PI / H;
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const ya = Math.max(0, y - 1),
      yb = Math.min(H - 1, y + 1);
    const cl = Math.max(0.02, cosLat[y]);
    for (let x = 0; x < W; x++) {
      const sx = (h[y * W + ((x + 1) % W)] - h[y * W + ((x - 1 + W) % W)]) / (2 * dLon * cl);
      const sy = (h[ya * W + x] - h[yb * W + x]) / ((yb - ya) * dLat);
      out[y * W + x] = Math.hypot(sx, sy);
    }
  }
  return out;
}
