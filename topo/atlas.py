"""Join the sheets of an atlas into one map of the city, using the matched points in topo/fits.

The first run downloads the sheets to the folder you give. topo/OTHER-MAPS.md explains the steps.
Needs the packages in scans-requirements.txt.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
from functools import lru_cache
import io
import json
from pathlib import Path
from urllib.request import Request, urlopen

import cv2
import numpy as np
from PIL import Image
import rasterio
from rasterio.shutil import copy
from rasterio.windows import Window

HERE = Path(__file__).resolve().parent
QUALITY = 65       # WebP, as in other_scans.py
PIECE = 3000       # pixels asked for at a time
BLOCK = 4096       # pixels drawn at a time
CELL = .5          # metres: one pixel of the picture that says which sheet covers which ground
STEP = 8           # metres between the places where the bend is worked out
PAPER = (239, 233, 222)    # every sheet is tinted to this, so the joins show less


class Volume:
    """The sheets of one volume. Each has a straight placement plus a smooth bend, and all the bends are solved together.

    This is a Gaussian process. `size_m` is how far a bend may move the paper, `reach_m` how quickly it may change, and
    `trust_m` how far off each kind of point may be. A "next sheet" point is one spot drawn on two sheets: it says that
    they must agree, not where the spot is.
    """
    def __init__(self, sheets, points, bend):
        self.place = {s["name"]: np.array(s["place"]) for s in sheets}
        self.points, self.bend = points, bend
        here = np.array([self.straight(p["sheet"], p["pixel"]) for p in points])
        there = np.array([self.straight(p["other"], p["at"]) if p["other"] else p["at"] for p in points])
        self.ends = [(here, np.array([p["sheet"] for p in points]), 1), (there, np.array([p["other"] for p in points]), -1)]
        alike = np.diag([bend["trust_m"][p["kind"]] ** 2 for p in points])
        for a, on_a, sign_a in self.ends:
            for b, on_b, sign_b in self.ends:
                for name in (set(on_a) & set(on_b)) - {""}:
                    i, j = np.flatnonzero(on_a == name), np.flatnonzero(on_b == name)
                    alike[np.ix_(i, j)] += sign_a * sign_b * self.alike(a[i], b[j])
        inverse = np.linalg.inv(alike)
        self.weights = inverse @ (there - here)
        self.missed = np.hypot(*(self.weights / np.diag(inverse)[:, None]).T)    # each point, when it is left out

    def alike(self, a, b):
        apart = np.hypot(a[:, None, 0] - b[None, :, 0], a[:, None, 1] - b[None, :, 1])
        return self.bend["size_m"] ** 2 * np.exp(-apart / self.bend["reach_m"])

    def straight(self, name, pixel):
        return self.place[name][:, :2] @ np.asarray(pixel) + self.place[name][:, 2]

    def moved(self, name, ground):
        """How far the bend moves places on a sheet, in metres."""
        out = np.zeros_like(ground)
        for ends, on, sign in self.ends:
            mine = on == name
            out += sign * self.alike(ground, ends[mine]) @ self.weights[mine]
        return out

    def pixels(self, name, ground):
        """From EPSG:26986 metres to pixels on the scan of a sheet."""
        before = ground
        for _ in range(6):    # the bend is known from the straight placement, so work back to that
            before = ground - self.moved(name, before)
        a = self.place[name]
        return np.linalg.solve(a[:, :2], (before - a[:, 2]).T).T


def between(corners, width, height, step):
    """Fill in every pixel from a coarse grid. cv2.remap would round to 1/32 of a step, which blurs the lettering."""
    def split(n):
        i, t = np.divmod(np.arange(n), step)
        return i, (t / step).astype(np.float32)
    (i, t), (j, u) = split(width), split(height)
    row = corners[:, i] * (1 - t)[None, :, None] + corners[:, i + 1] * t[None, :, None]
    return row[j] * (1 - u)[:, None, None] + row[j + 1] * u[:, None, None]


class Atlas:
    def __init__(self, name, folder):
        self.fit = json.loads((HERE / "fits" / f"{name}.json").read_text(encoding="utf-8"))
        self.sheets, self.folder = {s["name"]: s for s in self.fit["sheets"]}, folder
        self.names = [""] + list(self.sheets)    # the order used in the picture of sheets
        self.owner = cv2.imread(str(HERE / "fits" / f"{name}-sheets.png"), cv2.IMREAD_UNCHANGED)
        points = {}
        with (HERE / "fits" / f"{name}-points.csv").open(encoding="utf-8", newline="") as f:
            for r in csv.DictReader(f):
                at = (r["other_x"], r["other_y"]) if r["other_sheet"] else (r["east"], r["north"])
                points.setdefault(r["sheet"].split("-")[0], []).append({
                    "sheet": r["sheet"], "kind": r["kind"], "other": r["other_sheet"],
                    "pixel": (float(r["x"]), float(r["y"])), "at": tuple(map(float, at))})
        self.volumes = {v: Volume([s for s in self.sheets.values() if s["name"].split("-")[0] == v], p, self.fit["bend"])
                        for v, p in points.items()}

    def file(self, name):
        return self.folder / (self.sheets[name]["image"].rsplit(":", 1)[1] + ".jpg")

    def download(self):
        """Fetch the sheets from a IIIF image server. Large replies are often shrunk without warning, so ask for pieces."""
        left = {self.file(n): s for n, s in self.sheets.items() if not self.file(n).exists()}

        def fetch(job):
            path, sheet = job
            whole = Image.new("RGB", tuple(sheet["size"]))
            for y in range(0, whole.height, PIECE):
                for x in range(0, whole.width, PIECE):
                    w, h = min(PIECE, whole.width - x), min(PIECE, whole.height - y)
                    url = f"{sheet['image']}/{x},{y},{w},{h}/{w},/0/default.jpg"
                    with urlopen(Request(url, headers={"User-Agent": "open-cambridge"}), timeout=120) as reply:
                        piece = Image.open(io.BytesIO(reply.read())).convert("RGB")
                    if piece.size != (w, h):
                        raise SystemExit(f"The server sent {piece.size} pixels, not {(w, h)}.")
                    whole.paste(piece, (x, y))
            part = path.with_suffix(".part")
            whole.save(part, format="JPEG", quality=88)
            part.rename(path)
            print(f"downloaded {path.name}", flush=True)

        self.folder.mkdir(parents=True, exist_ok=True)
        with ThreadPoolExecutor(3) as pool:
            list(pool.map(fetch, left.items()))

    @lru_cache(maxsize=10)
    def scan(self, name):
        """The sheet in color, tinted so its bare paper matches the others, and which of its pixels to use."""
        image = cv2.imread(str(self.file(name)))[..., ::-1]
        width, height = self.sheets[name]["size"]
        if image.shape[:2] != (height, width):
            raise SystemExit(f"{self.file(name)} must be {width} by {height} pixels.")
        some = image[240:-240:8, 240:-240:8].reshape(-1, 3).astype(int)
        bare = some[(some.min(1) > 185) & (np.ptp(some, axis=1) < 50)]
        tint = np.array(PAPER) / np.median(bare, axis=0)
        image = cv2.LUT(image, np.clip(np.arange(256)[:, None] * tint, 0, 255).astype(np.uint8)[:, None])
        page = np.zeros((height, width), np.uint8)
        cv2.fillPoly(page, [np.array(p, np.int32) for p in self.sheets[name]["page"]], 1)
        return image, page

    def draw(self, x, y, width, height):
        """Part of the map, in pixels from its top left corner. None if no sheet covers it."""
        g = self.fit["grid"]
        size = g["metres_per_pixel"]
        cells = CELL / size
        pad = 3
        left, top = int(x / cells) - pad, int(y / cells) - pad
        right, bottom = int(np.ceil((x + width) / cells)) + pad, int(np.ceil((y + height) / cells)) + pad
        rows, columns = np.arange(top, bottom), np.arange(left, right)
        owner = self.owner[np.ix_(rows.clip(0, self.owner.shape[0] - 1), columns.clip(0, self.owner.shape[1] - 1))].copy()
        owner[(rows < 0) | (rows >= self.owner.shape[0])] = 0
        owner[:, (columns < 0) | (columns >= self.owner.shape[1])] = 0
        if not owner.any():
            return None
        enlarge = np.float32([[1 / cells, 0, (x + .5) / cells - left - .5], [0, 1 / cells, (y + .5) / cells - top - .5]])

        def enlarged(a, how):
            return cv2.warpAffine(a, enlarge, (width, height), flags=how | cv2.WARP_INVERSE_MAP)

        nearest = enlarged(owner, cv2.INTER_NEAREST)
        out = np.full((height, width, 3), 255, np.uint8)
        out[nearest > 0] = PAPER    # hairline gaps, where a sheet stops just short
        for i in np.unique(owner[owner > 0]):
            # Round off the half-metre steps along each join.
            soft = enlarged(cv2.GaussianBlur((owner == i).astype(np.float32), (0, 0), .8), cv2.INTER_LINEAR)
            mine = (soft > .5) | ((nearest == i) & (soft > .3))
            if not mine.any():
                continue
            ys, xs = np.flatnonzero(mine.any(1)), np.flatnonzero(mine.any(0))
            y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
            step = round(STEP / size)
            east = g["west_m"] + (x + np.arange(x0, x1 + step, step) + .5) * size
            north = g["north_m"] - (y + np.arange(y0, y1 + step, step) + .5) * size
            corners = np.stack(np.meshgrid(east, north), -1)
            name = self.names[i]
            pixels = self.volumes[name.split("-")[0]].pixels(name, corners.reshape(-1, 2)).reshape(corners.shape)
            at = between(pixels.astype(np.float32), x1 - x0, y1 - y0, step)
            image, page = self.scan(name)
            use = mine[y0:y1, x0:x1] & (cv2.remap(page, at, None, cv2.INTER_NEAREST) > 0)
            out[y0:y1, x0:x1][use] = cv2.remap(image, at, None, cv2.INTER_CUBIC)[use]
        return out

    def save(self, path):
        """A Cloud Optimized GeoTIFF: 1024-pixel WebP tiles, with smaller copies of the map for zooming out."""
        g = self.fit["grid"]
        place = rasterio.transform.from_origin(g["west_m"], g["north_m"], g["metres_per_pixel"], g["metres_per_pixel"])
        rough = path.with_suffix(".rough.tif")
        windows = []
        for n, y in enumerate(range(0, g["height"], BLOCK)):    # back and forth, so neighbors can share open sheets
            row = [(x, y, min(BLOCK, g["width"] - x), min(BLOCK, g["height"] - y)) for x in range(0, g["width"], BLOCK)]
            windows += row[::-1] if n % 2 else row
        try:
            with rasterio.open(rough, "w", driver="GTiff", width=g["width"], height=g["height"], count=3, dtype="uint8",
                               crs=g["crs"], transform=place, tiled=True, blockxsize=512, blockysize=512, compress="ZSTD",
                               photometric="RGB", bigtiff="YES", num_threads="ALL_CPUS") as out:
                blank = np.full((3, BLOCK, BLOCK), 255, np.uint8)
                with ThreadPoolExecutor(3) as pool:
                    for start in range(0, len(windows), 6):
                        some = windows[start:start + 6]
                        for (x, y, w, h), image in zip(some, pool.map(lambda a: self.draw(*a), some)):
                            out.write(blank[:, :h, :w] if image is None else np.moveaxis(image, 2, 0), window=Window(x, y, w, h))
                        if start % 60 == 0:
                            print(f"drawn {start / len(windows):.0%}", flush=True)
                out.update_tags(TIFFTAG_IMAGEDESCRIPTION=f"{self.fit['title']}, {self.fit['date']}. {self.fit['author']}",
                                TIFFTAG_COPYRIGHT=f"{self.fit['rights']}. Scan: {self.fit['credit']}")
            copy(rough, path, driver="COG", compress="WEBP", quality=QUALITY, overview_quality=QUALITY, blocksize=1024,
                 overview_resampling="AVERAGE", bigtiff="NO", num_threads="ALL_CPUS")
        finally:
            rough.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("map", help="The atlas to join, such as 1900-sanborn")
    parser.add_argument("sheets", type=Path, help="The folder of scans. Missing ones are downloaded there")
    parser.add_argument("out", type=Path, nargs="?", help="The GeoTIFF to write. Leave out to only test the fit")
    args = parser.parse_args()
    atlas = Atlas(args.map, args.sheets)
    for name, volume in atlas.volumes.items():
        for kind in atlas.fit["bend"]["trust_m"]:
            off = volume.missed[[p["kind"] == kind for p in volume.points]]
            print(f"volume {name}, {kind}: {len(off)} points, left out one at a time: "
                  f"median {np.median(off):.2f} m, 90th percentile {np.percentile(off, 90):.2f} m")
    if args.out:
        cv2.setNumThreads(2)
        atlas.download()
        atlas.save(args.out)
        print(f"{args.out.name}: {args.out.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
