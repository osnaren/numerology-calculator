// Review tool: renders each baked map onto a lit sphere and writes contact sheets to ./previews.
//   node preview.mjs            -> every planet
//   node preview.mjs moon mars  -> only those
// Contact sheet layout: equirectangular map on top; below it four sphere views:
//   [front: lon 0] [back: lon 180, seam runs through the disc centre] [north pole] [south pole]
// A second file <name>-hero.png is a large single render for judging photorealism.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { OUT_DIR } from './lib/io.mjs';
import { srgbToLin, linToSrgb, clamp, DEG } from './lib/core.mjs';

const PREV_DIR = new URL('./previews/', import.meta.url).pathname;

// Ring radii in Saturn radii; keep in sync with planets/saturn-ring.mjs and the README.
const RING_INNER = 74500 / 60268;
const RING_OUTER = 140600 / 60268;

const CONFIG = {
  moon: { kind: 'rocky', bump: 0.9, hasHeight: true, hero: { lat: 0, lon: 0 } },
  mercury: { kind: 'rocky', bump: 0.9, hasHeight: true, hero: { lat: 10, lon: -40 } },
  mars: {
    kind: 'rocky',
    bump: 0.5,
    hasHeight: true,
    atmo: [0.85, 0.55, 0.4],
    hero: { lat: 10, lon: -70 },
  },
  venus: { kind: 'cloud', hero: { lat: 5, lon: 0 } },
  jupiter: { kind: 'gas', hero: { lat: -5, lon: -30 } },
  saturn: { kind: 'gas', rings: true, hero: { lat: 22, lon: 0 } },
};

const LIGHT = norm([-0.62, 0.48, 0.62]);

function norm(v) {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

async function loadTex(file, linear = true) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: ch } = info;
  const lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) lut[i] = linear ? srgbToLin(i) : i / 255;
  const f = new Float32Array(w * h * ch);
  for (let i = 0; i < f.length; i++) f[i] = ch === 4 && i % 4 === 3 ? data[i] / 255 : lut[data[i]];
  return { f, w, h, ch };
}

function sample(t, u, v, out) {
  // u wraps, v clamps; bilinear
  const x = u * t.w - 0.5,
    y = clamp(v * t.h - 0.5, 0, t.h - 1);
  const x0 = Math.floor(x),
    y0 = Math.floor(y),
    fx = x - x0,
    fy = y - y0;
  const xa = ((x0 % t.w) + t.w) % t.w,
    xb = (xa + 1) % t.w,
    ya = y0,
    yb = Math.min(t.h - 1, y0 + 1);
  for (let c = 0; c < t.ch; c++) {
    const a = t.f[(ya * t.w + xa) * t.ch + c],
      b = t.f[(ya * t.w + xb) * t.ch + c];
    const d = t.f[(yb * t.w + xa) * t.ch + c],
      e = t.f[(yb * t.w + xb) * t.ch + c];
    out[c] = (a + (b - a) * fx) * (1 - fy) + (d + (e - d) * fx) * fy;
  }
  return out;
}

function frame(lat0, lon0) {
  const la = lat0 * DEG,
    lo = lon0 * DEG;
  const C = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
  const E = [Math.cos(lo), 0, -Math.sin(lo)];
  const N = [-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)];
  return { C, E, N };
}

