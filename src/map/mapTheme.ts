import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-color-scheme: dark)';

// matchMedia is missing in some environments (e.g. jsdom): treat as light.
const mql = () => (typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null);

function subscribe(cb: () => void): () => void {
  const m = mql();
  m?.addEventListener('change', cb);
  return () => m?.removeEventListener('change', cb);
}

/** True while the device asks for dark colours; the map is drawn in code, so it cannot use the CSS tokens. */
export function useDark(): boolean {
  return useSyncExternalStore(subscribe, () => mql()?.matches ?? false, () => false);
}

/** What is drawn on the map, by day (ink on parchment) and by night (the same inks by lamplight). */
export const MAP_COLORS = {
  light: {
    tier: { 1: '#9b2f2a', 2: '#9c6e16', 3: '#3f5f8f', 4: '#7d7262' },
    edge: '#f6efdf', visited: '#3d6a38', trip: '#2a2118', selected: '#23395b',
    mask: '#2a2118', maskOpacity: 0.3, borderRed: '#9b2f2a', borderBlue: '#23395b', kosovo: '#8a6fa5', area: '#23395b',
  },
  dark: {
    tier: { 1: '#cf5f50', 2: '#d0a04a', 3: '#8aa6d6', 4: '#a89b86' },
    edge: '#1a120b', visited: '#9ac78d', trip: '#f0e2c0', selected: '#f0e2c0',
    mask: '#000000', maskOpacity: 0.45, borderRed: '#cf5f50', borderBlue: '#1a120b', kosovo: '#b49bd0', area: '#a9bdd9',
  },
} as const;

export const mapColors = (dark: boolean) => MAP_COLORS[dark ? 'dark' : 'light'];
