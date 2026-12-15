"""
A collection as one high-resolution picture (5.6b, r/bookcoverporn).

Julian, 2026-10-07: "make a version of the bookcoverporn sf masterworks
picture that has all the covers in it, make it a high-res picture and not a
screenshot of the website. artist names should still be in it and then let's
have a header with the collection name and description but to the right we
have our domain branding and also at the bottom of the picture, but with the
link to the collection itself".

The collection is read from a live snapshot (scripts/live-collections.ts),
because the site lays online drafts over data/collections.json; the covers are
Open Library's large images, fetched one at a time and cached in out/cache.

    python3 lab/kalender/poster_collection.py <live.json> sf-masterworks [--plain | --footer-only] [--first] [--cols=N] [--no-credit] [--mosaic]

--mosaic lays the picture on the site's mosaic ground (Julian, 2026-12-15:
"mit mosaik hintergrund"), a Python port of lib/inspiration/mosaicground.ts:
the cells of the loading pictures in public/loading set at random, dimmed to
half, darker at the edges and behind the words, so the type reads on any field.

--volumes=<list.json> labels each tile with its number in the series, read
from a lab/collections/lists file (by ISBN, then edition, then title), for a
collection that shows only some volumes (Reihe Hanser: 102 of numbers 1-216),
where the running count would pass for the volume number.

--no-credit drops the per-tile artist line, for a collection that is one
artist's work (Tom Adams' Christie; Julian, 2026-10-09: "mach den cover credit
pro kachel weg, weil die sammlung nur von adams ist").
"""
import json
import os
import sys
import time
import urllib.request
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
CACHE = os.path.join(HERE, 'out', 'cache')
FONTS = os.path.join(ROOT, 'assets', 'fonts')

BG = (18, 17, 16)
CREAM = (236, 231, 223)
MUTED = (150, 143, 134)
ACCENT = (224, 145, 111)

W = 3600
MARGIN = 140
COLS = 11          # 73 = 6 × 11 + 7: the last row is nearly full
GAP_X = 40
GAP_Y = 64
TEXT_H = 172

# SF Masterworks numbers whose cover on Open Library is a later printing; with
# --first the picture takes the first printing's image and artist from ISFDB
# (lab/collections/lists/sf-masterworks-isfdb-first.tsv, checked by eye
# 2026-10-07; Open Library holds none of the three).
FIRST_PRINTING = {1, 28, 73}  # only for snapshots made before the collection carried the first printings itself


MOSAIC_CELL = (16, 24)   # a cell of a 640 px loading picture, as in mosaicground.ts


