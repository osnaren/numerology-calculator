// Jupiter: zones/belts at their real latitudes, jets, the Great Red Spot, white ovals, brown barges,
// festoons. Colour is advected through the flow (see lib/gasgiant.mjs).
import { makeNoise, clamp, smoothstep, lerp, DEG } from '../lib/core.mjs';
import {
  makePalette,
  prepVortices,
  vortexLocal,
  velocityGridShader,
  makeColourShader,
  bakeGasGiant,
} from '../lib/gasgiant.mjs';

const SEED = 5150;
const GRS_LON = -40;

// [latitude°, sRGB] — planetographic latitudes of the classical zones and belts
const STOPS = [
  [90, [112, 110, 110]],
  [74, [124, 121, 118]],
  [66, [140, 136, 131]],
  [61, [160, 154, 146]],
  [58.5, [146, 140, 132]],
  [55, [178, 171, 160]],
  [51, [156, 146, 134]],
  [48, [200, 192, 178]],
  [44, [204, 196, 182]],
  [42.5, [168, 146, 122]],
  [38.6, [170, 150, 126]],
  [37.2, [220, 213, 199]],
  [31.5, [224, 217, 203]],
  [30, [168, 122, 92]],
  [25.6, [146, 100, 74]],
  [24.2, [236, 229, 214]],
  [20, [233, 225, 208]],
  [18.4, [136, 90, 64]],
  [14.5, [150, 102, 72]],
  [10.5, [146, 98, 70]],
  [8.2, [124, 82, 58]],
  [6.8, [226, 210, 178]],
  [3, [233, 218, 189]],
  [0.5, [220, 202, 168]],
  [-1.5, [222, 204, 170]],
  [-4, [234, 220, 192]],
  [-6.6, [226, 210, 180]],
  [-7.8, [184, 142, 104]],
  [-10.5, [172, 128, 92]],
  [-13, [198, 166, 130]],
  [-15.2, [168, 122, 88]],
  [-18.6, [158, 114, 84]],
  [-20, [236, 228, 211]],
  [-26, [231, 223, 207]],
  [-27.6, [176, 150, 124]],
  [-32, [168, 144, 120]],
  [-33.6, [226, 220, 206]],
  [-39, [222, 214, 200]],
  [-40.6, [176, 160, 140]],
  [-45, [182, 168, 150]],
  [-46.6, [206, 198, 186]],
  [-51, [200, 192, 180]],
  [-52.6, [164, 157, 147]],
  [-58, [160, 154, 146]],
  [-61, [150, 146, 141]],
  [-70, [128, 125, 122]],
  [-90, [112, 110, 110]],
];

// [lat°, relative speed (+ = east), half-width°]
const JETS = [
  [63, 0.25, 1.6],
  [58, -0.2, 1.1],
  [53.5, 0.3, 1.2],
  [48, -0.2, 1.1],
  [43, 0.32, 1.2],
  [39.5, -0.2, 1.1],
  [35.5, 0.45, 1.2],
  [30.5, -0.25, 1.2],
  [23.7, 1.7, 1.3],
  [17.5, -0.45, 1.5],
  [7, 0.8, 2.0],
  [0, 0.55, 4.0],
  [-7, 0.8, 2.0],
  [-17.5, -0.6, 1.6],
  [-26.5, 0.6, 1.3],
  [-32.5, -0.25, 1.2],
  [-39.5, 0.5, 1.4],
  [-44, -0.2, 1.2],
  [-50, 0.35, 1.3],
  [-56, -0.2, 1.2],
  [-62, 0.3, 1.5],
];

function makeVortexList() {
  const v = [];
  // Great Red Spot (anticyclone, counter-clockwise seen from outside)
  v.push({
    name: 'grs',
    lat: -22.4,
    lon: GRS_LON,
    ax: 7.8,
    by: 5.0,
    speed: 0.75,
    sense: 1,
    calm: 0.85,
    block: 1,
    dye: 'grs',
  });
  // Oval BA
  v.push({
    lat: -33.4,
    lon: 52,
    ax: 2.7,
    by: 2.0,
    speed: 0.8,
    sense: 1,
    calm: 0.8,
    block: 1,
    dye: 'ovalRed',
  });
  // string of pearls and other southern white ovals
  const pearls = [-170, -128, -95, -61, 8, 96, 131, 160];
  for (const lo of pearls)
    v.push({
      lat: -40.6 + ((lo * 7) % 3) * 0.25,
      lon: lo,
      ax: 1.3,
      by: 1.0,
      speed: 0.6,
      sense: 1,
      calm: 0.8,
      block: 1,
      dye: 'white',
    });
  for (const lo of [-150, -20, 75, 120])
    v.push({
      lat: -29.2,
      lon: lo,
      ax: 1.6,
      by: 1.05,
      speed: 0.55,
      sense: 1,
      calm: 0.7,
      block: 1,
      dye: 'white',
    });
  for (const lo of [-100, 30, 150])
    v.push({
      lat: -47,
      lon: lo,
      ax: 1.2,
      by: 0.9,
      speed: 0.5,
      sense: 1,
      calm: 0.7,
      block: 1,
      dye: 'white',
    });
  // northern anticyclones (clockwise in the north)
  for (const lo of [-140, -60, 20, 110])
    v.push({
      lat: 41.5,
      lon: lo,
      ax: 1.5,
      by: 1.1,
      speed: 0.55,
      sense: -1,
      calm: 0.7,
      block: 1,
      dye: 'white',
    });
  for (const lo of [-10, 160])
    v.push({
      lat: 31.2,
      lon: lo,
      ax: 1.2,
      by: 0.9,
      speed: 0.5,
      sense: -1,
      calm: 0.7,
      block: 1,
      dye: 'white',
    });
  // brown barges: cyclones on the NEB's northern edge (counter-clockwise in the north)
  for (const lo of [-120, -15, 70, 145])
    v.push({
      lat: 16.4,
      lon: lo,
      ax: 2.6,
      by: 1.15,
      speed: 0.55,
      sense: 1,
      calm: 0.6,
      block: 0.9,
      dye: 'barge',
    });
  return prepVortices(v);
}

