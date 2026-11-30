/** Day or night: the device's own setting, or a choice made in the app and remembered in this browser. */
export type Theme = 'auto' | 'light' | 'dark';

const KEY = 'serbia-explored:theme'; // also read in index.html, before the first paint
const QUERY = '(prefers-color-scheme: dark)';
/** The browser bar on phones: parchment by day, walnut by night (--surface in app.css). */
const BAR = { light: '#efe4cc', dark: '#241a12' } as const;

// matchMedia is missing in some environments (e.g. jsdom): treat as light.
const device = () => (typeof window.matchMedia === 'function' ? window.matchMedia(QUERY) : null);

function stored(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch {
    return 'auto'; // storage blocked (private mode)
  }
}

let choice = stored();
const listeners = new Set<() => void>();

export const getTheme = (): Theme => choice;

export const isDark = (): boolean => (choice === 'auto' ? device()?.matches ?? false : choice === 'dark');

/** Puts the theme on the page: app.css keys its night colours on it. */
export function applyTheme(): void {
  const theme = isDark() ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[theme]);
}

export function setTheme(theme: Theme): void {
  choice = theme;
  try {
    if (theme === 'auto') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    /* not remembered; it still holds for this visit */
  }
  applyTheme();
  listeners.forEach((cb) => cb());
}

/** Calls back after a choice in the app or a change of the device's setting. */
export function subscribeTheme(cb: () => void): () => void {
  const onDevice = () => {
    applyTheme();
    cb();
  };
  const m = device();
  listeners.add(cb);
  m?.addEventListener('change', onDevice);
  return () => {
    listeners.delete(cb);
    m?.removeEventListener('change', onDevice);
  };
}
