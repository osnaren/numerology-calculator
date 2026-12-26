// Saturn: soft, muted butterscotch bands, faint turbulence, the north polar hexagon and a few storms.
import { makeNoise, clamp, smoothstep, DEG } from '../lib/core.mjs';
import {
  makePalette,
  prepVortices,
  vortexLocal,
  velocityGridShader,
  makeColourShader,
  bakeGasGiant,
} from '../lib/gasgiant.mjs';

const SEED = 6262;

const STOPS = [
  [90, [64, 68, 72]],
  [88, [84, 90, 94]],
  [84, [112, 117, 117]],
  [80.6, [128, 130, 124]],
  [78.6, [100, 96, 86]],
  [77, [150, 138, 116]],
  [74.5, [180, 164, 132]],
  [70, [192, 174, 140]],
  [66, [178, 158, 122]],
  [62, [200, 181, 145]],
  [57.5, [184, 162, 124]],
  [52, [208, 189, 151]],
  [47.5, [176, 152, 114]],
  [46, [200, 180, 142]],
  [41, [214, 196, 158]],
  [36, [196, 172, 130]],
  [32, [220, 201, 161]],
  [26, [206, 183, 140]],
  [21, [222, 203, 161]],
  [17, [204, 180, 136]],
  [12, [230, 213, 174]],
  [5, [238, 225, 190]],
  [0, [233, 218, 180]],
  [-5, [237, 223, 187]],
  [-10, [228, 210, 170]],
  [-15, [210, 188, 145]],
  [-20, [222, 204, 163]],
  [-25, [204, 183, 141]],
  [-30, [216, 198, 157]],
  [-35, [198, 178, 137]],
  [-40, [210, 192, 152]],
  [-46, [192, 173, 135]],
  [-53, [204, 188, 152]],
  [-60, [186, 170, 136]],
  [-67, [192, 178, 147]],
  [-75, [176, 164, 140]],
  [-82, [156, 146, 126]],
  [-87, [124, 114, 98]],
  [-90, [100, 92, 80]],
];

const JETS = [
  [0, 1.0, 20],
  [40, -0.15, 3],
  [47, 0.45, 2.2],
  [55, -0.12, 2],
  [62, 0.35, 2],
  [69, -0.1, 2],
  [74, 0.3, 1.5],
  [78, 0.55, 1.4],
  [-40, -0.15, 3],
  [-47, 0.4, 2.2],
  [-55, -0.12, 2],
  [-62, 0.32, 2],
  [-69, -0.1, 2],
  [-74, 0.3, 1.5],
];

const g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

function makeConfig() {
  const v = [];
  // storm alley in the south, a couple of northern spots
  for (const lo of [-150, -70, 15, 100])
    v.push({
      lat: -36 + ((lo / 10) % 2),
      lon: lo,
      ax: 1.1,
      by: 0.8,
      speed: 0.35,
      sense: 1,
      calm: 0.6,
      block: 1,
      dye: 'white',
    });
  for (const lo of [-30, 140])
    v.push({
      lat: 42,
      lon: lo,
      ax: 1.4,
      by: 1.0,
      speed: 0.35,
      sense: -1,
      calm: 0.6,
      block: 1,
      dye: 'white',
    });
  return {
    seed: SEED,
    U0: 0.55,
    jets: JETS,
    aniso: 2.0,
    eddies: [
      [6, 1.0],
      [13, 0.4],
      [27, 0.18],
      [55, 0.06],
    ].map(([f, a]) => [f, a * 0.0032]),
    turb: (lat) =>
      0.3 +
      0.5 * g(lat, -37, 4) +
      0.4 * g(lat, 40, 5) +
      0.35 * g(lat, 62, 4) +
      0.3 * g(lat, -62, 4) +
      0.6 * smoothstep(80, 88, Math.abs(lat)),
    vortices: prepVortices(v),
  };
}

export async function velocityShader(_p, { width, height }) {
  return velocityGridShader(makeConfig(), width, height);
}

export async function colourShader(params, dims) {
  const cfg = makeConfig();
  const pal = makePalette(STOPS);
  const nz = makeNoise(SEED + 7),
    nz2 = makeNoise(SEED + 8),
    nz3 = makeNoise(SEED + 9);
  const loc = [0, 0, 0];
  const dye = (q, c) => {
    let lat0 = Math.asin(clamp(q[1], -1, 1)) / DEG;
    const lon0 = Math.atan2(q[0], q[2]) / DEG;
    // north polar hexagon: iso-latitude lines become hexagonal around 78°N
    if (lat0 > 66) {
      const d = 90 - lat0;
      const a = ((((lon0 + 18) % 60) + 60) % 60) - 30;
      const dh = (d * Math.cos(a * DEG)) / Math.cos(15 * DEG);
      lat0 = 90 - (d + (dh - d) * smoothstep(66, 72, 90 - Math.min(d, dh) * 0.98));
    }
    const wav = 0.6 * nz.fbm(q[0] * 5, q[1] * 10, q[2] * 5, 4);
    pal(lat0 + wav, c);
    const fine = nz2.fbm(q[0] * 30, q[1] * 90, q[2] * 30, 5);
    const streak = nz3.fbm(q[0] * 20, q[1] * 260, q[2] * 20, 3);
    const b = 1 + 0.04 * fine + 0.05 * streak;
    const warm = nz.fbm(q[0] * 8 + 5, q[1] * 22, q[2] * 8, 4);
    c[0] *= b * (1 + 0.03 * warm);
    c[1] *= b;
    c[2] *= b * (1 - 0.05 * warm);
    // inside the hexagon: mottled, darker toward the polar vortex
    if (lat0 > 79) {
      const m = nz2.fbm(q[0] * 40, q[1] * 40, q[2] * 40, 5);
      const k = 1 + 0.12 * m;
      c[0] *= k;
      c[1] *= k;
      c[2] *= k;
    }
    for (const v of cfg.vortices) {
      vortexLocal(v, q, loc);
      if (loc[0] > 4) continue;
      const r = Math.sqrt(loc[0]);
      const k = (1 - smoothstep(0.6, 1.05, r)) * 0.75;
      c[0] += (0.95 - c[0]) * k;
      c[1] += (0.92 - c[1]) * k;
      c[2] += (0.86 - c[2]) * k;
    }
  };
  return makeColourShader(params, dims, dye);
}

export async function bakeSaturn({ W = 2048, H = 1024, VW = 1024, VH = 512, T = 1, K = 32 } = {}) {
  return bakeGasGiant({ module: new URL(import.meta.url), W, H, VW, VH, T, K });
}