const g = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

function wrapDeg(d) {
  return ((d + 540) % 360) - 180;
}

function makeConfig() {
  return {
    seed: SEED,
    U0: 0.8,
    jets: JETS,
    aniso: 1.6,
    eddies: [
      [6, 1.0],
      [13, 0.42],
      [27, 0.2],
      [55, 0.07],
      [110, 0.012],
    ].map(([f, a]) => [f, a * 0.0042]),
    turb: (lat, lon) => {
      let t =
        0.38 +
        0.75 * g(lat, 13, 4.5) +
        0.6 * g(lat, -12.5, 4) +
        0.35 * g(lat, 2, 4) +
        0.35 * g(lat, 27, 2.5) +
        0.3 * g(lat, -30, 3);
      t += 1.1 * smoothstep(50, 64, Math.abs(lat));
      // turbulent wake west of the GRS in the SEB
      const dl = wrapDeg(lon - GRS_LON);
      if (dl < -6 && dl > -130)
        t += 1.0 * g(lat, -14, 4) * smoothstep(-6, -16, dl) * smoothstep(-130, -70, dl);
      return t;
    },
    vortices: makeVortexList(),
  };
}

export async function velocityShader(_params, { width, height }) {
  return velocityGridShader(makeConfig(), width, height);
}

export async function colourShader(params, dims) {
  const cfg = makeConfig();
  const pal = makePalette(STOPS);
  const nz = makeNoise(SEED + 7),
    nz2 = makeNoise(SEED + 8),
    nz3 = makeNoise(SEED + 9),
    nz4 = makeNoise(SEED + 10);
  const vort = cfg.vortices;
  const loc = [0, 0, 0];
  const festoons = [-165, -131, -102, -70, -38, -9, 22, 55, 83, 112, 141, 170];
  const dye = (q, c) => {
    const lat0 = Math.asin(clamp(q[1], -1, 1)) / DEG,
      lon0 = Math.atan2(q[0], q[2]) / DEG;
    const wav = 0.9 * nz.fbm(q[0] * 5, q[1] * 9, q[2] * 5, 4);
    pal(lat0 + wav, c);
    const zoneness = clamp(((c[0] + c[1] + c[2]) / 3) * 1.6 - 0.75); // 0 in dark belts, 1 in bright zones
    // fine cloud texture: puffs plus strongly east-west streaks; the flow draws both into filaments
    const fine = nz2.fbm(q[0] * 34, q[1] * 70, q[2] * 34, 5);
    const streak = nz4.fbm(q[0] * 26, q[1] * 230, q[2] * 26, 3);
    const puff = nz3.fbm(q[0] * 90, q[1] * 140, q[2] * 90, 3);
    const bright = 1 + 0.075 * fine + 0.055 * streak + 0.03 * puff;
    const warm = nz.fbm(q[0] * 11 + 3, q[1] * 20, q[2] * 11, 4);
    c[0] *= bright * (1 + 0.045 * warm);
    c[1] *= bright;
    c[2] *= bright * (1 - 0.06 * warm);
    // bright convective outbreaks inside the belts, darker brown knots
    const cv = nz3.fbm(q[0] * 22 + 9, q[1] * 40, q[2] * 22, 5);
    const beltness =
      (1 - zoneness) * (g(lat0, 13, 4.5) + g(lat0, -12.5, 4.5) + 0.6 * g(lat0, 27.5, 2));
    mix(c, [0.93, 0.89, 0.82], clamp((cv - 0.16) * 2.4) * beltness);
    mix(c, [0.45, 0.28, 0.19], clamp((-cv - 0.22) * 2.0) * beltness * 0.8);
    // zones: faint tan striations
    mix(c, [0.78, 0.68, 0.56], clamp(streak * 1.5 - 0.35) * zoneness * 0.35);
    // festoons: dark blue-grey plumes whose heads sit on the NEB's southern edge (hot spots) and whose
    // tails trail south-west into the EZ; white plumes just south of them
    for (const fl of festoons) {
      const dl = wrapDeg(lon0 - fl) * Math.cos(lat0 * DEG);
      if (dl > -16 && dl < 8) {
        const head = Math.exp(-((dl / 3.0) ** 2) - ((lat0 - 7.6) / 1.3) ** 2);
        const tlat = 6.8 + Math.min(0, dl) * 0.3; // slopes south-west
        const tail =
          dl < 0
            ? Math.exp(-(((lat0 - tlat) / 1.0) ** 2)) *
              Math.exp(dl / 8) *
              smoothstep(1.0, 4.0, lat0)
            : 0;
        mix(c, [0.36, 0.37, 0.42], clamp(head * 1.3 + tail * 0.7));
        const w = Math.exp(-(((dl - 4) / 3.2) ** 2) - ((lat0 - 2.6) / 1.3) ** 2);
        mix(c, [0.96, 0.94, 0.89], clamp(w * 0.85));
      }
    }
    // storm dyes
    for (const v of vort) {
      vortexLocal(v, q, loc);
      const r2 = loc[0];
      if (r2 > 4) continue;
      const r = Math.sqrt(r2);
      if (v.dye === 'grs') {
        const arms = nz2.fbm(q[0] * 30, q[1] * 30, q[2] * 30, 5);
        const core = [0.8, 0.47, 0.3],
          mid = [0.77, 0.42, 0.26],
          rim = [0.7, 0.36, 0.23],
          collar = [0.86, 0.66, 0.52],
          hollow = [0.95, 0.91, 0.85];
        const col =
          r < 0.6
            ? lerp3(core, mid, r / 0.6)
            : r < 0.9
              ? lerp3(mid, rim, (r - 0.6) / 0.3)
              : r < 1.08
                ? lerp3(rim, collar, (r - 0.9) / 0.18)
                : lerp3(collar, hollow, clamp((r - 1.08) / 0.3));
        const k = 1 + 0.13 * arms;
        col[0] *= k;
        col[1] *= k * 1.02;
        col[2] *= k * 1.04;
        mix(c, col, 1 - smoothstep(1.3, 1.85, r));
      } else if (v.dye === 'ovalRed') {
        const sw = nz2.fbm(q[0] * 60, q[1] * 60, q[2] * 60, 4);
        mix(
          c,
          r < 0.55 ? [0.85, 0.7, 0.6] : [0.95, 0.93, 0.88],
          (1 - smoothstep(0.85, 1.05, r)) * (0.9 + 0.1 * sw),
        );
        mix(c, [0.55, 0.47, 0.4], 0.45 * Math.exp(-(((r - 1.12) / 0.1) ** 2)));
      } else if (v.dye === 'white') {
        const sw = nz2.fbm(q[0] * 60, q[1] * 60, q[2] * 60, 4);
        mix(c, [0.96, 0.95, 0.92], (1 - smoothstep(0.7, 1.05, r)) * (0.85 + 0.15 * sw));
        mix(c, [0.6, 0.52, 0.44], 0.3 * Math.exp(-(((r - 1.15) / 0.12) ** 2)));
      } else if (v.dye === 'barge') {
        mix(c, [0.4, 0.24, 0.17], (1 - smoothstep(0.7, 1.05, r)) * 0.9);
      }
    }
    // polar regions: neutral grey-brown haze, mottled with small dark and light cyclone patches
    const pol = smoothstep(56, 72, Math.abs(lat0));
    if (pol > 0) {
      const m = nz.fbm(q[0] * 18, q[1] * 18, q[2] * 18, 6);
      const m2 = nz3.fbm(q[0] * 45, q[1] * 45, q[2] * 45, 4);
      mix(c, [0.5, 0.49, 0.48], pol * 0.45);
      mix(
        c,
        m > 0 ? [0.62, 0.59, 0.55] : [0.38, 0.39, 0.42],
        pol * clamp(Math.abs(m) * 1.8 + 0.25 * m2) * 0.7,
      );
    }
  };
  return makeColourShader(params, dims, dye);
}

function mix(c, t, a) {
  c[0] += (t[0] - c[0]) * a;
  c[1] += (t[1] - c[1]) * a;
  c[2] += (t[2] - c[2]) * a;
}
function lerp3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export async function bakeJupiter({
  W = 4096,
  H = 2048,
  VW = 2048,
  VH = 1024,
  T = 1,
  K = 48,
} = {}) {
  return bakeGasGiant({ module: new URL(import.meta.url), W, H, VW, VH, T, K });
}
