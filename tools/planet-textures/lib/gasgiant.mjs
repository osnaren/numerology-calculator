// Gas-giant engine. Cloud colour is a "dye" defined at t=0 (latitude bands + fine noise + storm dyes),
// carried by a steady flow: zonal jets + divergence-free curl-noise eddies + elliptical vortices.
// For every output pixel we trace the parcel backwards through the flow and read the dye where it
// came from. Shear between jets stretches eddies into the long filaments and festoons seen on Jupiter.
import { makeNoise, clamp, DEG } from './core.mjs';
import { makeGrid } from './sphere.mjs';

/** latitude palette from [latDeg, [r,g,b]] stops (any order); returns f(latDeg, out[3]) in 0..1 */
export function makePalette(stops) {
  const s = [...stops].sort((a, b) => b[0] - a[0]);
  const RES = 0.02,
    N = Math.round(180 / RES) + 1,
    lut = new Float32Array(N * 3);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const lat = 90 - i * RES;
    while (j < s.length - 2 && lat < s[j + 1][0]) j++;
    const [la, ca] = s[j],
      [lb, cb] = s[j + 1];
    const t = clamp((la - lat) / (la - lb || 1));
    for (let c = 0; c < 3; c++) lut[i * 3 + c] = (ca[c] + (cb[c] - ca[c]) * t) / 255;
  }
  return (latDeg, out) => {
    const f = clamp((90 - latDeg) / RES, 0, N - 1.001),
      i = Math.floor(f),
      t = f - i;
    for (let c = 0; c < 3; c++) out[c] = lut[i * 3 + c] * (1 - t) + lut[(i + 1) * 3 + c] * t;
    return out;
  };
}

function frameAt(c) {
  let ex = c[2],
    ez = -c[0];
  const l = Math.hypot(ex, ez) || 1;
  ex /= l;
  ez /= l;
  const E = [ex, 0, ez];
  const N = [c[1] * ez, c[2] * ex - c[0] * ez, -c[1] * ex];
  return { E, N };
}

/** prepare vortices: {lat, lon, ax, by (deg half-axes), speed, sense (+1 ccw seen from outside)} */
export function prepVortices(list) {
  return list.map((v) => {
    const la = v.lat * DEG,
      lo = v.lon * DEG;
    const c = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
    const { E, N } = frameAt(c);
    const ax = v.ax * DEG,
      by = v.by * DEG;
    const gamma = (v.speed * by) / 0.86; // peak tangential speed (along the long N/S edges) ≈ speed
    return { ...v, c, E, N, axr: ax, byr: by, gamma, cosCut: Math.cos(Math.max(ax, by) * 3.2) };
  });
}

/** local elliptical coordinates of p relative to vortex: returns rho^2 (Infinity if far) and a,b */
export function vortexLocal(v, p, out) {
  const d = p[0] * v.c[0] + p[1] * v.c[1] + p[2] * v.c[2];
  if (d < v.cosCut) {
    out[0] = Infinity;
    return out;
  }
  const a = p[0] * v.E[0] + p[1] * v.E[1] + p[2] * v.E[2];
  const b = p[0] * v.N[0] + p[1] * v.N[1] + p[2] * v.N[2];
  out[0] = (a / v.axr) ** 2 + (b / v.byr) ** 2;
  out[1] = a;
  out[2] = b;
  return out;
}

/**
 * Build the velocity function for a planet config:
 * cfg.jets: [latDeg, speed, widthDeg]; cfg.U0 scale; cfg.turb(latDeg) envelope; cfg.eddies: [[freq, amp], ...];
 * cfg.aniso: latitude compression of eddies; cfg.vortices (prepared).
 */
