import { useSyncExternalStore } from 'react';

/** Phone layout: below 768 px, or a phone held sideways (touch, under 500 px tall). Same query in app.css. */
export const NARROW_QUERY = '(max-width: 767px), (max-height: 500px) and (pointer: coarse)';

// matchMedia is missing in some environments (e.g. jsdom): treat as wide.
const mql = () => (typeof window.matchMedia === 'function' ? window.matchMedia(NARROW_QUERY) : null);

function subscribe(cb: () => void): () => void {
  const m = mql();
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
}

/** True for the phone layout (NARROW_QUERY). */
export function useIsNarrow(): boolean {
  return useSyncExternalStore(subscribe, () => mql()?.matches ?? false, () => false);
}
