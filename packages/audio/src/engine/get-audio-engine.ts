/**
 * The app-wide engine singleton.
 *
 * - On the server (no `window`) a shared inert engine is returned, so code can
 *   call `play()`/`setScene()` unconditionally during SSR.
 * - In browsers without Web Audio the engine is inert too.
 * - Otherwise a real engine is created lazily; its AudioContext is only
 *   created later, inside `enable()`.
 */
import type { AudioEngine } from '../types';
import { createEngine, type AudioContextFactory } from './create-engine';

let browserEngine: AudioEngine | null = null;
let serverEngine: AudioEngine | null = null;

/** Either constructor may be missing at runtime (old Safari only has the prefixed one). */
interface AudioGlobals {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

function resolveFactory(scope: AudioGlobals): AudioContextFactory | null {
  const Ctor = scope.AudioContext ?? scope.webkitAudioContext;
  return Ctor ? () => new Ctor({ latencyHint: 'interactive' }) : null;
}

export function getAudioEngine(): AudioEngine {
  if (typeof window === 'undefined') {
    return (serverEngine ??= createEngine(null));
  }
  if (!browserEngine) {
    browserEngine = createEngine(resolveFactory(window as unknown as AudioGlobals), {
      document: typeof document === 'undefined' ? undefined : document,
      onDispose: () => {
        browserEngine = null;
      },
    });
  }
  return browserEngine;
}
