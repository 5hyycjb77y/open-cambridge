"""Rebuild the aligned map images in topo/scans from the USGS sheets.

Reads only the Cambridge part of each sheet over the network. Needs the packages in scans-requirements.txt.
"""
import argparse
import csv
import io
import json
import os
from pathlib import Path

os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
os.environ.setdefault("CPL_VSIL_CURL_ALLOWED_EXTENSIONS", ".tif")
os.environ.setdefault("GDAL_HTTP_MAX_RETRY", "3")
os.environ.setdefault("GDAL_HTTP_TIMEOUT", "60")

import cv2  # noqa: E402
import numpy as np  # noqa: E402
import pyproj  # noqa: E402
import rasterio  # noqa: E402
from PIL import Image  # noqa: E402
from rasterio.windows import Window, from_bounds  # noqa: E402
from shapely.geometry import Polygon  # noqa: E402

HERE = Path(__file__).resolve().parent
FOOT = 1200 / 3937
CLIP = 250      # metres kept around the city
QUALITY = 48    # WebP
# Four sheets meet at 71°07'30" W, 42°22'30" N (NAD 27), here in EPSG:26986.
CORNER = 230926.2, 902800.5
# Which side of the corner each sheet covers: east or west, north or south
SIDES = {"Boston North": (1, 1), "Boston South": (1, -1), "Lexington": (-1, 1), "Newton": (-1, -1)}


def grid():
    return json.loads((HERE / "dates.json").read_text(encoding="utf-8"))["scan_grid"]


def city():
    rings = json.loads((HERE.parent / "grid/index.json").read_text(encoding="utf-8"))["outline"]
    flat = max(rings, key=len)
    return Polygon([((761000 + x / 10) * FOOT, (2963000 + y / 10) * FOOT) for x, y in zip(flat[::2], flat[1::2])])


def check_datum():
    """Old sheets use NAD 27. Without the NADCON grid PROJ still answers, but some 14 m off."""
    pyproj.network.set_network_enabled(True)
    x, y = pyproj.Transformer.from_crs(4267, 26986, always_xy=True).transform(-71.125, 42.375)
    if np.hypot(x - CORNER[0], y - CORNER[1]) > 1:
        raise SystemExit("PROJ could not load its NAD 27 grid. Check the network connection and try again.")


def load(url, area):
    """The part of a sheet around area, as RGB, with the way from EPSG:26986 to its pixels."""
    with rasterio.open("/vsicurl/" + url) as sheet:
        there = pyproj.Transformer.from_crs(26986, sheet.crs, always_xy=True)
        west, south, east, north = there.transform_bounds(*area)
        window = from_bounds(west, south, east, north, sheet.transform).round_offsets().round_lengths()
        window = window.intersection(Window(0, 0, sheet.width, sheet.height))
        bands = sheet.read(window=window)
        if len(bands) == 1:
            colors = sheet.colormap(1)
            bands = np.array([colors[i][:3] for i in range(256)], np.uint8)[bands[0]].transpose(2, 0, 1)
        return bands[:3].transpose(1, 2, 0).copy(), ~sheet.window_transform(window), there


def warp(sheet, shift, g):
    """Draw a sheet on the grid. shift(x, y) moves the printed map onto today's coordinates."""
    image, pixel, there = sheet
    w, h, size = g["width"], g["height"], g["metres_per_pixel"]
    step = 30   # work out positions every 30 pixels and interpolate between them
    x, y = np.meshgrid(g["west_m"] + (np.arange(0, w + step, step) + .5) * size,
                       g["north_m"] - (np.arange(0, h + step, step) + .5) * size)
    dx, dy = shift(x, y)
    column, row = pixel * there.transform(x - dx, y - dy)
    across, down = np.meshgrid(np.arange(w, dtype=np.float32) / step, np.arange(h, dtype=np.float32) / step)
    column, row = (cv2.remap(np.asarray(v, np.float32) - .5, across, down, cv2.INTER_LINEAR) for v in (column, row))
    shrink = abs(float(column[0, 1] - column[0, 0]))
    if shrink > 1.6:
        image = cv2.blur(image, (round(shrink),) * 2)
    return cv2.remap(image, column, row, cv2.INTER_CUBIC, borderValue=(255, 255, 255))


