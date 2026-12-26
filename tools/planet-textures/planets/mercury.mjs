// Mercury: saturated cratered terrain, smooth plains (Caloris interior, northern plains), low-reflectance
// material, lobate scarps and bright rayed craters (Hokusai, Kuiper, Debussy...). Muted grey-tan palette.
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

const KM = 1 / 2439.7;

// smooth plains: [lat, lon, radius°, weight]
const PLAINS = [
  [30.5, -170.2, 15, 1.1],
  [65, 30, 18, 1],
  [72, -60, 14, 1],
  [62, 100, 12, 0.9],
  [78, 160, 12, 0.9],
  [55, -20, 8, 0.8],
  [-5, -100, 6, 0.8],
  [20, 130, 6, 0.75],
  [-30, 60, 5, 0.7],
  [10, -40, 5, 0.7],
];

// [lat, lon, radius°, ray length (radii), brightness]
const RAYED = [
  [57.8, 16.8, 1.12, 34, 0.24],
  [-11.4, -31.5, 0.73, 16, 0.18],
  [-33.9, 12.5, 1.0, 26, 0.22],
  [37.0, -127.0, 0.7, 14, 0.16],
  [-58.0, -150.0, 0.5, 12, 0.14],
  [12.0, 80.0, 0.45, 14, 0.15],
  [-20.0, 140.0, 0.55, 16, 0.16],
  [25.0, -60.0, 0.35, 10, 0.12],
];

const BASINS = [
  [30.5, -170.2, 18, 2.5, 2.2],
  [-28, -60, 9, 1.5, 1],
  [-35, 125, 8, 1.5, 0.9],
  [45, 70, 7, 1.2, 0.8],
];

