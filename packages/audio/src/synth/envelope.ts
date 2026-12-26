/**
 * AudioParam automation helpers.
 *
 * Exponential ramps cannot reach 0, so envelopes target a tiny floor and
 * `setTargetAtTime` is used for natural, analogue-feeling decays.
 */

/** Effectively silent but > 0, so exponential ramps stay valid. */
export const SILENT = 0.0001;

/**
 * Smoothly glide a param from wherever it is now to `target`.
 * `timeConstant` is the RC constant: ~63% there after one constant, ~99% after five.
 */
export function glide(param: AudioParam, target: number, now: number, timeConstant: number): void {
  // Hold the current value so the new curve starts from where we are, not from
  // the last scheduled event. `cancelAndHoldAtTime` is the precise tool but is
  // missing in some browsers; fall back to cancel + set current value.
  const holder = param as AudioParam & { cancelAndHoldAtTime?: (t: number) => AudioParam };
  if (typeof holder.cancelAndHoldAtTime === 'function') {
    holder.cancelAndHoldAtTime(now);
  } else {
    const current = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(current, now);
  }
  param.setTargetAtTime(target, now, Math.max(0.001, timeConstant));
}

export interface PluckShape {
  /** Seconds to reach the peak. */
  attack: number;
  /** Peak level. */
  peak: number;
  /** Decay time constant in seconds (time to fall to ~37%). */
  decay: number;
}

/** Fast-in, exponential-out envelope: strings, bells, clicks. */
export function pluck(param: AudioParam, t: number, { attack, peak, decay }: PluckShape): void {
  param.cancelScheduledValues(t);
  param.setValueAtTime(SILENT, t);
  param.linearRampToValueAtTime(peak, t + Math.max(0.001, attack));
  param.setTargetAtTime(SILENT, t + attack, Math.max(0.001, decay));
}

export interface SwellShape {
  /** Seconds to rise to the peak. */
  rise: number;
  /** Seconds held at the peak. */
  hold: number;
  /** Seconds to fall back to silence. */
  fall: number;
  peak: number;
}

/** Slow rise-hold-fall envelope: pads, swells, whooshes. Returns the end time. */
export function swell(
  param: AudioParam,
  t: number,
  { rise, hold, fall, peak }: SwellShape,
): number {
  param.cancelScheduledValues(t);
  param.setValueAtTime(SILENT, t);
  param.exponentialRampToValueAtTime(Math.max(SILENT, peak), t + Math.max(0.005, rise));
  param.setValueAtTime(Math.max(SILENT, peak), t + rise + hold);
  const end = t + rise + hold + Math.max(0.01, fall);
  param.exponentialRampToValueAtTime(SILENT, end);
  return end;
}

/** Time for a `setTargetAtTime` decay to become inaudible (~-80 dB). */
export function decayTail(timeConstant: number): number {
  return timeConstant * 9;
}
