// Saturn's rings as a radial RGBA strip: x runs from the inner edge (left) to the outer edge (right).
// Radii (km): strip spans 74,500 -> 140,600 km, i.e. 1.2361 -> 2.3329 Saturn equatorial radii (60,268 km).
import { makeNoise, clamp, smoothstep, lerp } from '../lib/core.mjs';

export const RING_INNER_KM = 74500;
export const RING_OUTER_KM = 140600;

const box = (r, a, b, soft = 40) =>
  smoothstep(a - soft, a + soft, r) * (1 - smoothstep(b - soft, b + soft, r));
const line = (r, c, w) => Math.exp(-(((r - c) / w) ** 2));

export async function bakeSaturnRing({ W = 2048, H = 64, seed = 7373 } = {}) {
  const nz = makeNoise(seed),
    nz2 = makeNoise(seed + 1);
  const rgba = new Float32Array(W * H * 4);
  const row = new Float32Array(W * 4);
  const SS = 8; // supersample in radius so narrow gaps and ringlets antialias properly
  for (let x = 0; x < W; x++) {
    let R = 0,
      G = 0,
      B = 0,
      A = 0,
      uR = 0,
      uG = 0,
      uB = 0;
    for (let s = 0; s < SS; s++) {
      const r = RING_INNER_KM + ((x + (s + 0.5) / SS) / W) * (RING_OUTER_KM - RING_INNER_KM);
      // multi-scale ringlet structure (1-D noise along radius)
      const n1 = nz.n3(r / 2600, 0.31, 0.77),
        n2 = nz.n3(r / 700, 4.1, 1.3),
        n3 = nz.n3(r / 180, 7.7, 2.9),
        n4 = nz2.n3(r / 55, 1.9, 5.5);
      const fineRinglets = 0.5 * n2 + 0.3 * n3 + 0.2 * n4;
      let tau = 0,
        col = [0, 0, 0];
      if (r < 92000) {
        // C ring: faint, dusty grey-brown, with brighter plateaus and the Colombo/Maxwell gaps
        tau = 0.07 + 0.03 * n1 + 0.02 * fineRinglets;
        tau +=
          0.28 * box(r, 84600, 85900, 60) +
          0.24 * box(r, 88700, 89900, 60) +
          0.2 * box(r, 86100, 86400, 40) +
          0.15 * box(r, 90300, 90700, 40);
        tau += 0.05 * smoothstep(88000, 92000, r);
        tau *= 1 - box(r, 77750, 77950, 15) - box(r, 87340, 87610, 15);
        tau += 0.6 * line(r, 77870, 12) + 0.9 * line(r, 87490, 18);
        tau = Math.max(0, tau);
        col = [0.47, 0.44, 0.405];
      } else if (r < 117580) {
        // B ring: dense and bright, opaque core, lots of irregular structure
        const t = (r - 92000) / (117580 - 92000);
        tau =
          r < 99000
            ? 0.9 + 0.35 * n1
            : r < 104500
              ? 1.8 + 0.5 * n1
              : r < 110000
                ? 3.5 + 1.0 * n1
                : 2.2 + 0.7 * n1;
        tau *= 1 + 0.35 * fineRinglets;
        tau *= smoothstep(91950, 92250, r);
        // inner B is greyer and darker, outer B the brightest part of the system
        const tt = smoothstep(0.1, 0.55, t);
        col = [lerp(0.62, 0.8, tt), lerp(0.58, 0.73, tt), lerp(0.53, 0.63, tt)];
      } else if (r < 122170) {
        // Cassini Division: dark gap with a few faint ringlets and plateaus
        tau =
          0.07 + 0.04 * n2 + 0.06 * box(r, 118300, 119800, 60) + 0.08 * box(r, 120200, 121500, 60);
        tau *= 1 - box(r, 117680, 118185, 20) - box(r, 119840, 120080, 15);
        tau += 0.5 * line(r, 117820, 18) + 0.15 * line(r, 120040, 15) + 0.12 * line(r, 121650, 30);
        tau = Math.max(0, tau);
        col = [0.5, 0.48, 0.46];
      } else if (r < 136775) {
        // A ring: moderately opaque, greyer than B, density waves in the inner part, Encke and Keeler gaps
        const t = (r - 122170) / (136775 - 122170);
        tau = lerp(0.62, 0.48, t) + 0.08 * n1;
        const waves =
          Math.sin(r / 9.5) * Math.exp(-(((r - 124300) / 300) ** 2)) +
          Math.sin(r / 7.2) * Math.exp(-(((r - 127600) / 250) ** 2)) +
          Math.sin(r / 6.1) * Math.exp(-(((r - 130700) / 220) ** 2)) +
          Math.sin(r / 5.3) * Math.exp(-(((r - 134900) / 200) ** 2));
        tau *= 1 + 0.18 * fineRinglets + 0.25 * waves;
        tau *= smoothstep(122150, 122350, r);
        tau *= 1 - box(r, 133423, 133745, 10) - box(r, 136485, 136530, 6);
        tau += 0.25 * line(r, 133590, 15);
        tau *= 1 - smoothstep(136650, 136800, r);
        tau = Math.max(0, tau);
        col = [lerp(0.72, 0.68, t), lerp(0.68, 0.65, t), lerp(0.62, 0.6, t)];
        if (r > 133745) col = [0.74, 0.71, 0.67];
      } else {
        // Roche division and the narrow F ring
        tau = 0.008 + 0.6 * line(r, 140180, 25) + 0.05 * line(r, 140180, 300);
        col = [0.78, 0.76, 0.74];
      }
      // ringlets show as brightness variations even where the ring is opaque
      const bright = 1 + (r > 92000 && r < 117580 ? 0.2 : 0.12) * fineRinglets + 0.07 * n1;
      const a = 1 - Math.exp(-tau / 0.45);
      R += col[0] * bright * a;
      G += col[1] * bright * a;
      B += col[2] * bright * a;
      A += a;
      uR += col[0];
      uG += col[1];
      uB += col[2];
    }
    // store colour un-premultiplied
    // colour stays defined where alpha is ~0 so texture filtering never bleeds black into gaps
    const w = clamp(A * 20);
    const inv = A > 1e-6 ? 1 / A : 0;
    row[x * 4] = clamp(lerp(uR / SS, R * inv, w));
    row[x * 4 + 1] = clamp(lerp(uG / SS, G * inv, w));
    row[x * 4 + 2] = clamp(lerp(uB / SS, B * inv, w));
    row[x * 4 + 3] = clamp(A / SS);
  }
  for (let y = 0; y < H; y++) rgba.set(row, y * W * 4);
  return { rgba, W, H };
}
