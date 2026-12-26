// Mars: butterscotch dust with the classical dark albedo regions at their real positions, MOLA-like
// relief (dichotomy, Tharsis, Olympus Mons, Hellas, Valles Marineris), degraded craters, polar caps.
import { makeRng, makeNoise, clamp, smoothstep, lerp, DEG, llToVec } from '../lib/core.mjs';
import { makeGrid } from '../lib/sphere.mjs';
import { makeCraters, stampCrater, bakeShade, slopeMag } from '../lib/craters.mjs';

const KM = 1 / 3389.5;

// dark albedo regions: [lat, lon(east +), radius°, weight] (summed, warped, then thresholded)
const DARK = [
  // Syrtis Major (wedge pointing north)
  [22, 66, 5, 0.8],
  [14, 68, 8, 1],
  [5, 71, 9, 1],
  [-4, 74, 8, 0.9],
  [-12, 80, 7, 0.7],
  // Sinus Sabaeus / Meridiani band
  [-1, -3, 6, 0.9],
  [-6, 8, 8, 0.9],
  [-9, 22, 8, 0.95],
  [-10, 36, 8, 0.95],
  [-9, 50, 8, 0.9],
  [-6, 60, 6, 0.8],
  // Tyrrhenum, Cimmerium, Sirenum belt
  [-14, 94, 9, 0.9],
  [-18, 110, 9, 0.95],
  [-22, 126, 10, 0.95],
  [-26, 142, 10, 0.95],
  [-29, 158, 9, 0.9],
  [-32, 174, 9, 0.9],
  [-34, -170, 9, 0.85],
  [-36, -154, 8, 0.85],
  [-38, -140, 6, 0.65],
  // Erythraeum, Aurorae, Margaritifer
  [-18, -16, 8, 0.85],
  [-24, -30, 10, 0.95],
  [-29, -46, 10, 0.9],
  [-21, -60, 7, 0.8],
  [-12, -48, 6, 0.75],
  [-6, -26, 6, 0.75],
  // Solis Lacus (the "eye")
  [-26, -86, 4.5, 0.95],
  // Acidalia, Niliacus
  [46, -28, 11, 0.95],
  [55, -18, 9, 0.9],
  [40, -42, 7, 0.85],
  [50, -4, 9, 0.85],
  [32, -30, 5, 0.75],
  // Utopia (moderately dark)
  [45, 112, 11, 0.7],
  [38, 98, 8, 0.65],
  [55, 135, 7, 0.55],
];

// volcanoes: [lat, lon, radius°, height km]
const VOLCANOES = [
  [18.65, -133.8, 5.2, 21],
  [-8.3, -120.5, 3.4, 15],
  [1.5, -112.8, 3.0, 12],
  [11.8, -104.5, 3.2, 14],
  [25.0, 147.2, 3.2, 12],
  [40.5, -109.6, 9, 5],
  [-20, 115, 2, 4],
  [30, 154, 1.6, 6],
];

// basins: [lat, lon, radius°, depth km, rim km]
const BASINS = [
  [-42.4, 70.5, 20, 7.5, 1.6],
  [-49.7, -43.4, 10, 4.5, 1.5],
  [12.9, 87, 8, 3.5, 1],
  [-30, 105, 7, 2, 0.6],
];

// Valles Marineris centreline (lat, lon)
const VALLES = [
  [-6.5, -98],
  [-7.5, -88],
  [-9.5, -78],
  [-11.5, -68],
  [-10.5, -58],
  [-7.5, -49],
  [-3, -42],
  [0, -37],
];

function segDist(p, a, b, n) {
  // angular distance from p to the great-circle arc a->b (n = normalised a×b)
  const d = p[0] * n[0] + p[1] * n[1] + p[2] * n[2];
  const c1 =
    (a[1] * p[2] - a[2] * p[1]) * n[0] +
    (a[2] * p[0] - a[0] * p[2]) * n[1] +
    (a[0] * p[1] - a[1] * p[0]) * n[2];
  const c2 =
    (p[1] * b[2] - p[2] * b[1]) * n[0] +
    (p[2] * b[0] - p[0] * b[2]) * n[1] +
    (p[0] * b[1] - p[1] * b[0]) * n[2];
  if (c1 >= 0 && c2 >= 0) return Math.asin(Math.min(1, Math.abs(d)));
  const da = Math.acos(clamp(p[0] * a[0] + p[1] * a[1] + p[2] * a[2], -1, 1));
  const db = Math.acos(clamp(p[0] * b[0] + p[1] * b[1] + p[2] * b[2], -1, 1));
  return Math.min(da, db);
}

