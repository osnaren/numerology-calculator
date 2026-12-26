// Runs a per-pixel shader across worker threads. The shader module exports a factory
// (params, dims) => (x, y, out, offset) that is rebuilt deterministically in each worker.
import { Worker } from 'node:worker_threads';
import os from 'node:os';

const WORKER_URL = new URL('./worker.mjs', import.meta.url);

export async function renderParallel({
  module,
  factory,
  params = {},
  width,
  height,
  channels,
  chunk = 8,
}) {
  const nWorkers = Math.max(
    1,
    Math.min(os.availableParallelism ? os.availableParallelism() : os.cpus().length, 12),
  );
  const sab = new SharedArrayBuffer(width * height * channels * 4);
  const counter = new SharedArrayBuffer(4);
  const workers = [];
  for (let i = 0; i < nWorkers; i++) {
    workers.push(
      new Promise((resolve, reject) => {
        const w = new Worker(WORKER_URL, {
          workerData: {
            module: String(module),
            factory,
            params,
            width,
            height,
            channels,
            sab,
            counter,
            chunk,
          },
        });
        w.on('message', (m) => (m === 'done' ? resolve() : null));
        w.on('error', reject);
        w.on('exit', (code) => (code !== 0 ? reject(new Error('worker exit ' + code)) : resolve()));
      }),
    );
  }
  await Promise.all(workers);
  return new Float32Array(sab);
}
