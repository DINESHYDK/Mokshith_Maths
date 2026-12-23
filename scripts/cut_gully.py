"""Cut Gully's and Captain Carry's artwork out of its navy background and save small WebP files for the app.

Usage: python scripts/cut_gully.py        (needs Pillow and numpy)

Reads art/gully/stage-XX/<pose>.png, writes src/assets/gully/stage-XX-<pose>.webp.
Reads art/captain-carry/<pose>.png, writes src/assets/rivals/captain-carry-<pose>.webp.
Every pose of a stage shares one crop, so she stays in place when the pose changes.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT_SIZE = 480
CROP = 885  # square crop in a 1024 px original
CROP_TOP = {"stage-01": 57}  # stages with shoes sit lower
DEFAULT_TOP = 118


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


def cut(path, solid_from=60, close_top=0):
    px = np.asarray(Image.open(path).convert("RGB").resize((1024, 1024), Image.LANCZOS), dtype=float)
    bg = background(px)
    diff = np.abs(px - bg).max(axis=2)

    # Solid shape: everything the outside cannot reach. Keeps dark pupils opaque.
    mask = Image.fromarray(np.where(diff > solid_from, 255, 0).astype("uint8")).filter(ImageFilter.MedianFilter(5))
    if close_top:  # bridge thin dark gaps in the top part, such as the shadow under a cap
        top = mask.crop((0, 0, 1024, close_top)).filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21))
        mask.paste(top, (0, 0))
    padded = Image.new("L", (1026, 1026), 0)
    padded.paste(mask, (1, 1))
    ImageDraw.floodfill(padded, (0, 0), 128)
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


def save(src, out, top, **options):
    left = (1024 - CROP) // 2
    image = cut(src, **options).crop((left, top, left + CROP, top + CROP)).resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS)
    image.save(out, quality=84, alpha_quality=90, method=6)
    print(out.name, out.stat().st_size // 1024, "KB")


for src in sorted((ROOT / "art/gully").glob("stage-*/*.png")):
    stage = src.parent.name
    save(src, ROOT / "src/assets/gully" / f"{stage}-{src.stem}.webp", CROP_TOP.get(stage, DEFAULT_TOP))

# His navy cap is close to the background colour, so a smaller difference already counts as him.
for src in sorted((ROOT / "art/captain-carry").glob("*.png")):
    save(src, ROOT / "src/assets/rivals" / f"captain-carry-{src.stem}.webp", 35, solid_from=14, close_top=420)
