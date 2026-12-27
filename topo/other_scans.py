"""Line up a scan of an old map with today's streets, using the street corners in topo/fits, and save it in topo/scans.

The first run downloads the scan at full size to the path you give. topo/OTHER-MAPS.md explains the steps.
Needs the packages in scans-requirements.txt.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import tempfile
from urllib.request import Request, urlopen

import cv2
import numpy as np
from PIL import Image
import rasterio

from smooth import smooth

HERE = Path(__file__).resolve().parent
QUALITY = 65    # WebP. Higher keeps more paper grain, but the lettering and lines look the same.
PIECE = 2048    # pixels
Image.MAX_IMAGE_PIXELS = None    # these scans are large on purpose


def fitted(corners, damping):
    """From EPSG:26986 metres to scan pixels: an even stretch plus a damped smooth warp through street corners."""
    return smooth([c["at"] for c in corners], [c["pixel"] for c in corners], damping)


def missed(corners, damping):
    """How far off each corner lands, in metres, when it is left out of the fit."""
    out = []
    for i, c in enumerate(corners):
        f = fitted(corners[:i] + corners[i + 1:], damping)
        here, east, north = f(np.array([c["at"], np.add(c["at"], (1, 0)), np.add(c["at"], (0, 1))]))
        out.append(np.hypot(*np.linalg.solve(np.c_[east - here, north - here], np.array(c["pixel"]) - here)))
    return np.array(out)


def make(scan, fit):
    """Draw each sheet on the grid in turn. A later sheet covers an earlier one where they overlap."""
    g = fit["grid"]
    w, h, size, step = g["width"], g["height"], g["metres_per_pixel"], 30
    x, y = np.meshgrid(g["west_m"] + (np.arange(0, w + step, step) + .5) * size,
                       g["north_m"] - (np.arange(0, h + step, step) + .5) * size)
    across, down = np.meshgrid(np.arange(w, dtype=np.float32) / step, np.arange(h, dtype=np.float32) / step)
    out = np.full((h, w, 3), 255, np.uint8)
    for sheet in fit["sheets"]:
        at = fitted(sheet["corners"], fit["damping"])(np.c_[x.ravel(), y.ravel()]).reshape(*x.shape, 2)
        column, row = (cv2.remap(at[..., i].astype(np.float32), across, down, cv2.INTER_LINEAR) for i in (0, 1))
        left, top, right, bottom = sheet["area"]
        inside = (column >= left) & (column < right) & (row >= top) & (row < bottom)
        out[inside] = cv2.remap(scan, column, row, cv2.INTER_CUBIC)[inside]
    return out


def download(source, path):
    """Fetch a scan from a IIIF image server. Large replies are often shrunk without warning, so ask for small pieces."""
    whole = Image.new("RGB", (source["width"], source["height"]))
    for y in range(0, whole.height, PIECE):
        for x in range(0, whole.width, PIECE):
            w, h = min(PIECE, whole.width - x), min(PIECE, whole.height - y)
            url = f"{source['image']}/{x},{y},{w},{h}/{w},/0/default.png"
            with urlopen(Request(url, headers={"User-Agent": "open-cambridge"}), timeout=120) as reply:
                piece = Image.open(io.BytesIO(reply.read())).convert("RGB")
            if piece.size != (w, h):
                raise SystemExit(f"The server sent {piece.size} pixels, not {(w, h)}.")
            whole.paste(piece, (x, y))
        print(f"downloaded {min(y + PIECE, whole.height):,} of {whole.height:,} rows")
    whole.save(path)


def save(image, fit, path):
    """A Cloud Optimized GeoTIFF: 512-pixel WebP tiles, with smaller copies of the map for zooming out."""
    g = fit["grid"]
    place = rasterio.transform.from_origin(g["west_m"], g["north_m"], g["metres_per_pixel"], g["metres_per_pixel"])
    with rasterio.open(path, "w", driver="COG", width=g["width"], height=g["height"], count=3, dtype="uint8",
                       crs=g["crs"], transform=place, compress="WEBP", quality=QUALITY, overview_quality=QUALITY,
                       blocksize=512, overview_resampling="LANCZOS", bigtiff="NO", num_threads="ALL_CPUS") as out:
        out.write(np.moveaxis(image, 2, 0))
        out.update_tags(TIFFTAG_IMAGEDESCRIPTION=f"{fit['title']}, {fit['date']}. {fit['author']}",
                        TIFFTAG_COPYRIGHT=f"{fit['rights']}. Scan: {fit['credit']}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map", help="The map to build, such as 1854")
    parser.add_argument("scan", type=Path, help="The scan. Downloaded to this path, as PNG, if it does not exist")
    parser.add_argument("--check", action="store_true", help="Compare with the saved image and write nothing")
    args = parser.parse_args()
    fit = json.loads((HERE / "fits" / f"{args.map}.json").read_text(encoding="utf-8"))
    if not args.scan.exists():
        download(fit["scan"], args.scan)
    scan = np.asarray(Image.open(args.scan).convert("RGB"))
    if scan.shape[:2] != (fit["scan"]["height"], fit["scan"]["width"]):
        raise SystemExit("The scan must be {width} by {height} pixels.".format(**fit["scan"]))
    if hashlib.sha256(scan.tobytes()).hexdigest() != fit["scan"]["pixels_sha256"]:
        print("Note: these are not the exact pixels the fit was made from.")
    for sheet in fit["sheets"]:
        off = missed(sheet["corners"], fit["damping"])
        print(f"{sheet['name']}: {len(off)} corners, left out one at a time: "
              f"median {np.median(off):.1f} m, 90th percentile {np.percentile(off, 90):.1f} m")
    file = HERE / "scans" / f"{args.map}.tif"
    with tempfile.TemporaryDirectory() as folder:
        new = Path(folder) / file.name
        save(make(scan, fit), fit, new)
        if args.check:
            total = 0
            with rasterio.open(new) as a, rasterio.open(file) as b:
                if (a.shape, a.transform, a.crs) != (b.shape, b.transform, b.crs):
                    raise SystemExit("The saved image covers a different area.")
                for _, window in a.block_windows(1):
                    total += np.abs(a.read(window=window).astype(np.int16) - b.read(window=window)).sum(dtype=np.int64)
                difference = total / (a.width * a.height * 3)
            print(f"average difference {difference:.3f} of 255")
            if difference > 1:
                raise SystemExit("The saved image does not match the scan.")
        else:
            file.write_bytes(new.read_bytes())
            print(f"{file.name}: {file.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