export function makeVelocity(cfg) {
  const nz = makeNoise(cfg.seed + 101);
  const jets = cfg.jets.map(([la, s, w]) => [la * DEG, s * cfg.U0, w * DEG]);
  const vort = cfg.vortices;
  const loc = [0, 0, 0];
  const psi = (x, y, z) => {
    const r = Math.hypot(x, y, z);
    const latd = Math.asin(clamp(y / r, -1, 1)) / DEG;
    let s = 0;
    for (const [f, a] of cfg.eddies) s += a * nz.n3(x * f, y * f * cfg.aniso, z * f);
    let env = cfg.turb(latd, Math.atan2(x, z) / DEG);
    // calm vortex interiors
    for (const v of vort) {
      vortexLocal(v, [x / r, y / r, z / r], loc);
      if (loc[0] < 9) env *= 1 - v.calm * Math.exp(-loc[0] * 0.7);
    }
    return s * env;
  };
  return function velocity(p, out) {
    const lat = Math.asin(clamp(p[1], -1, 1));
    // zonal jets
    let u = 0;
    for (const [la, s, w] of jets) {
      const t = (lat - la) / w;
      if (t > -4 && t < 4) u += s * Math.exp(-t * t);
    }
    // vortices: elliptical stream function psi = G exp(-rho^2); zonal flow fades inside them
    let vx = 0,
      vy = 0,
      vz = 0,
      zonalMask = 1;
    for (const v of vort) {
      vortexLocal(v, p, loc);
      const r2 = loc[0];
      if (r2 > 12) continue;
      const g = v.gamma * Math.exp(-r2) * v.sense;
      const ve = ((-2 * loc[2]) / (v.byr * v.byr)) * g;
      const vn = ((2 * loc[1]) / (v.axr * v.axr)) * g;
      vx += ve * v.E[0] + vn * v.N[0];
      vy += ve * v.E[1] + vn * v.N[1];
      vz += ve * v.E[2] + vn * v.N[2];
      zonalMask *= 1 - v.block * Math.exp(-r2 * 0.6);
    }
    // east unit vector
    let ex = p[2],
      ez = -p[0];
    const el = Math.hypot(ex, ez) || 1;
    ex /= el;
    ez /= el;
    u *= zonalMask;
    vx += u * ex;
    vz += u * ez;
    // curl-noise eddies: v = p × ∇psi
    const h = 1.5e-3;
    const p0 = psi(p[0], p[1], p[2]);
    const gx = (psi(p[0] + h, p[1], p[2]) - p0) / h;
    const gy = (psi(p[0], p[1] + h, p[2]) - p0) / h;
    const gz = (psi(p[0], p[1], p[2] + h) - p0) / h;
    vx += p[1] * gz - p[2] * gy;
    vy += p[2] * gx - p[0] * gz;
    vz += p[0] * gy - p[1] * gx;
    out[0] = vx;
    out[1] = vy;
    out[2] = vz;
    return out;
  };
}

/** factory body for the velocity-grid pass */
export function velocityGridShader(cfg, width, height) {
  const grid = makeGrid(width, height);
  const vel = makeVelocity(cfg);
  const p = [0, 0, 0],
    v = [0, 0, 0];
  return (x, y, out, off) => {
    grid.vec(x, y, p);
    vel(p, v);
    out[off] = v[0];
    out[off + 1] = v[1];
    out[off + 2] = v[2];
  };
}

/** bilinear sampler for a velocity grid stored in a Float32Array (3 channels, equirect) */
export function makeVelSampler(vel, vw, vh) {
  return function sample(p, out) {
    const lat = Math.asin(p[1] > 1 ? 1 : p[1] < -1 ? -1 : p[1]);
    const lon = Math.atan2(p[0], p[2]);
    const fx = ((lon + Math.PI) / (2 * Math.PI)) * vw - 0.5;
    let fy = ((Math.PI / 2 - lat) / Math.PI) * vh - 0.5;
    if (fy < 0) fy = 0;
    else if (fy > vh - 1) fy = vh - 1;
    const x0 = Math.floor(fx),
      y0 = Math.floor(fy),
      tx = fx - x0,
      ty = fy - y0;
    const xa = (x0 + vw) % vw,
      xb = (xa + 1) % vw,
      ya = y0,
      yb = y0 + 1 < vh ? y0 + 1 : y0;
    const i00 = (ya * vw + xa) * 3,
      i10 = (ya * vw + xb) * 3,
      i01 = (yb * vw + xa) * 3,
      i11 = (yb * vw + xb) * 3;
    const w00 = (1 - tx) * (1 - ty),
      w10 = tx * (1 - ty),
      w01 = (1 - tx) * ty,
      w11 = tx * ty;
    out[0] = vel[i00] * w00 + vel[i10] * w10 + vel[i01] * w01 + vel[i11] * w11;
    out[1] = vel[i00 + 1] * w00 + vel[i10 + 1] * w10 + vel[i01 + 1] * w01 + vel[i11 + 1] * w11;
    out[2] = vel[i00 + 2] * w00 + vel[i10 + 2] * w10 + vel[i01 + 2] * w01 + vel[i11 + 2] * w11;
    return out;
  };
}

/** trace p backwards through the flow for total time T in K RK2 steps (p is modified in place) */
export function backtrace(sample, p, T, K) {
  const dt = T / K,
    v = [0, 0, 0],
    m = [0, 0, 0];
  for (let k = 0; k < K; k++) {
    sample(p, v);
    m[0] = p[0] - 0.5 * dt * v[0];
    m[1] = p[1] - 0.5 * dt * v[1];
    m[2] = p[2] - 0.5 * dt * v[2];
    let l = Math.hypot(m[0], m[1], m[2]);
    m[0] /= l;
    m[1] /= l;
    m[2] /= l;
    sample(m, v);
    p[0] -= dt * v[0];
    p[1] -= dt * v[1];
    p[2] -= dt * v[2];
    l = Math.hypot(p[0], p[1], p[2]);
    p[0] /= l;
    p[1] /= l;
    p[2] /= l;
  }
  return p;
}

