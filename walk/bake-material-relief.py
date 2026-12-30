"""Build Walk's relative luminance and relief tiles from local Poly Haven CC0 scans."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
SIDE, GUTTER = 192, 32


def read(name, channel="diff"):
    path = HERE.parent / "tour" / f"{name}_{channel}.webp"
    with Image.open(path) as image:
        return np.array(image.convert("L" if channel == "diff" else "RGB")
                        .resize((SIDE, SIDE), Image.Resampling.LANCZOS), dtype=float)


def centered(values):
    # Neutral gray is zero change. Leave room for high-contrast mortar edges.
    return (values - values.mean()) / max(1, values.std())


def relief(name):
    tone = centered(read(name))
    normal = read(name, "nor_gl")[:, :, :2]
    # Remove residual tilt in the scan. Green carries the most visible detail
    # through WebP chroma subsampling. Red and blue are tangent X and Y.
    x, y = np.moveaxis(normal - normal.mean(axis=(0, 1)), 2, 0)
    return np.stack([x * 2.5, tone * 32, y * 2.5], axis=2)


def blur(values, radius):
    padded = np.pad(values, 48, mode="wrap")
    image = Image.fromarray(padded.astype("uint8"))
    return np.array(image.filter(ImageFilter.GaussianBlur(radius)), dtype=float)[48:-48, 48:-48]


def weathering():
    # The last tile holds three independent scales of wear. The broad wash
    # and vertical streaks remain visible after the fine grain has faded.
    mineral = read("light/rocky_trail_02")
    paint = read("light/wood_peeling_paint_weathered")
    wash = centered(blur(mineral, 4) - blur(mineral, 14))
    streaks = centered(blur(paint.T, (1, 12)))
    return np.stack([wash, centered(paint), streaks], axis=2) * 40


def tile(values):
    # Wrap before generating GPU mipmaps. At mip level five each quadrant
    # still has one texel of its own pattern around the six interior texels.
    return np.pad(values, ((GUTTER, GUTTER), (GUTTER, GUTTER), (0, 0)), mode="wrap")


def check(path):
    # Inspect the compressed result too. A biased channel tints the whole
    # block or steers the light on every face as the camera pulls away.
    with Image.open(path) as image:
        assert image.size == (512, 512)
        data = np.asarray(image, dtype=float)
    for row in (0, 256):
        for col in (0, 256):
            page = data[row:row + 256, col:col + 256]
            core = page[GUTTER:-GUTTER, GUTTER:-GUTTER]
            assert abs(core.mean(axis=(0, 1)) - 128).max() < 3
            assert core.std(axis=(0, 1)).min() > 8
            assert abs(page - tile(core)).mean() < 2


def bake():
    # Three flips the sheet on upload. Brick and aggregate occupy the low row.
    top = np.hstack([tile(relief("light/grey_roof_01")), tile(weathering())])
    bottom = np.hstack([tile(relief("harvard/red_brick")), tile(relief("light/rocky_trail_02"))])
    pixels = np.rint(128 + np.vstack([top, bottom])).clip(0, 255).astype("uint8")
    path = HERE / "material-relief.webp"
    Image.fromarray(pixels).save(path, quality=88, method=6)
    check(path)


if __name__ == "__main__":
    bake()
