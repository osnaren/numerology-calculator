/**
 * The slice of `Document` the engine needs to pause ambience in background
 * tabs. Injected so the engine stays testable and SSR-safe.
 */
export type VisibilitySource = Pick<
  Document,
  'visibilityState' | 'addEventListener' | 'removeEventListener'
>;

export function isHidden(source: VisibilitySource | undefined): boolean {
  return source?.visibilityState === 'hidden';
}

/** Subscribe to visibility changes; returns an unsubscribe function. */
export function onVisibilityChange(
  source: VisibilitySource | undefined,
  handler: () => void,
): () => void {
  if (!source) return () => {};
  source.addEventListener('visibilitychange', handler);
  return () => source.removeEventListener('visibilitychange', handler);
}