function renderView(cfg, tex, hgt, ring, size, lat0, lon0, zoom = 1) {
  const SS = 2,
    S = size * SS;
  const out = new Float32Array(S * S * 3);
  const { C, E, N } = frame(lat0, lon0);
  const toP = (v) => [
    v[0] * E[0] + v[1] * N[0] + v[2] * C[0],
    v[0] * E[1] + v[1] * N[1] + v[2] * C[1],
    v[0] * E[2] + v[1] * N[2] + v[2] * C[2],
  ];
  const Lp = toP(LIGHT);
  const col = [0, 0, 0, 0],
    hs = [0],
    rc = [0, 0, 0, 0];
  const scale = (cfg.rings ? 2.45 : 1.08) / zoom;
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const sx = (((i + 0.5) / S) * 2 - 1) * scale,
        sy = (1 - ((j + 0.5) / S) * 2) * scale;
      let r = 0,
        g = 0,
        b = 0;
      const rr = sx * sx + sy * sy;
      let tSphere = Infinity;
      if (rr < 1) {
        const sz = Math.sqrt(1 - rr);
        tSphere = 10 - sz;
        const P = toP([sx, sy, sz]);
        const lat = Math.asin(clamp(P[1], -1, 1)),
          lon = Math.atan2(P[0], P[2]);
        const u = (lon + Math.PI) / (2 * Math.PI),
          v = (Math.PI / 2 - lat) / Math.PI;
        sample(tex, u, v, col);
        let n = P;
        if (hgt && cfg.bump) {
          const du = 1 / hgt.w,
            dv = 1 / hgt.h;
          const hE = sample(hgt, u + du, v, hs)[0],
            hW = sample(hgt, u - du, v, hs)[0];
          const hN = sample(hgt, u, v - dv, hs)[0],
            hS = sample(hgt, u, v + dv, hs)[0];
          const dLon = (hE - hW) / ((2 * 2 * Math.PI) / hgt.w),
            dLat = (hN - hS) / ((2 * Math.PI) / hgt.h);
          const cl = Math.max(0.05, Math.cos(lat));
          const e = [Math.cos(lon), 0, -Math.sin(lon)];
          const nn = [
            -Math.sin(lat) * Math.sin(lon),
            Math.cos(lat),
            -Math.sin(lat) * Math.cos(lon),
          ];
          const k = cfg.bump * 0.02;
          n = norm([
            P[0] - k * ((dLon / cl) * e[0] + dLat * nn[0]),
            P[1] - k * ((dLon / cl) * e[1] + dLat * nn[1]),
            P[2] - k * ((dLon / cl) * e[2] + dLat * nn[2]),
          ]);
        }
        const mu0g = P[0] * Lp[0] + P[1] * Lp[1] + P[2] * Lp[2];
        let mu0 = n[0] * Lp[0] + n[1] * Lp[1] + n[2] * Lp[2];
        if (mu0g < 0) mu0 = Math.min(mu0, 0);
        mu0 = Math.max(0, mu0);
        const mu = sz;
        let I;
        if (cfg.kind === 'rocky') {
          const ls = (2 * mu0) / (mu0 + mu + 1e-4);
          I = 0.45 * mu0 + 0.55 * 0.5 * ls; // lunar-Lambert blend
          I *= 1.35;
        } else if (cfg.kind === 'gas') {
          I = Math.pow(mu0, 0.95) * Math.pow(mu, 0.28) * 1.25;
        } else {
          I = Math.pow(mu0, 0.9) * Math.pow(mu, 0.35) * 1.25;
        }
        // ring shadow on the planet
        if (ring && Lp[1] !== 0) {
          const t = -P[1] / Lp[1];
          if (t > 0) {
            const q = [P[0] + t * Lp[0], 0, P[2] + t * Lp[2]],
              rq = Math.hypot(q[0], q[2]);
            if (rq > RING_INNER && rq < RING_OUTER) {
              sample(ring, (rq - RING_INNER) / (RING_OUTER - RING_INNER), 0.5, rc);
              I *= 1 - 0.85 * rc[3];
            }
          }
        }
        r = col[0] * I;
        g = col[1] * I;
        b = col[2] * I;
        if (cfg.atmo) {
          const haze = Math.pow(1 - mu, 3) * Math.max(0, mu0g + 0.2) * 0.25;
          r += cfg.atmo[0] * haze;
          g += cfg.atmo[1] * haze;
          b += cfg.atmo[2] * haze;
        }
      }
      if (ring) {
        // ray: origin O = s.x*E + s.y*N + 10*C, direction -C
        const O = [
          sx * E[0] + sy * N[0] + 10 * C[0],
          sx * E[1] + sy * N[1] + 10 * C[1],
          sx * E[2] + sy * N[2] + 10 * C[2],
        ];
        if (Math.abs(C[1]) > 1e-6) {
          const t = O[1] / C[1];
          const q = [O[0] - t * C[0], 0, O[2] - t * C[2]],
            rq = Math.hypot(q[0], q[2]);
          if (rq > RING_INNER && rq < RING_OUTER && t < tSphere) {
            sample(ring, (rq - RING_INNER) / (RING_OUTER - RING_INNER), 0.5, rc);
            // planet shadow on ring
            let lit = 1;
            const bq = q[0] * Lp[0] + q[2] * Lp[2],
              cq = rq * rq - 1,
              disc = bq * bq - cq;
            if (disc > 0 && -bq + Math.sqrt(disc) > 0 && cq > 0 && bq < 0) lit = 0.04;
            const ringI = 1.15 * lit * (0.55 + (0.45 * Math.abs(Lp[1])) / 0.5);
            const a = rc[3];
            r = r * (1 - a) + rc[0] * ringI * a;
            g = g * (1 - a) + rc[1] * ringI * a;
            b = b * (1 - a) + rc[2] * ringI * a;
          }
        }
      }
      const o = (j * S + i) * 3;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
    }
  }
  const u8 = Buffer.alloc(size * size * 3);
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++)
      for (let c = 0; c < 3; c++) {
        let s = 0;
        for (let b = 0; b < SS; b++)
          for (let a = 0; a < SS; a++) s += out[((j * SS + b) * S + i * SS + a) * 3 + c];
        u8[(j * size + i) * 3 + c] = Math.round(linToSrgb(s / (SS * SS)));
      }
  return u8;
}