def mosaic_ground(width: int, height: int, seed: str, words: list[tuple[int, int, int, int, float]]) -> Image.Image:
    """The mosaic ground of lib/inspiration/mosaicground.ts at poster size.

    words: (x, y, w, h, dark) rectangles where text stands; the field gets as
    dark as `dark` right behind them and eases back over 60 px (scaled).
    """
    import numpy as np
    loading = os.path.join(ROOT, 'public', 'loading')
    cells = []
    for f in sorted(x for x in os.listdir(loading) if x.endswith('-640.jpg')):
        a = np.asarray(Image.open(os.path.join(loading, f)).convert('RGB'))
        cw, ch = MOSAIC_CELL
        for r in range(a.shape[0] // ch):
            for c in range(a.shape[1] // cw):
                cells.append(a[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw])
    if not cells:
        raise SystemExit('no loading pictures in public/loading')
    # 40 cells across, as in the loader and on a 1080 px share picture.
    dw = round(width / 40)
    dh = round(dw * 1.5)
    cols, rows = -(-width // dw), -(-height // dh)
    s = 0
    for ch_ in seed:
        s = (s * 31 + ord(ch_)) % 2147483646
    s += 1
    cw, ch = MOSAIC_CELL
    field = np.zeros((rows * ch, cols * cw, 3), np.uint8)
    for k in range(cols * rows):
        s = (s * 16807) % 2147483647
        r, c = divmod(k, cols)
        field[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw] = cells[int(s / 2147483647 * len(cells))]
    full = Image.fromarray(field).resize((cols * dw, rows * dh), Image.LANCZOS).crop((0, 0, width, height))
    # The shade, worked out at quarter size and scaled up (it is smooth).
    q = 4
    qw, qh = -(-width // q), -(-height // q)
    ys, xs = np.mgrid[0:qh, 0:qw].astype(np.float32)
    xs, ys = xs * q, ys * q
    base = 0.5
    r = np.minimum(1, np.hypot((xs / width - 0.5) * 2, (ys / height - 0.5) * 2) / 1.5)
    a = base + 0.3 * np.maximum(0, (r - 0.3) / 0.7)
    reach = 60 * width / 1080
    for (x, y, w, h, dark) in words:
        dx = np.maximum(np.maximum(x - xs, 0), xs - (x + w))
        dy = np.maximum(np.maximum(y - ys, 0), ys - (y + h))
        d = np.hypot(dx, dy)
        a = np.where(d < reach, np.maximum(a, max(base, dark) - 0.28 * (d / reach)), a)
    alpha = Image.fromarray((np.minimum(1, a) * 255).astype(np.uint8)).resize((width, height), Image.BILINEAR)
    al = np.asarray(alpha).astype(np.uint16)[..., None]
    px = np.asarray(full).astype(np.uint16)
    dark_rgb = np.array(BG, np.uint16)
    out = (px * (255 - al) + dark_rgb * al) // 255
    return Image.fromarray(out.astype(np.uint8))


def font(name: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    if name == 'jost':
        f = ImageFont.truetype(os.path.join(CACHE, 'jost.ttf'), size)
        f.set_variation_by_axes([weight or 400])
        return f
    return ImageFont.truetype(os.path.join(FONTS, f'xanh-proportional-{name}.woff'), size)


def cover(cid: str) -> Image.Image:
    n = cid.split(':')[1]
    path = os.path.join(CACHE, f'ol-{n}-L.jpg')
    if not os.path.exists(path):
        req = urllib.request.Request(f'https://covers.openlibrary.org/b/id/{n}-L.jpg', headers={'User-Agent': 'Buy Its Covers lab (poster_collection.py)'})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
        except Exception as err:
            raise SystemExit(f'cover {cid} did not come: {err}. Nothing written; run again later.')
        open(path, 'wb').write(data)
        time.sleep(1)
    return Image.open(path).convert('RGB')


def fill(im: Image.Image, w: int, h: int) -> Image.Image:
    if im.width / im.height > w / h:
        nw = round(im.height * w / h)
        x = (im.width - nw) // 2
        im = im.crop((x, 0, x + nw, im.height))
    else:
        nh = round(im.width * h / w)
        y = (im.height - nh) // 2
        im = im.crop((0, y, im.width, y + nh))
    return im.resize((w, h), Image.LANCZOS)


def fit_text(d: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, width: int) -> str:
    if d.textlength(text, font=f) <= width:
        return text
    while text and d.textlength(text + '…', font=f) > width:
        text = text[:-1]
    return text.rstrip() + '…'


def wrap(d: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines, line = [], ''
    for word in text.split():
        trial = f'{line} {word}'.strip()
        if d.textlength(trial, font=f) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    return lines + ([line] if line else [])


def brand(d: ImageDraw.ImageDraw, right: int, top: int, size: int) -> int:
    """'Buy Its Covers' in the site's italic, right-aligned; returns the bottom edge."""
    mark = font('italic', size)
    d.text((right - d.textlength('Buy Its Covers', font=mark), top), 'Buy Its Covers', font=mark, fill=CREAM)
    return top + size


def main(live: str, slug: str, plain: bool = False, first: bool = False, footer_only: bool = False) -> None:
    data = json.load(open(live))
    records = data if isinstance(data, list) else data.get('collections', data.get('records'))
    coll = next(c for c in records if c['slug'] == slug)
    works = coll['works']
    os.makedirs(CACHE, exist_ok=True)
    isfdb = {}
    if first:
        import csv
        for r in csv.DictReader(open(os.path.join(ROOT, 'lab', 'collections', 'lists', 'sf-masterworks-isfdb-first.tsv')), delimiter='\t'):
            isfdb[int(r['no'])] = r['cover_artist'].split(' (variant')[0]
    volumes: list[str | None] = []
    vol_arg = next((a.split('=', 1)[1] for a in sys.argv[3:] if a.startswith('--volumes=')), None)
    if vol_arg:
        entries = json.load(open(vol_arg))
        def lookup(key: str, value: str | None) -> str | None:
            nos = {e['no'] for e in entries if value and (e.get(key) == value or (key == 'isbn' and value in e.get('fallbackIsbns', [])))}
            return nos.pop() if len(nos) == 1 else None
        for w in works:
            src = w.get('from', '')
            no = lookup('isbn', w.get('coverIsbn')) or (lookup('edition', src.split(':', 1)[1]) if src.startswith('edition:') else None) or lookup('title', w['title'])
            if no is None:
                print('no volume number for', w['title'], src, flush=True)
            volumes.append(no)
    tiles = []
    for i, w in enumerate(works):
        if first and i + 1 in FIRST_PRINTING:
            tiles.append(Image.open(os.path.join(CACHE, 'isfdb', f'{i + 1:02d}.jpg')).convert('RGB'))
            works[i] = {**w, 'coverArtists': [isfdb[i + 1]]}
            continue
        tiles.append(cover(w['coverId']))
        print(f'{i + 1}/{len(works)}', w['title'], flush=True)

    cols = next((int(a.split('=')[1]) for a in sys.argv[3:] if a.startswith('--cols=')), COLS)
    tw = (W - 2 * MARGIN - (cols - 1) * GAP_X) // cols
    # The tile takes the median shape of this collection's scans, so a series
    # printed taller than the SF Masterworks (Fontana ~1.62) keeps its title band;
    # a scan of another shape is fitted whole, never cut (Julian, 2026-10-09:
    # "einige cover aus der collection sind oben etwas abgeschnitten").
    ratios = sorted(t.height / t.width for t in tiles)
    ratio = ratios[len(ratios) // 2]
    th = round(tw * ratio)
    rows = -(-len(works) // cols)

    probe = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    title_f = font('regular', 150)
    intro_f = font('jost', 44, 400)
    intro = coll['intro'].split(' Behind each cover')[0]
    intro_lines = wrap(probe, intro, intro_f, 2200)
    header_h = MARGIN + 150 + 40 + len(intro_lines) * 62 + 110
    footer_h = 120 if plain else 260
    credit = '--no-credit' not in sys.argv[3:]
    text_h = TEXT_H if credit else TEXT_H - 40
    H = header_h + rows * (th + text_h + GAP_Y) - GAP_Y + footer_h

    if '--mosaic' in sys.argv[3:]:
        # Where words stand: the header, each tile's caption band, the footer.
        words = [(MARGIN, MARGIN - 20, 2600, header_h - MARGIN - 40, 0.82)]
        for i in range(len(works)):
            r, c = divmod(i, cols)
            in_row = min(cols, len(works) - r * cols)
            x0 = (W - (in_row * tw + (in_row - 1) * GAP_X)) // 2
            words.append((x0 + c * (tw + GAP_X), header_h + r * (th + text_h + GAP_Y) + th, tw, text_h, 0.9))
        if not plain:
            words.append((MARGIN, H - footer_h + 20, W - 2 * MARGIN, footer_h - 60, 0.82))
        img = mosaic_ground(W, H, slug, words)
    else:
        img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)

    # Header: name and description on the left, the site on the right.
    d.text((MARGIN, MARGIN - 20), coll['title'], font=title_f, fill=CREAM)
    y = MARGIN + 170
    for line in intro_lines:
        d.text((MARGIN, y), line, font=intro_f, fill=MUTED)
        y += 62
    # --footer-only: the site's name only at the foot, for forums wary of branding (Julian, 2026-10-08).
    if not plain and not footer_only:
        b = brand(d, W - MARGIN, MARGIN + 10, 84)
        dom = font('jost', 40, 400)
        d.text((W - MARGIN - d.textlength('buyitscovers.com', font=dom), b + 28), 'buyitscovers.com', font=dom, fill=MUTED)
    d.line((MARGIN, header_h - 60, W - MARGIN, header_h - 60), fill=(52, 48, 43), width=2)

    # The grid, in the order of the numbers; the last row is centred.
    t_f, a_f, c_f, n_f = font('jost', 30, 500), font('jost', 26, 400), font('jost', 24, 400), font('jost', 24, 400)
    for i, (w, tile) in enumerate(zip(works, tiles)):
        r, c = divmod(i, cols)
        in_row = min(cols, len(works) - r * cols)
        x0 = (W - (in_row * tw + (in_row - 1) * GAP_X)) // 2
        x = x0 + c * (tw + GAP_X)
        y = header_h + r * (th + text_h + GAP_Y)
        r = tile.height / tile.width
        if abs(r - ratio) / ratio < 0.03:
            img.paste(fill(tile, tw, th), (x, y))
        else:
            k = min(tw / tile.width, th / tile.height)
            fitted = tile.resize((round(tile.width * k), round(tile.height * k)), Image.LANCZOS)
            img.paste(fitted, (x + (tw - fitted.width) // 2, y + th - fitted.height))
        ty = y + th + 16
        # A work printed in two designs keeps its series number; the second tile says so.
        repeat = i > 0 and works[i - 1]['id'] == w['id']
        number = sum(1 for k, x in enumerate(works[:i + 1]) if k == 0 or works[k - 1]['id'] != x['id'])
        if volumes:
            number = volumes[i] or ''
        num = f'{number}  ' if number else ''
        d.text((x, ty + 4), num, font=n_f, fill=MUTED)
        nx = x + d.textlength(num, font=n_f)
        # The title gets two lines; the first is indented past the number.
        lines = wrap(d, w['title'], t_f, tw - (nx - x))
        if len(lines) > 1:
            rest = wrap(d, ' '.join(lines[1:]), t_f, tw)
            lines = [lines[0], fit_text(d, ' '.join(rest), t_f, tw)]
        d.text((nx, ty), lines[0], font=t_f, fill=CREAM)
        if len(lines) > 1:
            d.text((x, ty + 36), lines[1], font=t_f, fill=CREAM)
        ay = ty + 36 * len(lines) + 6
        d.text((x, ay), fit_text(d, 'later printing' if repeat else w.get('author', ''), a_f, tw), font=a_f, fill=MUTED)
        artists = w.get('coverArtists') or []
        if artists and credit:
            d.text((x, ay + 36), fit_text(d, 'Cover: ' + ', '.join(artists), c_f, tw), font=c_f, fill=ACCENT)

    # Footer: the site and the address of this collection.
    if not plain:
        fy = H - footer_h + 70
        d.line((MARGIN, fy - 40, W - MARGIN, fy - 40), fill=(52, 48, 43), width=2)
        link = f'buyitscovers.com/collections/{slug}'
        lf = font('jost', 52, 400)
        d.text((MARGIN, fy + 14), link, font=lf, fill=CREAM)
        brand(d, W - MARGIN, fy, 84)

    # --plain: the same picture without the site's name, for forums that refuse it (Julian, 2026-10-07).
    out = os.path.join(HERE, 'out', f'collection-{slug}{"-plain" if plain else ""}{"-footer" if footer_only else ""}{"-first" if first else ""}{"-mosaic" if "--mosaic" in sys.argv[3:] else ""}.jpg')
    img.save(out, quality=92)
    print('written', out, img.size)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], '--plain' in sys.argv[3:], '--first' in sys.argv[3:], '--footer-only' in sys.argv[3:])
