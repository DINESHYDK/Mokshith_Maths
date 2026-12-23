"""Cut Gully's and the bosses' artwork out of its navy background and save small WebP files for the app.

Usage: python scripts/cut_gully.py                    every picture (needs Pillow and numpy)
       python scripts/cut_gully.py world-02 stage-04  only pictures whose name contains one of these

Reads art/gully/stage-XX/<pose>.png, writes src/assets/gully/stage-XX-<pose>.webp.
Reads art/cup.png, writes src/assets/cup.webp.
Reads art/DiaryMilkSilk.png (already cut out), writes src/assets/gift.webp.
Reads art/captain-carry/<pose>.png, writes src/assets/rivals/captain-carry-<pose>.webp.
Reads art/bosses/world-XX.png and world-XX-<pose>.png, writes src/assets/rivals/ files of the same name.
Every pose of a stage shares one crop, so she stays in place when the pose changes.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_SIZE = 480
CROP = 885  # square crop in a 1024 px original
GULLY_TOP = {"stage-01": 57, "stage-02": 118}  # fixed crops; the other stages get one that fits all their poses
MARGIN = 12
BOSS_CROP = {"world-02": (16, -55, 992)}  # bosses with several poses share a crop
BOSS_HOLES = {"world-03": [(435, 200)], "world-07": [(518, 152)]}  # a point inside each handle
GULLY_HOLES = {"stage-08-win": [(672, 484)]}
CUP_HOLES = [(222, 345), (800, 345)]
GIFT_CROP = (900, 40, 1700, 1640)
CORNER_MARK = (967, 967)  # pictures from the Gemini app have a small star in this corner of the background


def background(px):
    """Fit a smooth background, since the navy is not perfectly flat."""
    h, w, _ = px.shape
    y, x = np.mgrid[0:h, 0:w] / h - 0.5
    terms = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], axis=-1)
    edge = np.concatenate([px[:20].reshape(-1, 3), px[-20:].reshape(-1, 3)])
    flat = np.abs(px - np.median(edge, axis=0)).max(axis=2) < 10
    fit, *_ = np.linalg.lstsq(terms[flat], px[flat], rcond=None)
    return terms @ fit


def spread(a, r):
    """Box blur, run twice for a smoother falloff."""
    n = 2 * r + 1
    for axis in (0, 1, 0, 1):
        pad = [(0, 0), (0, 0)]
        pad[axis] = (r + 1, r)
        total = np.cumsum(np.pad(a, pad), axis=axis)
        ends = np.arange(n, total.shape[axis])
        a = (total.take(ends, axis=axis) - total.take(ends - n, axis=axis)) / n
    return a


def cut(path, solid_from=60, dark_below=1024, close_top=0, holes=()):
    """`dark_below` is the row where navy clothes start; from there a tiny difference already counts as solid."""
    px = np.asarray(Image.open(path).convert("RGB").resize((1024, 1024), Image.LANCZOS), dtype=float)
    bg = background(px)
    diff = np.abs(px - bg).max(axis=2)

    # Solid shape: everything the outside cannot reach. Keeps dark pupils opaque.
    mask = Image.fromarray(np.where(diff > np.where(np.arange(1024) < dark_below, solid_from, 8)[:, None], 255, 0).astype("uint8")).filter(ImageFilter.MedianFilter(5))
    if close_top:  # bridge thin dark gaps in the top part, such as the shadow under a cap
        top = mask.crop((0, 0, 1024, close_top)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21))
        mask.paste(top, (0, 0))
    mark = mask.copy()
    if mark.getpixel(CORNER_MARK):
        ImageDraw.floodfill(mark, CORNER_MARK, 128)
        star = np.asarray(mark) == 128
        if star.sum() < 4000:  # only the star, never a part of the character
            star = np.asarray(Image.fromarray((star * 255).astype("uint8")).filter(ImageFilter.MaxFilter(13))) > 0
            px[star] = bg[star]
            mask = Image.fromarray(np.where(star, 0, np.asarray(mask)).astype("uint8"))
    padded = Image.new("L", (1026, 1026), 0)
    padded.paste(mask, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
    for hole in holes:  # background seen through a closed shape, such as a handle
        ImageDraw.floodfill(padded, hole, 128)
    solid = np.asarray(padded.crop((1, 1, 1025, 1025))) != 128
    inner = np.asarray(Image.fromarray((solid * 255).astype("uint8")).filter(ImageFilter.MinFilter(7))) > 0

    # Nearby solid colour, spread outwards, tells how see-through each edge hair is.
    fg, weight = np.zeros_like(px), np.zeros(diff.shape)
    for r in (6, 14, 30):
        w = spread(inner.astype(float), r)
        use = (weight == 0) & (w > 0.02)
        for c in range(3):
            fg[..., c][use] = (spread(px[..., c] * inner, r) / np.maximum(w, 1e-6))[use]
        weight[use] = 1
    vec = fg - bg
    alpha = ((px - bg) * vec).sum(axis=2) / np.maximum((vec**2).sum(axis=2), 1)
    alpha = np.clip((alpha - 0.07) / 0.85, 0, 1) * weight
    alpha[inner] = 1

    colour = np.clip(bg + (px - bg) / np.maximum(alpha, 0.05)[..., None], 0, 255)
    colour[inner] = px[inner]
    return Image.fromarray(np.dstack([colour, alpha * 255]).round().astype("uint8"), "RGBA")


def save(pairs, crop=None, smallest=0, **options):
    """Cut the (source, output) pairs with one shared crop, so a character stays in place when the pose changes.

    `crop` is (left, top, size). Without it, the crop fits every picture, but is never below `smallest`.
    """
    images = [cut(src, **{"holes": GULLY_HOLES.get(out.stem, ()), **options}) for src, out in pairs]
    if not crop:
        boxes = np.array([im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox() for im in images])
        (x0, y0), (x1, y1) = boxes[:, :2].min(axis=0).tolist(), boxes[:, 2:].max(axis=0).tolist()
        size = max(x1 - x0 + 2 * MARGIN, y1 - y0 + 2 * MARGIN, smallest)
        crop = ((x0 + x1 - size) // 2, y1 + MARGIN - size, size)
    left, top, size = crop
    for image, (_, out) in zip(images, pairs):
        image = image.crop((left, top, left + size, top + size)).resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
        image.save(out, quality=84, alpha_quality=90, method=6)
        print(out.name, crop, out.stat().st_size // 1024, "KB")


def save_gift():
    """The real chocolate he wins. Its background is already see-through, so it only needs a crop without the corner star."""
    image = Image.open(ROOT / "art/DiaryMilkSilk.png").crop(GIFT_CROP)
    image = image.crop(image.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
    image = image.resize((round(image.width * 960 / image.height), 960), Image.LANCZOS)
    out = ROOT / "src/assets/gift.webp"
    image.save(out, quality=86, alpha_quality=92, method=6)
    print(out.name, image.size, out.stat().st_size // 1024, "KB")


def jobs():
    fixed_left = (1024 - CROP) // 2
    for folder in sorted((ROOT / "art/gully").glob("stage-*")):
        stage = folder.name
        pairs = [(src, ROOT / "src/assets/gully" / f"{stage}-{src.stem}.webp") for src in sorted(folder.glob("*.png"))]
        options = {"dark_below": 500} if stage == "stage-09" else {}  # her blazer is navy too
        if stage in GULLY_TOP:
            for pair in pairs:
                yield [pair], (fixed_left, GULLY_TOP[stage], CROP), options
        else:
            yield pairs, None, {"smallest": CROP, **options}  # keeps her body about one size as she grows

    # Navy caps and hats are close to the background colour, so a smaller difference already counts as the character.
    for src in sorted((ROOT / "art/captain-carry").glob("*.png")):
        out = ROOT / "src/assets/rivals" / f"captain-carry-{src.stem}.webp"
        yield [(src, out)], (fixed_left, 35, CROP), {"solid_from": 14, "close_top": 420}
    for src in sorted((ROOT / "art/bosses").glob("world-*.png")):
        out = ROOT / "src/assets/rivals" / f"{src.stem}.webp"
        boss = src.stem[:8]
        yield [(src, out)], BOSS_CROP.get(boss), {"solid_from": 8 if boss == "world-04" else 14, "holes": BOSS_HOLES.get(boss, ())}
    yield [(ROOT / "art/cup.png", ROOT / "src/assets/cup.webp")], None, {"holes": CUP_HOLES}


if __name__ == "__main__":
    wanted = sys.argv[1:]
    with ProcessPoolExecutor(max_workers=4) as pool:
        work = [pool.submit(save, pairs, crop, **options) for pairs, crop, options in jobs()
                if not wanted or any(name in out.stem for name in wanted for _, out in pairs)]
        if not wanted or "gift" in wanted:
            work.append(pool.submit(save_gift))
        for job in work:
            job.result()
