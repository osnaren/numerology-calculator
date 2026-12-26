import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { clamp } from './core.mjs';

/** float array in 0..1 (sRGB-encoded values) -> Uint8 */
export function toU8(f32) {
  const u8 = new Uint8Array(f32.length);
  for (let i = 0; i < f32.length; i++) u8[i] = Math.round(clamp(f32[i]) * 255);
  return u8;
}

export async function saveImage(
  file,
  u8,
  width,
  height,
  channels,
  { quality = 88, lossless = false } = {},
) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let img = sharp(Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength), {
    raw: { width, height, channels },
  });
  if (file.endsWith('.webp'))
    img = img.webp({ quality, lossless, effort: 6, smartSubsample: true, alphaQuality: 100 });
  else img = img.png({ compressionLevel: 9 });
  await img.toFile(file);
  return fs.statSync(file).size;
}

/** box-downsample a single channel float map by an integer factor */
export function downsample(f32, W, H, factor, channels = 1) {
  const w = W / factor,
    h = H / factor,
    out = new Float32Array(w * h * channels),
    inv = 1 / (factor * factor);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < channels; c++) {
        let s = 0;
        for (let j = 0; j < factor; j++)
          for (let i = 0; i < factor; i++)
            s += f32[((y * factor + j) * W + x * factor + i) * channels + c];
        out[(y * w + x) * channels + c] = s * inv;
      }
  return out;
}

/** normalise a float map to 0..1 using robust percentiles */
export function normalise(f32, lo = 0.0005, hi = 0.9995) {
  const sample = [];
  const step = Math.max(1, Math.floor(f32.length / 200000));
  for (let i = 0; i < f32.length; i += step) sample.push(f32[i]);
  sample.sort((a, b) => a - b);
  const a = sample[Math.floor(lo * (sample.length - 1))],
    b = sample[Math.floor(hi * (sample.length - 1))];
  const out = new Float32Array(f32.length),
    k = 1 / (b - a || 1);
  for (let i = 0; i < f32.length; i++) out[i] = clamp((f32[i] - a) * k);
  return out;
}

export const OUT_DIR = new URL('../../../apps/web/public/textures/planets/', import.meta.url)
  .pathname;
