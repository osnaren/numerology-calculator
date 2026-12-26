/**
 * @naazhi/audio: live-synthesised sound for Naazhi.
 *
 * Every sound is generated with the Web Audio API: no files, no libraries.
 * Everything is off until the user enables it from a gesture.
 *
 * @example
 *   const audio = getAudioEngine();
 *   button.onclick = () => audio.enable();
 *   audio.play('chime');
 *   audio.setScene('temple');
 */
export type { AmbientScene, AudioEngine, PlayOptions, SoundCue } from './types';
export { getAudioEngine } from './engine/get-audio-engine';
export {
  createEngine,
  type AudioContextFactory,
  type EngineEnvironment,
} from './engine/create-engine';
export { SOUND_CUES } from './cues';
export {
  AMBIENT_SCENES,
  isAmbientScene,
  SOUNDSCAPE_TRACKS,
  type SoundscapeTrackInfo,
} from './scenes';
export { DEFAULT_SCENE, DEFAULT_VOLUME } from './constants';
