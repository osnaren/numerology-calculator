// The Moon: near-side maria at their real positions, saturated highlands, rayed craters.
import { makeRng, makeNoise, clamp, smoothstep, lerp, DEG, llToVec } from '../lib/core.mjs';
import { makeGrid } from '../lib/sphere.mjs';
import {
  makeCraters,
  makeCrater,
  stampCrater,
  bakeShade,
  slopeMag,
  addRays,
} from '../lib/craters.mjs';

// Mare "metaballs": [lat, lon, radius(deg), weight]. Summed gaussians are thresholded with fractal
// noise so neighbouring lobes merge into one lobate sea instead of a chain of circles.
const MARIA = [
  // Oceanus Procellarum: one sweeping sea from Cognitum up to Sinus Roris
  [52, -46, 8, 1],
  [44, -54, 10, 1],
  [34, -58, 12, 1],
  [22, -60, 13, 1],
  [10, -58, 12, 1],
  [0, -54, 10, 1],
  [-8, -46, 8, 1],
  [-14, -38, 5, 0.8],
  [8, -44, 11, 1],
  [20, -46, 11, 1],
  [32, -46, 9, 1],
  [-2, -36, 7, 1],
  [18, -71, 6, 0.9],
  [6, -69, 4.5, 0.8],
  [30, -70, 5, 0.8],
  [57, -38, 5, 0.9],
  // Imbrium (+ Sinus Iridum, Sinus Aestuum, Insularum)
  [33, -16, 15.5, 1.15],
  [27, -24, 8, 1],
  [44, -30, 5.5, 1],
  [11, -8, 4, 1],
  [7, -30, 6.5, 1],
  [16, -30, 5, 1],
  // Frigoris: long thin band
  [56, -28, 4.2, 1],
  [57.5, -18, 4.4, 1],
  [58, -8, 4.4, 1],
  [57.5, 2, 4.2, 1],
  [57, 12, 4, 1],
  [56, 22, 3.8, 1],
  [55, 32, 3.4, 1],
  [54, 41, 2.8, 0.9],
  // Serenitatis, Vaporum, Sinus Medii, Lacus Somniorum
  [28, 17.5, 9.5, 1.15],
  [13, 4, 4, 1],
  [3, 1, 3, 0.9],
  [37, 30, 4.5, 0.85],
  [20, 8, 3.5, 0.8],
  // Tranquillitatis
  [12, 25, 6.5, 1],
  [6, 31, 8, 1.1],
  [10, 39, 5.5, 1],
  [-1, 34, 5.5, 1],
  [4, 22, 4, 0.9],
  [15, 32, 4.5, 0.9],
  // Fecunditatis, Nectaris
  [-4, 51, 7, 1],
  [-12, 50, 5.5, 1],
  [2, 55, 4, 0.9],
  [-15, 54, 3.5, 0.8],
  [-15, 34.5, 5.2, 1.05],
  // Crisium (elongated E-W), Undarum, Spumans
  [17, 56, 5.8, 1.1],
  [17, 62, 5.8, 1.1],
  [7, 68, 2.4, 0.9],
  [1, 65, 2.2, 0.9],
  // Nubium, Cognitum, Humorum, Lacus Mortis/Somnii odds and ends
  [-20, -15, 8, 1],
  [-26, -9, 5.5, 0.9],
  [-14, -20, 6, 1],
  [-10, -23, 5, 1],
  [-24, -39, 5.5, 1.05],
  [-31, -17, 3, 0.8],
  // limb and far side
  [13, 86, 4, 1],
  [1, 87, 5, 1],
  [-45, 87, 3, 0.9],
  [-40, 95, 2.6, 0.9],
  [-50, 100, 2.2, 0.9],
  [-5.2, -68.6, 2.4, 1],
  [-19, -93, 3, 1],
  [-14, -86, 1.6, 0.9],
  [-26, -98, 1.6, 0.9],
  [27, 147, 3.4, 1],
  [-20.4, 129, 2.3, 1],
  [-36, -151, 3, 0.9],
  [-34, 164, 2, 0.9],
  [-57, -156, 1.8, 0.9],
  [-33, 147, 1.4, 0.9],
];

// basins with raised outer rings: [lat, lon, radius, depth(km), ringStrength]
const BASINS = [
  [33, -16, 17, 4.5, 1.0],
  [28, 17.5, 10.5, 3.5, 0.7],
  [17, 59, 9, 4, 0.8],
  [-15, 34.5, 7, 3, 0.7],
  [-24, -39, 7, 3, 0.6],
  [-19, -93, 9.5, 4, 1.0],
  [-6, 51, 9, 2, 0.3],
  [8, 30, 11, 2, 0.25],
  [-21, -16, 11, 2.2, 0.3],
  [27, 147, 7, 3, 0.6],
  [-36, -151, 9, 3, 0.6],
  [-53, -169, 38, 6, 0],
];

