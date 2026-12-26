import { describe, expect, it, vi } from 'vitest';
import { createThrottle } from '../engine/throttle';
import type { AudioGraph } from '../graph/create-graph';
import { createImpulseResponse } from '../graph/reverb';
import { createSceneStack } from '../react/scene-stack';
import { createVoice, createVoicePool } from '../synth/voice';
import type { AmbientScene } from '../types';
import { createFakeContext } from './fake-audio';

describe('throttle', () => {
  it('enforces a per-key minimum interval', () => {
    const throttle = createThrottle({ hover: 0.1 });
    expect(throttle.allow('hover', 0)).toBe(true);
    expect(throttle.allow('hover', 0.05)).toBe(false);
    expect(throttle.allow('hover', 0.11)).toBe(true);
    // Keys without an interval are never throttled.
    expect(throttle.allow('chime', 0)).toBe(true);
    expect(throttle.allow('chime', 0)).toBe(true);
  });
});

describe('voices', () => {
  const graphFor = (ctx: AudioContext) =>
    ({ ctx, bus: ctx.createGain(), reverbSend: ctx.createGain() }) as unknown as AudioGraph;

  it('drops voices beyond the pool limit and frees slots when sources end', () => {
    const { ctx } = createFakeContext();
    const graph = graphFor(ctx);
    const pool = createVoicePool(2);

    const a = createVoice(graph, pool);
    const b = createVoice(graph, pool, { send: 0.5 });
    expect(createVoice(graph, pool)).toBeNull();
    expect(pool.active).toBe(2);

    const source = ctx.createOscillator();
    a?.play(source, 0, 1);
    a?.seal();
    expect(pool.active).toBe(2); // still ringing
    source.onended?.(new Event('ended'));
    expect(pool.active).toBe(1);

    b?.seal(); // no sources at all: freed immediately
    expect(pool.active).toBe(0);
  });
});

describe('impulse response', () => {
  it('is stereo, ~4.6 s long and decays', () => {
    const { ctx } = createFakeContext(8000);
    const ir = createImpulseResponse(ctx);
    expect(ir.numberOfChannels).toBe(2);
    expect(ir.duration).toBeGreaterThan(4.5);
    expect(ir.duration).toBeLessThan(5);

    const data = ir.getChannelData(0);
    const energy = (from: number, to: number) => {
      let sum = 0;
      for (let i = from; i < to; i++) sum += (data[i] ?? 0) ** 2;
      return sum;
    };
    const half = Math.floor(data.length / 2);
    expect(energy(0, half)).toBeGreaterThan(energy(half, data.length) * 10);
  });
});

describe('scene stack', () => {
  const target = (initial: AmbientScene) => {
    const t = {
      scene: initial,
      setScene: vi.fn((scene: AmbientScene) => {
        t.scene = scene;
      }),
    };
    return t;
  };
  const flush = () => Promise.resolve();

  it('applies the innermost request and restores on release', async () => {
    const engine = target('cosmos');
    const stack = createSceneStack(engine);

    const releaseTemple = stack.push('temple');
    await flush();
    expect(engine.scene).toBe('temple');

    const releaseFocus = stack.push('focus');
    await flush();
    expect(engine.scene).toBe('focus');

    releaseFocus();
    await flush();
    expect(engine.scene).toBe('temple');

    releaseTemple();
    await flush();
    expect(engine.scene).toBe('cosmos');
  });

  it('collapses StrictMode mount/unmount/mount into one change', async () => {
    const engine = target('cosmos');
    const stack = createSceneStack(engine);
    const release = stack.push('focus');
    release();
    stack.push('focus');
    await flush();
    expect(engine.setScene).toHaveBeenCalledTimes(1);
    expect(engine.scene).toBe('focus');
  });
});