export { makeGrid };

/** worker factory: origin of every output pixel's parcel (3 floats per pixel) */
export async function originShader(params, { width, height }) {
  const sample = makeVelSampler(new Float32Array(params.vel), params.vw, params.vh);
  const grid = makeGrid(width, height);
  const p = [0, 0, 0];
  return (x, y, out, off) => {
    grid.vec(x, y, p);
    backtrace(sample, p, params.T, params.K);
    out[off] = p[0];
    out[off + 1] = p[1];
    out[off + 2] = p[2];
  };
}

/**
 * Colour pass with footprint filtering: where the flow has stretched a pixel's footprint over a long
 * stretch of the source dye, the dye is averaged over that footprint instead of point-sampled.
 * dye(q, out[3]) writes the colour of the dye at origin q.
 */
export function makeColourShader(params, { width, height }, dye) {
  const org = new Float32Array(params.origins);
  const pixAng = Math.PI / height;
  const q0 = [0, 0, 0],
    q = [0, 0, 0],
    c = [0, 0, 0];
  const dR = [0, 0, 0],
    dD = [0, 0, 0];
  return (x, y, out, off) => {
    const i0 = (y * width + x) * 3;
    const iR = (y * width + ((x + 1) % width)) * 3;
    const iD = ((y + 1 < height ? y + 1 : y - 1) * width + x) * 3;
    const sD = y + 1 < height ? 1 : -1;
    q0[0] = org[i0];
    q0[1] = org[i0 + 1];
    q0[2] = org[i0 + 2];
    for (let k = 0; k < 3; k++) {
      dR[k] = org[iR + k] - q0[k];
      dD[k] = (org[iD + k] - q0[k]) * sD;
    }
    let lR = Math.hypot(dR[0], dR[1], dR[2]),
      lD = Math.hypot(dD[0], dD[1], dD[2]);
    // a jump larger than this is a separatrix, not a stretch: do not smear across it
    const cap = params.cap ?? 0.25;
    if (lR > cap) {
      const k = cap / lR;
      dR[0] *= k;
      dR[1] *= k;
      dR[2] *= k;
      lR = cap;
    }
    if (lD > cap) {
      const k = cap / lD;
      dD[0] *= k;
      dD[1] *= k;
      dD[2] *= k;
      lD = cap;
    }
    let nR = Math.min(10, Math.max(1, Math.ceil(lR / (pixAng * 0.9))));
    let nD = Math.min(10, Math.max(1, Math.ceil(lD / (pixAng * 0.9))));
    while (nR * nD > 24) {
      if (nR > nD) nR--;
      else nD--;
    }
    let r = 0,
      g = 0,
      b = 0;
    for (let j = 0; j < nD; j++) {
      const tj = (j + 0.5) / nD - 0.5;
      for (let i = 0; i < nR; i++) {
        const ti = (i + 0.5) / nR - 0.5;
        q[0] = q0[0] + ti * dR[0] + tj * dD[0];
        q[1] = q0[1] + ti * dR[1] + tj * dD[1];
        q[2] = q0[2] + ti * dR[2] + tj * dD[2];
        const l = Math.hypot(q[0], q[1], q[2]);
        q[0] /= l;
        q[1] /= l;
        q[2] /= l;
        dye(q, c);
        r += c[0];
        g += c[1];
        b += c[2];
      }
    }
    const n = nR * nD;
    out[off] = r / n;
    out[off + 1] = g / n;
    out[off + 2] = b / n;
  };
}

/** run the three passes: velocity grid -> parcel origins -> filtered colour */
export async function bakeGasGiant({ module, W, H, VW, VH, T, K }) {
  const { renderParallel } = await import('./parallel.mjs');
  const vel = await renderParallel({
    module,
    factory: 'velocityShader',
    width: VW,
    height: VH,
    channels: 3,
  });
  const origins = await renderParallel({
    module: new URL(import.meta.url),
    factory: 'originShader',
    params: { vel: vel.buffer, vw: VW, vh: VH, T, K },
    width: W,
    height: H,
    channels: 3,
    chunk: 4,
  });
  const col = await renderParallel({
    module,
    factory: 'colourShader',
    params: { origins: origins.buffer },
    width: W,
    height: H,
    channels: 3,
    chunk: 4,
  });
  return { col, W, H };
}
