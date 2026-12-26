// Regenerates every planet texture in apps/web/public/textures/planets.
//   node bake.mjs                 -> everything
//   node bake.mjs --only jupiter  -> one map (comma-separate for several: --only moon,mars)
import path from 'node:path';
import { toU8, saveImage, downsample, normalise, OUT_DIR } from './lib/io.mjs';
import { mulberry32 } from './lib/core.mjs';

const JOBS = {
  moon: async () => rocky('moon', (await import('./planets/moon.mjs')).bakeMoon),
  mercury: async () => rocky('mercury', (await import('./planets/mercury.mjs')).bakeMercury),
  mars: async () => rocky('mars', (await import('./planets/mars.mjs')).bakeMars),
  venus: async () => colourOnly('venus', (await import('./planets/venus.mjs')).bakeVenus),
  jupiter: async () => colourOnly('jupiter', (await import('./planets/jupiter.mjs')).bakeJupiter),
  saturn: async () => colourOnly('saturn', (await import('./planets/saturn.mjs')).bakeSaturn),
  'saturn-ring': async () => {
    const { rgba, W, H } = await (await import('./planets/saturn-ring.mjs')).bakeSaturnRing();
    return [await write('saturn-ring.webp', toU8(rgba), W, H, 4, { quality: 92 })];
  },
};

async function write(file, u8, W, H, ch, opts) {
  const size = await saveImage(path.join(OUT_DIR, file), u8, W, H, ch, opts);
  return `${file} ${W}x${H} ${(size / 1024).toFixed(0)} KB`;
}

async function rocky(name, fn) {
  const { col, h, W, H } = await fn();
  const out = [await write(`${name}.webp`, toU8(col), W, H, 3, { quality: 88 })];
  const hn = normalise(downsample(h, W, H, 2));
  // dither before quantising so bump mapping shows no terracing
  const r = mulberry32(99);
  for (let i = 0; i < hn.length; i++) hn[i] += (r() - 0.5) / 255;
  out.push(await write(`${name}-height.webp`, toU8(hn), W / 2, H / 2, 1, { quality: 92 }));
  return out;
}

async function colourOnly(name, fn) {
  const { col, W, H } = await fn();
  return [await write(`${name}.webp`, toU8(col), W, H, 3, { quality: 88 })];
}

const argv = process.argv.slice(2);
const oi = argv.indexOf('--only');
const names = oi >= 0 ? argv[oi + 1].split(',') : Object.keys(JOBS);
for (const n of names) {
  if (!JOBS[n]) {
    console.error(`unknown map "${n}"; choose from ${Object.keys(JOBS).join(', ')}`);
    process.exit(1);
  }
  const t = performance.now();
  const lines = await JOBS[n]();
  console.log(
    `${n.padEnd(12)} ${((performance.now() - t) / 1000).toFixed(1)}s  ${lines.join(' | ')}`,
  );
}