export async function bakeMars({ W = 2048, H = 1024, seed = 9090 } = {}) {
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
  const dark = new Float32Array(N),
    ice = new Float32Array(N),
    canyon = new Float32Array(N),
    southness = new Float32Array(N);
  const blobs = DARK.map(([la, lo, r, w]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    w,
    cosCut: Math.cos(r * DEG * 3),
  }));
  const volc = VOLCANOES.map(([la, lo, r, hk]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    h: hk * KM,
  }));
  const basins = BASINS.map(([la, lo, r, d, rim]) => ({
    c: llToVec(la * DEG, lo * DEG),
    r: r * DEG,
    d: d * KM,
    rim: rim * KM,
  }));
  const vpts = VALLES.map(([la, lo]) => llToVec(la * DEG, lo * DEG));
  const vsegs = [];
  for (let k = 0; k < vpts.length - 1; k++) {
    const a = vpts[k],
      b = vpts[k + 1];
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const l = Math.hypot(n[0], n[1], n[2]);
    vsegs.push([a, b, [n[0] / l, n[1] / l, n[2] / l]]);
  }
  const tharsis = llToVec(2 * DEG, -108 * DEG),
    noctis = llToVec(-7 * DEG, -102 * DEG);
  const sCap = llToVec(-86.8 * DEG, -45 * DEG);
  const p = [0, 0, 0];

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      grid.vec(x, y, p);
      const lat = grid.lat[y] / DEG,
        lon = grid.lon[x];
      // ---- albedo regions (warped soft union, diffuse edges with streaky texture)
      const wx = nz.fbm(p[0] * 3 + 5, p[1] * 3, p[2] * 3, 4),
        wy = nz.fbm(p[0] * 3, p[1] * 3 + 9, p[2] * 3, 4),
        wz = nz.fbm(p[0] * 3, p[1] * 3, p[2] * 3 + 13, 4);
      const q0 = p[0] + 0.1 * wx,
        q1 = p[1] + 0.1 * wy,
        q2 = p[2] + 0.1 * wz,
        ql = Math.hypot(q0, q1, q2);
      let acc = 0;
      for (const b of blobs) {
        const cd = (q0 * b.c[0] + q1 * b.c[1] + q2 * b.c[2]) / ql;
        if (cd < b.cosCut) continue;
        const d = Math.acos(Math.min(1, cd)) / b.r;
        acc += b.w * Math.exp(-0.693 * d * d);
      }
      const latd = grid.lat[y] / DEG;
      // dark collars around both polar regions and general mottling of the southern uplands
      const collarN =
        Math.exp(-(((latd - 64) / 5.5) ** 2)) *
        (0.55 + 0.45 * nz4.fbm(p[0] * 4, p[1] * 4, p[2] * 4 + 7, 4));
      const collarS =
        Math.exp(-(((latd + 60) / 6) ** 2)) *
        (0.45 + 0.4 * nz4.fbm(p[0] * 4 + 3, p[1] * 4, p[2] * 4, 4));
      const mottle =
        0.22 *
        smoothstep(10, -25, latd) *
        smoothstep(-70, -45, latd) *
        (0.5 + 0.5 * nz3.fbm(p[0] * 5 + 2, p[1] * 5, p[2] * 5, 5));
      let f = Math.min(1.3, acc) + 0.55 * collarN + 0.45 * collarS + mottle;
      f +=
        0.2 * nz2.fbm(p[0] * 7, p[1] * 7, p[2] * 7, 6) +
        0.07 * nz3.fbm(p[0] * 30, p[1] * 30, p[2] * 30, 3);
      dark[i] = smoothstep(0.3, 0.75, f);
      // ---- relief
      // crustal dichotomy: northern lowlands ~5 km below the southern highlands
      const bnd = 8 + 14 * Math.sin(lon - 0.6) + 6 * nz.fbm(p[0] * 2, p[1] * 2, p[2] * 2, 3);
      const south = smoothstep(bnd + 10, bnd - 12, lat);
      southness[i] = south;
      let h =
        (south - 0.6) * 5 * KM +
        1.5 * KM * nz3.fbm(p[0] * 2.5, p[1] * 2.5, p[2] * 2.5, 6) +
        0.5 * KM * nz4.fbm(p[0] * 12, p[1] * 12, p[2] * 12, 5);
      // Tharsis rise
      const td =
        Math.acos(clamp(p[0] * tharsis[0] + p[1] * tharsis[1] + p[2] * tharsis[2], -1, 1)) /
        (32 * DEG);
      h += 6 * KM * Math.exp(-td * td * 1.6);
      for (const v of volc) {
        const d = Math.acos(clamp(p[0] * v.c[0] + p[1] * v.c[1] + p[2] * v.c[2], -1, 1)) / v.r;
        if (d < 1.4) {
          const shield = d < 1 ? Math.pow(1 - d, 1.25) : 0;
          const scarp = v.h > 15 * KM ? 0.12 * (1 - smoothstep(0.92, 1.06, d)) : 0; // Olympus Mons' basal escarpment
          const caldera = -0.18 * Math.exp(-((d / 0.09) ** 2));
          h += v.h * (shield + scarp + (d < 0.2 ? caldera : 0));
        }
      }
      for (const b of basins) {
        const d = Math.acos(clamp(p[0] * b.c[0] + p[1] * b.c[1] + p[2] * b.c[2], -1, 1)) / b.r;
        if (d < 1.8)
          h +=
            -b.d * Math.exp(-Math.pow(d / 0.8, 3)) +
            b.rim *
              Math.exp(-(((d - 1.08) / 0.15) ** 2)) *
              (0.6 + 0.4 * nz2.fbm(p[0] * 12, p[1] * 12, p[2] * 12, 3));
      }
      // Valles Marineris: main trough plus parallel chasmata, ragged walls
      let vd = Infinity,
        vs = 0;
      for (const [a, b, n] of vsegs) {
        const d = segDist(p, a, b, n);
        if (d < vd) {
          vd = d;
          vs = Math.asin(clamp(p[0] * n[0] + p[1] * n[1] + p[2] * n[2], -1, 1));
        }
      }
      // width grows eastward (Coprates -> Eos/Capri chaos); walls are ragged and spurred
      const east = smoothstep(-80 * DEG, -40 * DEG, lon);
      // chasmata alternate between narrow necks and wide basins; scalloped walls
      const wobble =
        (1 + 0.55 * nz2.fbm(p[0] * 9, p[1] * 9, p[2] * 9, 3)) *
        (1 + 0.25 * nz3.fbm(p[0] * 70, p[1] * 70, p[2] * 70, 3));
      const vw = (1.5 + 2.2 * east) * DEG * wobble;
      const main = 1 - smoothstep(0.45 * vw, vw, vd);
      // Ius/Melas/Candor/Ophir: a second, northern trough in the central section that merges with the first
      const mid =
        smoothstep(-92 * DEG, -82 * DEG, lon) * (1 - smoothstep(-66 * DEG, -58 * DEG, lon));
      const off = Math.abs(vs - 2.0 * DEG); // signed: the second trough lies north of the first
      const side = (1 - smoothstep(0.35 * vw, 0.75 * vw, off)) * mid;
      const vall = Math.max(main, side * 0.85);
      // Noctis Labyrinthus maze
      const nd =
        Math.acos(clamp(p[0] * noctis[0] + p[1] * noctis[1] + p[2] * noctis[2], -1, 1)) / (6 * DEG);
      const maze =
        nd < 1.3
          ? smoothstep(0.82, 0.95, nz.ridged(p[0] * 60, p[1] * 60, p[2] * 60, 2)) *
            (1 - smoothstep(0.6, 1.2, nd))
          : 0;
      const cv = Math.max(vall, maze * 0.7);
      canyon[i] = cv;
      h -= 7 * KM * cv;
      hReg[i] = h;
      // ---- polar ice: north residual cap with spiral troughs; small offset south cap
      const pd = 90 - lat;
      const az = Math.atan2(p[0], p[2]);
      const capN = 1 - smoothstep(8.5, 11, pd + 3.2 * nz3.fbm(p[0] * 9, p[1] * 9, p[2] * 9, 5));
      const spiral =
        0.5 +
        0.5 *
          Math.sin(
            5 * az +
              4.5 * Math.log(Math.max(0.5, pd)) +
              1.2 * nz.fbm(p[0] * 14, p[1] * 14, p[2] * 14, 3),
          );
      const trough = smoothstep(0.93, 0.99, spiral) * smoothstep(1.5, 4, pd);
      // Chasma Boreale cuts deep into the cap
      const ct = ((az + 0.6) * Math.max(1, pd)) / 2.2;
      const chasma = Math.exp(-ct * ct) * smoothstep(2, 6, pd);
      let iceN = capN * (1 - 0.45 * trough) * (1 - 0.8 * chasma);
      const sd = Math.acos(clamp(p[0] * sCap[0] + p[1] * sCap[1] + p[2] * sCap[2], -1, 1)) / DEG;
      const capS =
        1 - smoothstep(3.2, 4.6, sd + 1.2 * nz3.fbm(p[0] * 12 + 3, p[1] * 12, p[2] * 12, 4));
      // thin seasonal frost patches beyond the caps
      const frost =
        smoothstep(0.25, 0.6, nz4.fbm(p[0] * 10, p[1] * 10, p[2] * 10, 5)) *
        (smoothstep(78, 84, lat) * (1 - capN) + smoothstep(-77, -83, lat) * (1 - capS)) *
        0.55;
      ice[i] = clamp(Math.max(iceN, capS, frost));
      h += 2.5 * KM * capN + 1.5 * KM * capS;
      hReg[i] = h;
    }
  }

  // ---- craters: dense on the southern highlands, sparse on the northern plains, all fairly degraded
  const transR = 3.5 * KM;
  const at = (r) => {
    for (;;) {
      const c = r.unitVec();
      const lat = Math.asin(c[1]) / DEG;
      const lon = Math.atan2(c[0], c[2]);
      const bnd = 8 + 14 * Math.sin(lon - 0.6);
      const southP = smoothstep(bnd + 10, bnd - 12, lat);
      if (r.next() < 0.18 + 0.82 * southP) return c;
    }
  };
  const craters = makeCraters(rng, {
    count: 26000,
    rMin: 0.16 * DEG,
    rMax: 5 * DEG,
    exponent: 1.9,
    transR,
    depthRatio: 0.15,
    oldR: 1.5 * DEG,
    at,
  });
  for (const cr of craters) {
    cr.depth *= 0.9;
    cr.rim *= 0.8;
    if (cr.fresh > 0.97) cr.ejecta = 0.06;
    stampCrater(grid, { hCr, alb: crAlb }, cr, nz3, { obliterate: 0.95 });
  }

  // ---- compose
  const h = new Float32Array(N);
  for (let i = 0; i < N; i++) h[i] = hReg[i] + hCr[i];
  const shade = bakeShade(grid, h, { azimuth: -100, elevation: 40, strength: 0.4 });
  const slope = slopeMag(grid, h);
  const col = new Float32Array(N * 3);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      grid.vec(x, y, p);
      const v1 = nz.fbm(p[0] * 6 + 30, p[1] * 6, p[2] * 6, 6),
        v2 = nz2.fbm(p[0] * 40, p[1] * 40, p[2] * 40, 3);
      // bright dust: butterscotch to pale ochre; dark regions: basaltic grey-brown
      const v3 = nz3.fbm(p[0] * 2.2 + 11, p[1] * 2.2, p[2] * 2.2, 4);
      const br = [
        0.8 + 0.05 * v1 + 0.06 * v3,
        0.53 + 0.05 * v1 + 0.07 * v3,
        0.34 + 0.03 * v1 + 0.04 * v3,
      ];
      const dk = [0.43 + 0.04 * v1, 0.33 + 0.03 * v1, 0.27 + 0.02 * v1];
      // dark regions are not uniform: lighter dust-covered patches and streaks inside them
      const inner =
        0.75 + 0.25 * smoothstep(-0.4, 0.4, nz4.fbm(p[0] * 5 + 4, p[1] * 5, p[2] * 5, 5));
      const d = Math.min(1, dark[i] * 1.08) * inner * (0.88 + 0.12 * v2);
      let r = lerp(br[0], dk[0], d),
        g = lerp(br[1], dk[1], d),
        b = lerp(br[2], dk[2], d);
      // canyon floors and walls: darker, redder; fresh slopes slightly brighter
      const cn = canyon[i];
      const cw = cn * (0.55 + 0.25 * v2);
      r = lerp(r, 0.47, cw);
      g = lerp(g, 0.35, cw);
      b = lerp(b, 0.29, cw);
      const sl = Math.min(1, slope[i] * 3);
      r += 0.04 * sl;
      g += 0.03 * sl;
      b += 0.02 * sl;
      r += crAlb[i] * 0.8;
      g += crAlb[i] * 0.7;
      b += crAlb[i] * 0.6;
      r *= 1 + 0.03 * v2;
      g *= 1 + 0.03 * v2;
      b *= 1 + 0.03 * v2;
      // polar ice
      const ic = ice[i];
      r = lerp(r, 0.95, ic);
      g = lerp(g, 0.93, ic);
      b = lerp(b, 0.9, ic);
      const s = shade[i];
      col[i * 3] = r * s;
      col[i * 3 + 1] = g * s;
      col[i * 3 + 2] = b * s;
    }
  return { col, h, W, H };
}
