/**
 * Tuning. Carnatic music is relative to a chosen tonic (Sa); we sit Sa on C#,
 * a common, warm sruti for male-voice tanpuras.
 */

/** Frequency ratio for a semitone offset. */
export function semitones(n: number): number {
  return 2 ** (n / 12);
}

/** Frequency in Hz for a MIDI note number (A4 = 69 = 440 Hz). */
export function midiToHz(midi: number): number {
  return 440 * semitones(midi - 69);
}

/** C#3, the tonic used throughout. */
export const SA = midiToHz(49); // ≈ 138.59 Hz
/** Perfect fifth above Sa (G#3). Just intonation 3:2 for a pure, beatless drone. */
export const PA = SA * 1.5; // ≈ 207.9 Hz
/** Sa an octave up (C#4). */
export const SA_HIGH = SA * 2;
/** Sa an octave down (C#2), for the low warm drone. */
export const SA_LOW = SA / 2;
