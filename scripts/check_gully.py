"""Compare new Gully pictures with their reference before Claude reviews them.

Usage: python scripts/check_gully.py <reference.png> <folder>        (needs Pillow and numpy)

Prints size, background and body position for each picture, and saves check-sheet.png in
the folder. Raised gloves and bats are ignored where possible, but judge the face by eye.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

NAVY = np.array([0x16, 0x19, 0x26])
SHEET = "check-sheet.png"


def measure(path):
    image = Image.open(path).convert("RGB")
    px = np.asarray(image.resize((1024, 1024), Image.LANCZOS), dtype=float)
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    ball = (g > 90) & (g > b * 1.35) & (g > r * 0.98)  # her lime felt only
    # Ignore thin parts: only rows and columns with plenty of lime belong to the body.
    rows = np.where(ball.sum(axis=1) > 120)[0]
    cols = np.where(ball.sum(axis=0) > 120)[0]
    edge = np.concatenate([px[:24].reshape(-1, 3), px[-24:].reshape(-1, 3), px[:, :24].reshape(-1, 3), px[:, -24:].reshape(-1, 3)])
    body = (cols[0], rows[0], cols[-1], rows[-1]) if len(rows) and len(cols) else None
    return image, body, np.abs(np.median(edge, axis=0) - NAVY).max(), (np.abs(edge - np.median(edge, axis=0)).max(axis=1) > 40).mean()


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    reference, folder = Path(sys.argv[1]), Path(sys.argv[2])
    files = [f for f in sorted(folder.glob("*.png")) if f.name != SHEET]
    if not files:
        sys.exit(f"No pictures in {folder}")
    ref_image, ref_body, *_ = measure(reference)
    shown = [ref_image]
    for f in files:
        image, body, colour, busy = measure(f)
        shown.append(image)
        notes = []
        if image.width != image.height or image.width < 1024:
            notes.append(f"size is {image.width}x{image.height}, needs a square of 1024 or more")
        if colour > 14:
            notes.append("background is not #161926")
        if busy > 0.01:
            notes.append("something touches the edge, or the background is not flat")
        if body is None:
            notes.append("could not find her body")
        elif ref_body:
            move = max(abs((body[i] + body[i + 2]) - (ref_body[i] + ref_body[i + 2])) / 2 for i in (0, 1))
            grow = (body[2] - body[0]) / (ref_body[2] - ref_body[0]) - 1
            if move > 25:
                notes.append(f"body moved {move:.0f} px (aim for under 25)")
            if abs(grow) > 0.05:
                notes.append(f"body is {grow:+.0%} wide (aim for within 5%)")
        print(f"{f.name}: {'OK' if not notes else 'CHECK: ' + '; '.join(notes)}")
    sheet = Image.new("RGB", (len(shown) * 266, 350), tuple(int(c) for c in NAVY))
    for i, image in enumerate(shown):
        sheet.paste(image.resize((256, 256), Image.LANCZOS), (i * 266 + 5, 5))
        sheet.paste(image.resize((64, 64), Image.LANCZOS), (i * 266 + 101, 274))
    sheet.save(folder / SHEET)
    print(f"Saved {folder / SHEET}: reference first, then the pictures in the order above")


main()
