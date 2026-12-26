import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AMBIENT_SCENES,
  DEFAULT_SCENE,
  DEFAULT_VOLUME,
  SOUND_CUES,
  createEngine,
  getAudioEngine,
} from '../index';
import type { AmbientScene, SoundCue } from '../index';
import { createFakeContext } from './fake-audio';

describe('getAudioEngine on the server', () => {
  it('returns a shared, inert engine', async () => {
    const engine = getAudioEngine();
    expect(getAudioEngine()).toBe(engine);
    expect(engine.enabled).toBe(false);

    await expect(engine.enable()).resolves.toBeUndefined();
    expect(engine.enabled).toBe(false);

    expect(() => {
      for (const cue of SOUND_CUES) engine.play(cue, { pitch: 3, gain: 0.5, pan: -1 });
      engine.setScene('temple');
      engine.setScene(DEFAULT_SCENE);
      engine.disable();
    }).not.toThrow();
  });
});

describe('inert engine state', () => {
  it('starts at the default volume and scene', () => {
    const engine = createEngine(null);
    expect(engine.volume).toBe(DEFAULT_VOLUME);
    expect(engine.scene).toBe(DEFAULT_SCENE);
  });

  it('clamps volume to 0..1 and ignores non-finite values', () => {
    const engine = createEngine(null);
    engine.setVolume(2);
    expect(engine.volume).toBe(1);
    engine.setVolume(-0.5);
    expect(engine.volume).toBe(0);
    engine.setVolume(0.4);
    engine.setVolume(Number.NaN);
    expect(engine.volume).toBe(0.4);
  });

  it('subscribes and unsubscribes', () => {
    const engine = createEngine(null);
    const listener = vi.fn();
    const unsubscribe = engine.subscribe(listener);

    engine.setVolume(0.2);
    expect(listener).toHaveBeenCalledTimes(1);

    engine.setVolume(0.2); // unchanged: no notification
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    engine.setVolume(0.9);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('remembers the scene while disabled and rejects unknown scenes', () => {
    const engine = createEngine(null);
    const listener = vi.fn();
    engine.subscribe(listener);

    engine.setScene('focus');
    expect(engine.scene).toBe('focus');
    expect(listener).toHaveBeenCalledTimes(1);

    engine.setScene('nebula' as AmbientScene);
    expect(engine.scene).toBe('focus');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores unknown cues', () => {
    const engine = createEngine(null);
    expect(() => engine.play('trumpet' as SoundCue)).not.toThrow();
  });
});

describe('engine with a (fake) AudioContext', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates nothing until enable(), then runs a full lifecycle', async () => {
    const fake = createFakeContext();
    const factory = vi.fn(() => fake.ctx);
    const engine = createEngine(factory);

    engine.play('tap');
    engine.setScene('temple');
    expect(factory).not.toHaveBeenCalled();

    const listener = vi.fn();
    engine.subscribe(listener);

    await engine.enable();
    expect(factory).toHaveBeenCalledTimes(1);
    expect(fake.calls.resume).toBe(1);
    expect(engine.enabled).toBe(true);
    expect(listener).toHaveBeenCalled();

    // The temple bed started: sources were scheduled.
    const startedByScene = fake.stats.started;
    expect(startedByScene).toBeGreaterThan(0);

    for (const cue of SOUND_CUES) engine.play(cue, { pitch: 2 });
    expect(fake.stats.started).toBeGreaterThan(startedByScene);

    for (const scene of AMBIENT_SCENES) engine.setScene(scene, 0.5);

    engine.disable();
    expect(engine.enabled).toBe(false);
    await vi.advanceTimersByTimeAsync(3000);
    expect(fake.calls.suspend).toBe(1);

    // Re-enabling reuses the same context.
    await engine.enable();
    expect(factory).toHaveBeenCalledTimes(1);
    expect(engine.enabled).toBe(true);

    engine.dispose();
    expect(engine.enabled).toBe(false);
    expect(fake.calls.close).toBe(1);
    await vi.runOnlyPendingTimersAsync();
  });

  it('throttles rapid repeats of the same cue', async () => {
    const fake = createFakeContext();
    const engine = createEngine(() => fake.ctx, { scene: 'silence' });
    await engine.enable();

    const before = fake.stats.started;
    engine.play('hover');
    const afterFirst = fake.stats.started;
    engine.play('hover'); // same audio time: dropped
    expect(afterFirst).toBeGreaterThan(before);
    expect(fake.stats.started).toBe(afterFirst);
    engine.dispose();
  });

  it('pauses the scene while the page is hidden', async () => {
    const fake = createFakeContext();
    let handler: (() => void) | undefined;
    const doc = {
      visibilityState: 'visible' as DocumentVisibilityState,
      addEventListener: (_: string, h: () => void) => {
        handler = h;
      },
      removeEventListener: () => undefined,
    };
    const engine = createEngine(() => fake.ctx, { document: doc as unknown as Document });
    await engine.enable();
    expect(handler).toBeDefined();

    doc.visibilityState = 'hidden';
    handler?.();
    await vi.advanceTimersByTimeAsync(2000);
    expect(fake.calls.suspend).toBe(1);
    expect(engine.enabled).toBe(true);

    doc.visibilityState = 'visible';
    handler?.();
    await vi.advanceTimersByTimeAsync(10);
    expect(fake.calls.resume).toBe(2);
    engine.dispose();
  });
});
