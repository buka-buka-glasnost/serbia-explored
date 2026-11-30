import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyTheme, getTheme, isDark, setTheme, subscribeTheme } from './theme';

const realMatchMedia = window.matchMedia;
let deviceDark = false;
let deviceChanged: (() => void)[] = [];

beforeEach(() => {
  localStorage.clear();
  deviceDark = false;
  deviceChanged = [];
  document.head.innerHTML = '<meta name="theme-color" content="" />';
  window.matchMedia = ((query: string) => ({
    get matches() { return query === '(prefers-color-scheme: dark)' && deviceDark; },
    media: query,
    addEventListener: (_: string, cb: () => void) => deviceChanged.push(cb),
    removeEventListener: (_: string, cb: () => void) => { deviceChanged = deviceChanged.filter((x) => x !== cb); },
  })) as unknown as typeof window.matchMedia;
  setTheme('auto');
});
afterEach(() => {
  window.matchMedia = realMatchMedia;
  vi.restoreAllMocks();
});

const shown = () => document.documentElement.dataset.theme;

describe('theme', () => {
  it('follows the device until a choice is made', () => {
    expect(getTheme()).toBe('auto');
    expect(isDark()).toBe(false);
    deviceDark = true;
    applyTheme();
    expect(isDark()).toBe(true);
    expect(shown()).toBe('dark');
  });

  it('keeps a choice over the device setting, and remembers it', () => {
    deviceDark = true;
    setTheme('light');
    expect(shown()).toBe('light');
    expect(localStorage.getItem('serbia-explored:theme')).toBe('light');
    setTheme('auto');
    expect(shown()).toBe('dark');
    expect(localStorage.getItem('serbia-explored:theme')).toBeNull();
  });

  it('colours the browser bar to match', () => {
    setTheme('dark');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#241a12');
    setTheme('light');
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute('content', '#efe4cc');
  });

  it('tells subscribers about a choice and about a device change, until they leave', () => {
    const cb = vi.fn();
    const stop = subscribeTheme(cb);
    setTheme('dark');
    expect(cb).toHaveBeenCalledTimes(1);
    setTheme('auto');
    deviceDark = true;
    deviceChanged.forEach((f) => f());
    expect(shown()).toBe('dark');
    expect(cb).toHaveBeenCalledTimes(3);
    stop();
    setTheme('light');
    expect(cb).toHaveBeenCalledTimes(3);
  });

  it('works for the visit when storage is blocked, and ignores an unknown stored value', () => {
    localStorage.setItem('serbia-explored:theme', 'sepia');
    expect(getTheme()).toBe('auto');
    localStorage.clear();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    setTheme('dark');
    expect(getTheme()).toBe('dark');
    expect(shown()).toBe('dark');
  });
});
