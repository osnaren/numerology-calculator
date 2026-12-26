import { workerData, parentPort } from 'node:worker_threads';

const { module, factory, params, width, height, channels, sab, counter, chunk } = workerData;
const mod = await import(module);
const shade = await mod[factory](params, { width, height });
const out = new Float32Array(sab);
const ctr = new Int32Array(counter);
for (;;) {
  const y0 = Atomics.add(ctr, 0, chunk);
  if (y0 >= height) break;
  const y1 = Math.min(height, y0 + chunk);
  for (let y = y0; y < y1; y++) {
    let off = y * width * channels;
    for (let x = 0; x < width; x++, off += channels) shade(x, y, out, off);
  }
}
parentPort.postMessage('done');
