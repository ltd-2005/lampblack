"""Prepare generated photos for the site.

Usage:  python3 tools/prep_photos.py <folder of generated images>

Each input file is matched to a photo in js/photos.js by its leading number
("18.png", "18-anything.webp", "018_final.jpg") or, failing that, by its slug
("fishing-boats-in-a-cornish-harbour.png"). Numbered and plain names both work.
For each match it trims a plain border if the generator added one, scales the
long edge to 2400 px and saves img/<number>-<slug>.jpg at quality 82.
Needs Pillow: pip install pillow
"""
import re, sys
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
LIST = re.findall(r"\[(\d+), '([a-z0-9-]+)'", (ROOT / 'js' / 'photos.js').read_text())
BY_NUM = {int(n): slug for n, slug in LIST}
BY_SLUG = {slug: int(n) for n, slug in LIST}

def trim_border(im):
    # Crop away a flat border (white, black or any single colour) around the picture
    rgb = im.convert('RGB')
    bg = Image.new('RGB', rgb.size, rgb.getpixel((0, 0)))
    diff = ImageChops.difference(rgb, bg).convert('L').point(lambda v: 255 if v > 18 else 0)
    box = diff.getbbox()
    if box and (box[2] - box[0]) * (box[3] - box[1]) < rgb.size[0] * rgb.size[1] * 0.985:
        return rgb.crop(box)
    return rgb

def main(src):
    out = ROOT / 'img'; out.mkdir(exist_ok=True)
    done = set()
    for f in sorted(Path(src).iterdir()):
        if f.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff'}:
            continue
        m = re.match(r'0*(\d+)(?=[-_ .]|$)', f.stem)
        n = int(m.group(1)) if m and int(m.group(1)) in BY_NUM else None
        if n is None:
            slug = re.sub(r'^\d+[-_ ]*', '', f.stem).lower()
            n = BY_SLUG.get(slug)
        if n is None:
            print(f'skip  {f.name}: no matching photo number or slug'); continue
        im = trim_border(Image.open(f))
        im.thumbnail((2400, 2400), Image.LANCZOS)
        dest = out / f'{n}-{BY_NUM[n]}.jpg'
        im.save(dest, 'JPEG', quality=82, optimize=True, progressive=True)
        done.add(n); print(f'saved {dest.relative_to(ROOT)}  ({im.size[0]}x{im.size[1]})')
    missing = [n for n in BY_NUM if n not in done and not (out / f'{n}-{BY_NUM[n]}.jpg').exists()]
    if missing: print('still to make:', ', '.join(map(str, missing)))

if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])
