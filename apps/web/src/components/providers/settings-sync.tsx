'use client';

import { getAudioEngine } from '@naazhi/audio';
import { setHapticsEnabled, setReducedMotionOverride } from '@naazhi/motion';
import { useEffect } from 'react';
import { useSettings } from '@/lib/settings/store';

/** Pushes saved settings into the motion, haptics and audio engines. Renders nothing. */
export function SettingsSync() {
  const motion = useSettings((s) => s.motion);
  const haptics = useSettings((s) => s.haptics);
  const sound = useSettings((s) => s.sound);
  const volume = useSettings((s) => s.volume);

  useEffect(() => {
    setReducedMotionOverride(motion === 'system' ? null : motion === 'reduced');
  }, [motion]);

  useEffect(() => setHapticsEnabled(haptics), [haptics]);

  useEffect(() => getAudioEngine().setVolume(volume), [volume]);

  // Browsers only allow audio after a gesture, so a saved "sound on" waits for the first tap.
  useEffect(() => {
    const engine = getAudioEngine();
    if (!sound) {
      engine.disable();
      return;
    }
    if (engine.enabled) return;
    const unlock = () => void engine.enable();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [sound]);

  return null;
}
