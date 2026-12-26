/**
 * Look-ahead scheduling in audio time.
 *
 * JavaScript timers are imprecise (and throttled in background tabs), so we
 * poll often and schedule events slightly ahead on the audio clock, which is
 * sample-accurate. Returns a cancel function.
 */

const POLL_MS = 200;
const LOOKAHEAD = 0.5;

export function every(
  ctx: BaseAudioContext,
  /** Seconds until the next event; called after each event (allows randomness). */
  nextInterval: () => number,
  callback: (time: number) => void,
  /** Audio time of the first event. */
  startAt: number = ctx.currentTime + 0.05,
): () => void {
  let next = startAt;
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const tick = (): void => {
    if (cancelled) return;
    const now = ctx.currentTime;
    // If the clock jumped (tab was throttled), skip ahead instead of
    // firing a burst of stale events.
    if (next < now - 0.05) next = now + 0.05;
    while (next < now + LOOKAHEAD) {
      callback(next);
      next += Math.max(0.05, nextInterval());
    }
    timer = setTimeout(tick, POLL_MS);
  };
  tick();

  return () => {
    cancelled = true;
    if (timer !== undefined) clearTimeout(timer);
  };
}