def street_fit(fit):
    """The shift for a sheet fitted to street corners: a stretch, plus a damped smooth warp if there are points."""
    a = np.array(fit["stretch"])
    east, north = fit["center"]

    def stretch(x, y):
        return a[0] + a[1] * ((x - east) / 2500)[..., None] + a[2] * ((y - north) / 2500)[..., None]

    if not fit["corners"]:
        return lambda x, y: tuple(-np.moveaxis(stretch(x, y), -1, 0))
    at = np.array([c["at"] for c in fit["corners"]]) / 1000
    off = np.array([c["off"] for c in fit["corners"]])
    n, center = len(at), at.mean(0)
    distance = lambda p: -np.linalg.norm(p[:, None] - at[None], axis=2)
    plane = lambda p: np.c_[np.ones(len(p)), p - center]
    system = np.block([[distance(at) + fit["damping"] * np.eye(n), plane(at)], [plane(at).T, np.zeros((3, 3))]])
    weights = np.linalg.solve(system, np.vstack([off, np.zeros((3, 2))]))

    def shift(x, y):
        p = np.c_[x.ravel(), y.ravel()] / 1000
        total = stretch(x, y) + (np.c_[distance(p), plane(p)] @ weights).reshape(*x.shape, 2)
        return tuple(-np.moveaxis(total, -1, 0))
    return shift


def join(sheets, area, g):
    """Join the sheets of one date. Past its own edge, a sheet fills in only where its neighbor has nothing."""
    size = g["metres_per_pixel"]
    x, y = np.meshgrid(g["west_m"] + (np.arange(g["width"]) + .5) * size,
                       g["north_m"] - (np.arange(g["height"]) + .5) * size)
    out = np.full((g["height"], g["width"], 3), 255, np.uint8)
    best = np.full(x.shape, -1e9, np.float32)
    names = {s["quadrangle"] for s in sheets}
    for s in sheets:
        dx, dy = float(s["shift_east_m"]), float(s["shift_north_m"])
        image = warp(load(s["source"], area), lambda x, y: (x * 0 + dx, y * 0 + dy), g)
        east, north = SIDES[s["quadrangle"]]
        inside = ((y - dy - CORNER[1]) * north).astype(np.float32)
        # The 1978 sheets are twice as wide and cover the west side too.
        if names != {"Boston North", "Boston South"}:
            inside = np.minimum((x - dx - CORNER[0]) * east, inside).astype(np.float32)
        use = inside > best
        out[use], best[use] = image[use], inside[use]
    return out


def make(date, g):
    with (HERE / "sheets.csv").open(encoding="utf-8", newline="") as f:
        sheets = [r for r in csv.DictReader(f) if r["map_date"] == date and r["drawn_here"] == "yes"]
    edge = city().buffer(CLIP)
    area = edge.buffer(150).bounds
    fits = json.loads((HERE / "street-fit.json").read_text(encoding="utf-8"))
    if date in fits:
        image = warp(load(sheets[0]["source"], area), street_fit(fits[date]), g)
    else:
        image = join(sheets, area, g)
    if date == "1977":
        image = cv2.cvtColor(cv2.cvtColor(image, cv2.COLOR_RGB2GRAY), cv2.COLOR_GRAY2RGB)
    ring = np.array(edge.exterior.coords)
    ring = np.c_[ring[:, 0] - g["west_m"], g["north_m"] - ring[:, 1]] / g["metres_per_pixel"] - .5
    keep = cv2.fillPoly(np.zeros(image.shape[:2], np.uint8), [ring.round().astype(np.int32)], 1)
    image[keep == 0] = 255
    return image


def main():
    g = grid()
    dates = [d["key"] for d in json.loads((HERE / "dates.json").read_text(encoding="utf-8"))["dates"]]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dates", nargs="*", help="Dates to rebuild. Default: all")
    parser.add_argument("--check", action="store_true", help="Compare with the saved images and write nothing")
    args = parser.parse_args()
    if set(args.dates) - set(dates):
        parser.error("choose from " + ", ".join(dates))
    check_datum()
    worst = 0
    for date in args.dates or dates:
        file, data = HERE / "scans" / f"{date}.webp", io.BytesIO()
        Image.fromarray(make(date, g)).save(data, "WEBP", quality=QUALITY, method=6)
        if args.check:
            # Compare pixels, since another WebP version can write different bytes.
            new, old = (np.asarray(Image.open(f).convert("RGB"), np.int16) for f in (data, file))
            difference = np.abs(new - old)
            worst = max(worst, difference.mean())
            print(f"{date}: average difference {difference.mean():.3f} of 255, "
                  f"{(difference.max(2) > 40).mean():.3%} of pixels clearly different", flush=True)
        else:
            file.write_bytes(data.getvalue())
            print(f"{date}: {len(data.getvalue()) // 1024:,} KB", flush=True)
    if worst > 1:
        raise SystemExit("The saved images do not match their sources.")


if __name__ == "__main__":
    main()