// named fresh craters: [lat, lon, radius(deg), rayLength (crater radii), ray brightness]
const RAYED = [
  [-43.3, -11.2, 1.42, 34, 0.2],
  [9.6, -20.1, 1.53, 17, 0.15],
  [8.1, -38.0, 0.53, 18, 0.14],
  [23.7, -47.4, 0.66, 11, 0.2],
  [36.0, 102.9, 0.36, 24, 0.16],
  [16.1, 46.8, 0.46, 13, 0.12],
  [-20.0, 162.0, 0.6, 15, 0.13],
  [-8.5, -62.0, 0.4, 10, 0.1],
  [21.0, 40.0, 0.3, 10, 0.1],
  [-33.0, 6.0, 0.25, 9, 0.09],
  [-5, 100, 0.5, 14, 0.12],
  [48, -150, 0.45, 14, 0.12],
  [-60, 40, 0.5, 14, 0.1],
];

export async function bakeMoon({ W = 2048, H = 1024, seed = 4201 } = {}) {
  const grid = makeGrid(W, H);
  const rng = makeRng(seed);
  const nz = makeNoise(seed),
    nz2 = makeNoise(seed + 1),
    nz3 = makeNoise(seed + 2);
  const N = W * H;
  const hReg = new Float32Array(N),
    hCr = new Float32Array(N),
    alb = new Float32Array(N),
    crAlb = new Float32Array(N);
  const mare = new Float32Array(N),
    tone = new Float32Array(N);
  const KM = 1 / 1737.4;
  const blobs = MARIA.map(([la, lo, r, w]) => ({
    c: llToVec(la * DEG, lo * DEG),
    cosCut: Math.cos(Math.min(Math.PI, r * DEG * 2.6)),
    r: r * DEG,
    w,
  }));
  const basins = BASINS.map(([la, lo, r, dkm, ring]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    d: dkm * KM,
    ring,
  }));
  const p = [0, 0, 0];

  // ---- regional pass: mare mask, basins, broad topography
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      grid.vec(x, y, p);
      // warp the lookup point so mare shorelines are lobate rather than circular
      const wx = nz.fbm(p[0] * 3 + 5, p[1] * 3, p[2] * 3, 4),
        wy = nz.fbm(p[0] * 3, p[1] * 3 + 9, p[2] * 3, 4),
        wz = nz.fbm(p[0] * 3, p[1] * 3, p[2] * 3 + 13, 4);
      const q0 = p[0] + 0.05 * wx,
        q1 = p[1] + 0.05 * wy,
        q2 = p[2] + 0.05 * wz;
      const ql = Math.hypot(q0, q1, q2);
      // soft union (p-norm) of the lobes: neighbours merge where they overlap but do not swell
      let acc = 0;
      for (const b of blobs) {
        const cd = (q0 * b.c[0] + q1 * b.c[1] + q2 * b.c[2]) / ql;
        if (cd < b.cosCut) continue;
        const d = Math.acos(Math.min(1, cd)) / b.r;
        const v = b.w * Math.exp(-0.693 * d * d);
        acc += v * v * v * v * v * v;
      }
      let field = Math.pow(acc, 1 / 6);
      // fractal shoreline: large lobes plus fine embayments
      field =
        field +
        0.16 * nz2.fbm(p[0] * 6, p[1] * 6, p[2] * 6, 6) +
        0.05 * nz3.fbm(p[0] * 40, p[1] * 40, p[2] * 40, 3);
      const m = smoothstep(0.44, 0.58, field);
      mare[i] = m;
      let h =
        0.0016 * nz.fbm(p[0] * 2.2 + 3, p[1] * 2.2, p[2] * 2.2, 6) +
        0.0007 * nz3.fbm(p[0] * 9, p[1] * 9, p[2] * 9, 5);
      for (const b of basins) {
        const cd = p[0] * b.c[0] + p[1] * b.c[1] + p[2] * b.c[2];
        if (cd < Math.cos(b.r * 1.8)) continue;
        const d = Math.acos(Math.min(1, cd)) / b.r;
        h -= b.d * Math.exp(-Math.pow(d / 0.85, 4));
        // mountain ring (e.g. Montes Apenninus), broken up by noise
        const ringN = 0.5 + 0.5 * nz2.fbm(p[0] * 14 + 7, p[1] * 14, p[2] * 14, 4);
        h +=
          b.ring *
          2.2 *
          KM *
          Math.exp(-Math.pow((d - 1.05) / 0.07, 2)) *
          smoothstep(0.35, 0.75, ringN);
        h +=
          b.ring *
          0.8 *
          KM *
          Math.exp(-Math.pow((d - 1.45) / 0.06, 2)) *
          smoothstep(0.45, 0.8, ringN);
      }
      hReg[i] = h;
      // albedo tone variation: highlands bright and variegated; maria dark with bluish/brownish units
      const hiT =
        0.64 +
        0.07 * nz3.fbm(p[0] * 3, p[1] * 3, p[2] * 3, 6) +
        0.035 * nz.fbm(p[0] * 30, p[1] * 30, p[2] * 30, 3);
      const unit = nz2.fbm(p[0] * 4 + 21, p[1] * 4, p[2] * 4, 5);
      // mare flow units: broad patches of different lava with fairly crisp contacts
      const flow = smoothstep(-0.3, 0.3, nz.fbm(p[0] * 3.5 + 40, p[1] * 3.5, p[2] * 3.5, 5));
      const shore = 1 - smoothstep(0.55, 0.85, field);
      const maT =
        lerp(0.385, 0.44, flow) +
        0.03 * unit +
        0.018 * nz3.fbm(p[0] * 40, p[1] * 40, p[2] * 40, 3) +
        0.05 * shore;
      tone[i] = lerp(hiT, maT, m);
      alb[i] = unit; // stash for tint
    }
  }

  // ---- craters
  const transR = 9 * KM; // simple/complex transition ~18 km diameter
  const craters = makeCraters(rng, {
    count: 70000,
    rMin: 0.11 * DEG,
    rMax: 7 * DEG,
    exponent: 2,
    transR,
    depthRatio: 0.19,
    oldR: 1.5 * DEG,
  });
  const FLOOD_AGE = 0.3;
  const layers = { hCr, alb: crAlb };
  const at = (c) => {
    const lat = Math.asin(c[1]),
      lon = Math.atan2(c[0], c[2]);
    const x = Math.min(W - 1, Math.max(0, Math.floor(((lon + Math.PI) / (2 * Math.PI)) * W)));
    const y = Math.min(H - 1, Math.max(0, Math.floor(((Math.PI / 2 - lat) / Math.PI) * H)));
    return y * W + x;
  };
  let flooded = false;
  const flood = () => {
    for (let i = 0; i < N; i++) {
      const m = mare[i];
      hCr[i] *= 1 - 0.93 * m;
      crAlb[i] *= 1 - m;
    }
    flooded = true;
  };
  for (const cr of craters) {
    if (!flooded && cr.age < FLOOD_AGE) flood();
    // fresh craters get bright ejecta; a few of the freshest also get rays
    // big craters are overwhelmingly old: age the large ones so only small craters look fresh
    if (cr.fresh > 0.95) cr.ejecta = 0.2 * Math.pow((cr.fresh - 0.95) / 0.05, 2);
    if (cr.fresh > 0.985 && cr.R > 0.18 * DEG)
      addRays(cr, rng, { n: 10 + rng.int(0, 10), len: 8 + 6 * rng.next(), bright: 0.12 });
    cr.interiorAlb = cr.fresh > 0.96 ? (0.06 * (cr.fresh - 0.96)) / 0.04 : 0;
    stampCrater(grid, layers, cr, nz3);
  }
  if (!flooded) flood();
  for (const [la, lo, rd, len, br] of RAYED) {
    const cr = makeCrater(llToVec(la * DEG, lo * DEG), rd * DEG, 0.0, rng, {
      transR,
      depthRatio: 0.19,
    });
    cr.ejecta = 0.2;
    cr.interiorAlb = 0.03;
    addRays(cr, rng, { n: Math.round(12 + len * 0.6), len, bright: br });
    stampCrater(grid, layers, cr, nz3);
  }

  // ---- compose
  const h = new Float32Array(N);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      grid.vec(x, y, p);
      // wrinkle ridges on maria, fine regolith roughness everywhere
      const ridge = nz.ridged(p[0] * 26, p[1] * 26, p[2] * 26, 3);
      h[i] =
        hReg[i] +
        hCr[i] +
        mare[i] * 0.00025 * Math.pow(ridge, 3) +
        0.00008 * nz2.fbm(p[0] * 120, p[1] * 120, p[2] * 120, 3);
    }
  const shade = bakeShade(grid, h, { azimuth: -95, elevation: 38, strength: 0.38 });
  // steep slopes expose immature, brighter regolith: crater walls and rims read even at high sun
  const slope = slopeMag(grid, h);
  const col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const m = mare[i];
    const a =
      clamp(tone[i] + crAlb[i] * (1 - 0.35 * m) + 0.12 * Math.min(1, slope[i] * 2.2), 0.05, 0.98) *
      shade[i];
    const unit = alb[i];
    // highlands: neutral warm grey; maria: titanium-rich units bluish, others brownish
    const tr = lerp(1.0, 0.985 + 0.03 * unit, m),
      tg = lerp(0.985, 0.985, m),
      tb = lerp(0.955, 0.975 - 0.035 * unit, m);
    col[i * 3] = a * tr;
    col[i * 3 + 1] = a * tg;
    col[i * 3 + 2] = a * tb;
  }
  return { col, h, W, H };
}
