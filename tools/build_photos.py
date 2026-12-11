"""Build the site's web photos from the generated originals.

Usage:
    python3 tools/build_photos.py <folder of originals> [--gemini] [--force] [numbers ...]

Each original is matched to a photo in js/photos.js by its leading number
("18.png", "018-final.jpg") or, failing that, by its slug. Numbered and plain
names both work. For each photo it:
  - removes the Gemini sparkle from the bottom-right corner (--gemini), by
    cloning nearby texture over it with Poisson blending
  - trims a plain border if the generator added one
  - writes AVIF and WebP at 640, 1024, 1440 px and the full width (up to 2400)
    to img/<number>-<slug>-<width>.avif/.webp
  - picks each file's quality by measurement: the lowest quality whose SSIM
    against the resized original is at least 0.975 (so textured photos keep
    their grain and smooth ones stay small)
  - writes a tiny blurred preview and the widths to js/photo-meta.js

Needs: pip install pillow numpy opencv-python-headless (Pillow 11.2+ has AVIF built in)
"""
import base64, io, json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
LIST = re.findall(r"\[(\d+), '([a-z0-9-]+)'", (ROOT / 'js' / 'photos.js').read_text())
BY_NUM = {int(n): slug for n, slug in LIST}
BY_SLUG = {slug: int(n) for n, slug in LIST}
OUT = ROOT / 'img'
META = ROOT / 'js' / 'photo-meta.js'
WIDTHS = [640, 1024, 1440]
MAXW = 2400
TARGET = 0.975
QUALITY = {'avif': list(range(56, 89, 4)), 'webp': list(range(79, 97, 3))}

# ---------- Gemini mark ----------
def remove_gemini(im):
    """The sparkle is centred 91 px in from the bottom-right corner of a 1872 x 1248 image.
    Clone the best-matching nearby patch over it with seamless (Poisson) cloning."""
    import cv2
    a = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)
    H, W = a.shape[:2]
    s = W / 1872
    cx, cy, R = round(W - 91 * s), round(H - 91 * s), round(40 * s)
    x0, y0 = cx - R, cy - R
    # the mark is a pale four-point star; its mask is a fixed shape (fitted to the mark) so dark photos work too
    yy, xx = np.mgrid[-R:R, -R:R].astype(np.float32) / (19.5 * s)
    star = ((np.abs(xx) ** .72 + np.abs(yy) ** .72) <= 1).astype(np.uint8)
    m = cv2.dilate(star, np.ones((9, 9), np.uint8))
    ring = cv2.dilate(m, np.ones((7, 7), np.uint8)) - m
    tgt = a[y0:y0 + 2 * R, x0:x0 + 2 * R].astype(np.float32)
    best = None
    for dx, dy in [(-70, 0), (70, 0), (0, -70), (-60, -60), (-90, 0), (0, -90), (60, -60)]:
        sx, sy = x0 + round(dx * s), y0 + round(dy * s)
        if sx < 0 or sy < 0 or sx + 2 * R > W or sy + 2 * R > H: continue
        src = a[sy:sy + 2 * R, sx:sx + 2 * R].astype(np.float32)
        err = ((src - tgt) ** 2)[ring > 0].mean()
        if best is None or err < best[0]: best = (err, sx, sy)
    _, sx, sy = best
    out = cv2.seamlessClone(a[sy:sy + 2 * R, sx:sx + 2 * R].copy(), a, (m * 255).astype(np.uint8), (cx, cy), cv2.NORMAL_CLONE)
    return Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))

def trim_border(im):
    bg = Image.new('RGB', im.size, im.getpixel((0, 0)))
    box = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 18 else 0).getbbox()
    if box and (box[2] - box[0]) * (box[3] - box[1]) < im.size[0] * im.size[1] * 0.985:
        return im.crop(box)
    return im

# ---------- quality by measurement ----------
def box(x, k=8):
    c = np.cumsum(np.cumsum(np.pad(x, ((1, 0), (1, 0))), 0), 1)
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def ssim(a, b):
    mx, my = box(a), box(b)
    vx, vy, cv = box(a * a) - mx ** 2, box(b * b) - my ** 2, box(a * b) - mx * my
    return float((((2 * mx * my + 6.5025) * (2 * cv + 58.5225)) / ((mx ** 2 + my ** 2 + 6.5025) * (vx + vy + 58.5225))).mean())

lum = lambda im: np.asarray(im.convert('L'), dtype=np.float64)

def encode(im, ext, q):
    buf = io.BytesIO()
    im.save(buf, 'AVIF' if ext == 'avif' else 'WEBP', **({'quality': q, 'speed': 6} if ext == 'avif' else {'quality': q, 'method': 6}))
    return buf.getvalue()

def best_quality(im, ext, start=0):
    ref = lum(im)
    for q in [q for q in QUALITY[ext] if q >= start] or QUALITY[ext][-1:]:
        data = encode(im, ext, q)
        if ssim(ref, lum(Image.open(io.BytesIO(data)))) >= TARGET: return q, data
    return q, data

def preview(im):
    t = im.resize((32, round(32 * im.height / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); t.save(buf, 'WEBP', quality=40, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

def match(f):
    m = re.match(r'0*(\d+)(?=[-_ .]|$)', f.stem)
    if m and int(m.group(1)) in BY_NUM: return int(m.group(1))
    return BY_SLUG.get(re.sub(r'^\d+[-_ ]*', '', f.stem).lower())

def main(args):
    src = Path(args[0]); gemini = '--gemini' in args; force = '--force' in args
    only = {int(a) for a in args[1:] if a.isdigit()}
    meta = json.loads(re.search(r'= (\{.*\});', META.read_text(), re.S).group(1)) if META.exists() else {}
    OUT.mkdir(exist_ok=True)
    for f in sorted(src.iterdir()):
        if f.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp', '.avif'}: continue
        n = match(f)
        if n is None: print(f'skip  {f.name}: no matching number or slug'); continue
        if only and n not in only: continue
        base = f'{n}-{BY_NUM[n]}'
        im = Image.open(f).convert('RGB')
        if gemini: im = remove_gemini(im)
        im = trim_border(im)
        widths = [w for w in WIDTHS if w < im.width] + [min(im.width, MAXW)]
        meta[str(n)] = {'w': widths, 'r': round(im.width / im.height, 4), 'lq': preview(im)}
        if not force and all((OUT / f'{base}-{w}.{e}').exists() for w in widths for e in ('avif', 'webp')):
            continue  # already built: only the meta entry is refreshed
        report, start = [], {'avif': 0, 'webp': 0}
        for w in widths:
            r = im if w == im.width else im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
            for ext in ('avif', 'webp'):
                q, data = best_quality(r, ext, start[ext] - 8)  # larger widths rarely need much less than smaller ones
                start[ext] = q
                (OUT / f'{base}-{w}.{ext}').write_bytes(data)
                report.append(f'{ext}{w} q{q} {len(data) // 1024}K')
        print(base, ' | '.join(report), flush=True)
    META.write_text('// Generated by tools/build_photos.py: widths, aspect ratio and a tiny preview for each photo\n'
                    'export const META = ' + json.dumps(dict(sorted(meta.items(), key=lambda kv: int(kv[0]))), indent=1) + ';\n')
    missing = [n for n in BY_NUM if str(n) not in meta]
    if missing: print('still to make:', ', '.join(map(str, missing)))

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