async function previewPlanet(name) {
  const cfg = CONFIG[name];
  const tex = await loadTex(path.join(OUT_DIR, `${name}.webp`));
  const hgt = cfg.hasHeight
    ? await loadTex(path.join(OUT_DIR, `${name}-height.webp`), false)
    : null;
  const ring = cfg.rings ? await loadTex(path.join(OUT_DIR, 'saturn-ring.webp')) : null;
  const V = 384,
    W = V * 4,
    MH = W / 2;
  const views = [
    renderView(cfg, tex, hgt, ring, V, cfg.rings ? 18 : 0, 0),
    renderView(cfg, tex, hgt, ring, V, cfg.rings ? 18 : 0, 180),
    renderView(cfg, tex, hgt, ring, V, 72, 30),
    renderView(cfg, tex, hgt, ring, V, -72, -150),
  ];
  const flat = await sharp(path.join(OUT_DIR, `${name}.webp`))
    .resize(W, MH)
    .removeAlpha()
    .png()
    .toBuffer();
  const comps = [{ input: flat, left: 0, top: 0 }];
  views.forEach((v, k) =>
    comps.push({ input: v, raw: { width: V, height: V, channels: 3 }, left: k * V, top: MH }),
  );
  let rows = MH + V;
  if (ring) {
    // ring strip shown tall, over a checkerboard to read the alpha
    const RH = 96,
      strip = Buffer.alloc(W * RH * 3);
    const rc = [0, 0, 0, 0];
    for (let y = 0; y < RH; y++)
      for (let x = 0; x < W; x++) {
        sample(ring, (x + 0.5) / W, 0.5, rc);
        const chk = ((x >> 4) + (y >> 4)) & 1 ? 0.18 : 0.05;
        for (let c = 0; c < 3; c++)
          strip[(y * W + x) * 3 + c] = Math.round(linToSrgb(chk * (1 - rc[3]) + rc[c] * rc[3]));
      }
    comps.push({ input: strip, raw: { width: W, height: RH, channels: 3 }, left: 0, top: rows });
    rows += RH;
  }
  fs.mkdirSync(PREV_DIR, { recursive: true });
  const sheet = path.join(PREV_DIR, `${name}.png`);
  await sharp({ create: { width: W, height: rows, channels: 3, background: '#000' } })
    .composite(comps)
    .png()
    .toFile(sheet);
  const H = 1100;
  const hero = renderView(cfg, tex, hgt, ring, H, cfg.hero.lat, cfg.hero.lon);
  await sharp(hero, { raw: { width: H, height: H, channels: 3 } })
    .png()
    .toFile(path.join(PREV_DIR, `${name}-hero.png`));
  // close-up: a quarter of the disc near the limb at 2.6x zoom, to judge fine detail
  const Z = 900;
  const close = renderView(cfg, tex, hgt, null, Z, cfg.hero.lat + 8, cfg.hero.lon - 10, 2.6);
  await sharp(close, { raw: { width: Z, height: Z, channels: 3 } })
    .png()
    .toFile(path.join(PREV_DIR, `${name}-close.png`));
  console.log('preview', name, '->', sheet);
}

const args = process.argv.slice(2);
const names = args.length ? args : Object.keys(CONFIG);
for (const n of names) {
  if (!CONFIG[n]) {
    console.error('unknown planet', n);
    continue;
  }
  await previewPlanet(n);
}