export async function bakeMercury({ W = 2048, H = 1024, seed = 1170 } = {}) {
  const grid = makeGrid(W, H);
  const rng = makeRng(seed);
  const nz = makeNoise(seed),
    nz2 = makeNoise(seed + 1),
    nz3 = makeNoise(seed + 2),
    nz4 = makeNoise(seed + 3);
  const N = W * H;
  const hReg = new Float32Array(N),
    hCr = new Float32Array(N),
    crAlb = new Float32Array(N);
  const plains = new Float32Array(N),
    tone = new Float32Array(N),
    lrm = new Float32Array(N);
  const pb = PLAINS.map(([la, lo, r, w]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    w,
    cosCut: Math.cos(Math.min(Math.PI, r * DEG * 2.8)),
  }));
  const basins = BASINS.map(([la, lo, r, d, rim]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    d: d * KM,
    rim: rim * KM,
  }));
  // lobate scarps: random great-circle arcs
  const scarps = [];
  for (let k = 0; k < 26; k++) {
    const a = rng.unitVec();
    let t = rng.unitVec();
    const d = t[0] * a[0] + t[1] * a[1] + t[2] * a[2];
    t = [t[0] - d * a[0], t[1] - d * a[1], t[2] - d * a[2]];
    const l = Math.hypot(t[0], t[1], t[2]);
    const n = [
      (a[1] * t[2] - a[2] * t[1]) / l,
      (a[2] * t[0] - a[0] * t[2]) / l,
      (a[0] * t[1] - a[1] * t[0]) / l,
    ];
    scarps.push({
      a,
      n,
      len: rng.range(5, 18) * DEG,
      h: rng.range(0.8, 2.5) * KM,
      side: rng.next() < 0.5 ? 1 : -1,
    });
  }
  const p = [0, 0, 0];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      grid.vec(x, y, p);
      const w = 0.07;
      const q0 = p[0] + w * nz.fbm(p[0] * 3 + 5, p[1] * 3, p[2] * 3, 4),
        q1 = p[1] + w * nz.fbm(p[0] * 3, p[1] * 3 + 9, p[2] * 3, 4),
        q2 = p[2] + w * nz.fbm(p[0] * 3, p[1] * 3, p[2] * 3 + 13, 4);
      const ql = Math.hypot(q0, q1, q2);
      let acc = 0;
      for (const b of pb) {
        const cd = (q0 * b.c[0] + q1 * b.c[1] + q2 * b.c[2]) / ql;
        if (cd < b.cosCut) continue;
        const d = Math.acos(Math.min(1, cd)) / b.r;
        acc += b.w * Math.exp(-0.693 * d * d);
      }
      const f = acc + 0.2 * nz2.fbm(p[0] * 8, p[1] * 8, p[2] * 8, 5);
      plains[i] = smoothstep(0.42, 0.6, f);
      let h =
        0.0012 * nz.fbm(p[0] * 2.5 + 3, p[1] * 2.5, p[2] * 2.5, 6) +
        0.0005 * nz3.fbm(p[0] * 10, p[1] * 10, p[2] * 10, 5);
      for (const b of basins) {
        const d = Math.acos(clamp(p[0] * b.c[0] + p[1] * b.c[1] + p[2] * b.c[2], -1, 1)) / b.r;
        if (d < 1.8)
          h +=
            -b.d * Math.exp(-Math.pow(d / 0.85, 4)) +
            b.rim *
              Math.exp(-(((d - 1.05) / 0.08) ** 2)) *
              smoothstep(0.3, 0.7, 0.5 + 0.5 * nz2.fbm(p[0] * 14, p[1] * 14, p[2] * 14, 3));
      }
      for (const s of scarps) {
        const dn = p[0] * s.n[0] + p[1] * s.n[1] + p[2] * s.n[2];
        if (Math.abs(dn) > 0.03) continue;
        const along = Math.acos(clamp(p[0] * s.a[0] + p[1] * s.a[1] + p[2] * s.a[2], -1, 1));
        if (along > s.len) continue;
        const wig = dn + 0.006 * nz.fbm(p[0] * 30, p[1] * 30, p[2] * 30, 3);
        const step =
          smoothstep(-0.0015, 0.004, wig * s.side) * (1 - smoothstep(0.004, 0.02, wig * s.side));
        h += s.h * step * (1 - smoothstep(0.6 * s.len, s.len, along));
      }
      hReg[i] = h;
      // low-reflectance material: darker, slightly bluish patches; plains are a touch brighter and warmer
      lrm[i] = smoothstep(0.0, 0.6, nz4.fbm(p[0] * 2.2 + 7, p[1] * 2.2, p[2] * 2.2, 5));
      tone[i] =
        0.56 +
        0.04 * nz3.fbm(p[0] * 5, p[1] * 5, p[2] * 5, 5) +
        0.025 * nz.fbm(p[0] * 35, p[1] * 35, p[2] * 35, 3) -
        0.05 * lrm[i] +
        0.04 * plains[i];
    }

  const transR = 6 * KM;
  const craters = makeCraters(rng, {
    count: 80000,
    rMin: 0.11 * DEG,
    rMax: 6 * DEG,
    exponent: 2,
    transR,
    depthRatio: 0.18,
    oldR: 1.5 * DEG,
  });
  const FLOOD = 0.35;
  let flooded = false;
  for (const cr of craters) {
    if (!flooded && cr.age < FLOOD) {
      for (let i = 0; i < N; i++) {
        const m = plains[i];
        hCr[i] *= 1 - 0.9 * m;
        crAlb[i] *= 1 - m;
      }
      flooded = true;
    }
    if (cr.fresh > 0.95) cr.ejecta = 0.16 * Math.pow((cr.fresh - 0.95) / 0.05, 2);
    if (cr.fresh > 0.99 && cr.R > 0.2 * DEG)
      addRays(cr, rng, { n: 10 + rng.int(0, 8), len: 8 + 6 * rng.next(), bright: 0.1 });
    cr.interiorAlb = cr.fresh > 0.96 ? 0.05 : 0;
    stampCrater(grid, { hCr, alb: crAlb }, cr, nz3);
  }
  for (const [la, lo, rd, len, br] of RAYED) {
    const cr = makeCrater(llToVec(la * DEG, lo * DEG), rd * DEG, 0, rng, {
      transR,
      depthRatio: 0.18,
    });
    cr.ejecta = 0.18;
    cr.interiorAlb = 0.04;
    addRays(cr, rng, { n: Math.round(12 + len * 0.6), len, bright: br });
    stampCrater(grid, { hCr, alb: crAlb }, cr, nz3);
  }
  const h = new Float32Array(N);
  for (let i = 0; i < N; i++) h[i] = hReg[i] + hCr[i];
  const shade = bakeShade(grid, h, { azimuth: -95, elevation: 38, strength: 0.4 });
  const slope = slopeMag(grid, h);
  const col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = clamp(tone[i] + crAlb[i] + 0.1 * Math.min(1, slope[i] * 2.2), 0.05, 0.97) * shade[i];
    const l = lrm[i],
      pl = plains[i];
    // grey-tan; LRM slightly blue, smooth plains slightly warm
    col[i * 3] = a * (1.02 - 0.05 * l + 0.02 * pl);
    col[i * 3 + 1] = a * (0.975 - 0.01 * l + 0.005 * pl);
    col[i * 3 + 2] = a * (0.92 + 0.05 * l - 0.02 * pl);
  }
  return { col, h, W, H };
}
