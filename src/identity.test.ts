import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// What the app looks like outside itself: browser tab, home screen, shared link.
const page = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');
const pngSize = (path: string) => {
  const b = readFileSync(path);
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`;
};

describe('identity outside the app', () => {
  it('links only to files that exist', () => {
    const links = [...page.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')];
    expect(links.map((l) => l.getAttribute('rel'))).toEqual(['icon', 'apple-touch-icon', 'manifest']);
    for (const l of links) expect(existsSync(`public${l.getAttribute('href')}`), l.outerHTML).toBe(true);
  });

  it('can be installed, also under a sub-path (GitHub Pages)', () => {
    const m = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(m).toMatchObject({ display: 'standalone', start_url: './', scope: './' });
    for (const i of m.icons) {
      expect(i.src).not.toMatch(/^\//);
      expect(pngSize(`public/${i.src}`)).toBe(i.sizes);
    }
    expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(m.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    expect(pngSize('public/icons/apple-touch-icon.png')).toBe('180x180');
  });

  it('gives a shared link a title, a description and a picture by its full address', () => {
    const meta = (key: string) => page.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute('content') ?? '';
    for (const key of ['description', 'og:title', 'og:description', 'og:image:alt']) expect(meta(key), key).not.toBe('');
    const image = meta('og:image');
    expect(image.startsWith(meta('og:url'))).toBe(true);
    expect(image).toMatch(/^https:\/\//);
    expect(existsSync(`public/${image.slice(meta('og:url').length)}`)).toBe(true);
  });
});
