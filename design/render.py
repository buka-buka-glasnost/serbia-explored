"""Draws the app's icons and share image into public/ (run by hand: python design/render.py).

Needs Pillow and a Chromium browser (Edge by default; another one can be given as the first argument).
"""
import pathlib, subprocess, sys, tempfile
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
FONTS = ROOT / 'node_modules' / '@fontsource' / 'monomakh' / 'files'
BROWSER = sys.argv[1] if len(sys.argv) > 1 else r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
RED, BLUE, GOLD, PAPER, INK = '#9b2f2a', '#23395b', '#b98a2c', '#efe4cc', '#2a2118'


def stepped(steps, unit, fill):
    """A rhomb with stair-step edges, as woven in a Pirot kilim, centred on 0,0."""
    half = [(steps - i) * unit for i in range(steps)]  # half-width of each row, from the middle out
    right, y = [], -steps * unit
    for w in reversed(half):
        right += [(w, y), (w, y + unit)]
        y += unit
    for w in half:
        right += [(w, y), (w, y + unit)]
        y += unit
    points = right + [(-x, y) for x, y in reversed(right)]
    return '<path d="M%sZ" fill="%s"/>' % (' '.join(f'{x:g},{y:g}' for x, y in points), fill)


def motif(size, simple=False):
    """`size`: from the centre to a tip. The small one drops the inner rings so it reads in a browser tab."""
    if simple:
        rings = [(5, 5, RED), (3, 5, PAPER), (2, 5, BLUE)]
    else:
        rings = [(8, 8, RED), (6, 8, PAPER), (5, 8, BLUE), (3, 8, PAPER), (2, 8, GOLD)]
    return ''.join(stepped(n, size / of, c) for n, of, c in rings)


GRAIN = ('<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="7"/>'
         '<feColorMatrix values="0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .08  0 0 0 .9 -.32"/></filter>'
         '<radialGradient id="v"><stop offset=".55" stop-color="#6b4a1e" stop-opacity="0"/>'
         '<stop offset="1" stop-color="#6b4a1e" stop-opacity=".38"/></radialGradient>')


def icon(tip):
    corners = ''.join(f'<g transform="translate({x} {y})">{stepped(3, 10, BLUE)}{stepped(1, 10, PAPER)}</g>'
                      for x in (76, 436) for y in (76, 436))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs>{GRAIN}</defs>'
            f'<rect width="512" height="512" fill="{PAPER}"/><rect width="512" height="512" filter="url(#g)" opacity=".35"/>'
            f'<rect width="512" height="512" fill="url(#v)"/>{corners}'
            f'<g transform="translate(256 256)">{motif(tip)}</g></svg>')


def band(y):
    return '<g>' + ''.join(
        f'<g transform="translate({x} {y})">{stepped(3, 5, RED)}{stepped(1, 5, PAPER)}</g>'
        + (f'<rect x="{x + 21}" y="{y - 4}" width="18" height="8" fill="{BLUE}"/>' if x < 1110 else '') for x in range(90, 1130, 60)) + '</g>'


def share():
    face = ''.join(
        f"@font-face{{font-family:M;src:url('{(FONTS / f'monomakh-{s}-400-normal.woff2').as_uri()}');unicode-range:{r}}}"
        for s, r in (('cyrillic', 'U+0400-04FF'), ('latin', 'U+0000-00FF'), ('latin-ext', 'U+0100-02FF')))
    return f'''<style>{face}</style><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"
      font-family="M" text-anchor="middle"><defs>{GRAIN}</defs>
      <rect width="1200" height="630" fill="{PAPER}"/><rect width="1200" height="630" filter="url(#g)" opacity=".5"/>
      <rect width="1200" height="630" fill="url(#v)"/>
      <rect x="26" y="26" width="1148" height="578" fill="none" stroke="{INK}" stroke-width="5"/>
      <rect x="38" y="38" width="1124" height="554" fill="none" stroke="{INK}" stroke-width="1.5"/>
      {band(78)}{band(552)}
      <g transform="translate(225 315)">{motif(152)}</g>
      <text x="785" y="292" font-size="88" fill="{RED}">Истражи Србију</text>
      <path d="M500 345H745M825 345H1070" stroke="{INK}" stroke-width="2"/><g transform="translate(785 345)">{stepped(3, 5, BLUE)}</g>
      <text x="785" y="433" font-size="70" fill="{BLUE}">Serbia Explored</text></svg>'''


def shot(body, w, h):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        page, out = pathlib.Path(d, 'p.html'), pathlib.Path(d, 'o.png')
        page.write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0}}svg{{display:block}}</style>{body}', 'utf8')
        subprocess.run([BROWSER, '--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                        '--force-device-scale-factor=1', f'--user-data-dir={d}/profile', f'--window-size={w},{h}',
                        '--virtual-time-budget=3000', f'--screenshot={out}', page.as_uri()], check=True, capture_output=True)
        return Image.open(out).convert('RGB').crop((0, 0, w, h))


icons = PUBLIC / 'icons'
icons.mkdir(parents=True, exist_ok=True)
full = shot(icon(232), 512, 512)
for size in (512, 192):
    full.resize((size, size), Image.LANCZOS).save(icons / f'icon-{size}.png', optimize=True)
full.resize((180, 180), Image.LANCZOS).save(icons / 'apple-touch-icon.png', optimize=True)
# Android cuts this one to a circle or squircle: the rhomb stays inside the safe zone (80 % across)
shot(icon(188), 512, 512).save(icons / 'icon-maskable-512.png', optimize=True)
shot(share(), 1200, 630).save(PUBLIC / 'share.jpg', quality=86, optimize=True)
(PUBLIC / 'favicon.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -16 32 32">{motif(16, simple=True)}</svg>\n', 'utf8')
