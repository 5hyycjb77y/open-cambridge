"""Prepare the USGS building returns for the illustrated roof check.

Use the environment in building-models/requirements.txt. The same public EPT
tree and units as building-models/gather.py are used. Read each tile once
for the selected footprints, with no calls to the assessor. See README.md.
"""

import argparse
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import gzip
from hashlib import sha256
import io
import json
from pathlib import Path
import runpy
from tempfile import NamedTemporaryFile

import laspy
import numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
import shapely as geo

HERE = Path(__file__).parent
ROOFS = runpy.run_path(str(HERE.parent / "commercial-roofs.py"))
ORIGIN = ROOFS["ORIGIN"]
PROJECT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/"
METADATA = "68adfe80e074a89784592e424a49a12eb5a681cc5a8bcb26c46d3e8a08503828"
MARGIN = 2.5


def inventory():
    with gzip.open("walk/sites.dat", "rt") as stream:
        buildings = [b for b in json.load(stream)["B"] if b[2] == "BLDG"]
    rows = set(json.loads((HERE / "rows.json").read_text()))
    selected = {b[4]: b for b in buildings if b[4] in rows}
    if len(selected) != len(rows):
        raise ValueError("Reconcile the selected buildings")
    return buildings, selected


def source(folder, name, download):
    path = folder / name
    if not path.is_file():
        if not download:
            raise FileNotFoundError(f"Supply {path} or run laser.py with --download")
        from urllib.request import urlopen
        path.parent.mkdir(parents=True, exist_ok=True)
        with urlopen(PROJECT + name, timeout=60) as data:
            raw = data.read()
            if name.endswith(".laz"):
                if not raw.startswith(b"LASF"):
                    raise ValueError("Unexpected tile " + name)
            else:
                json.loads(raw)
        with NamedTemporaryFile(dir=path.parent, delete=False) as temp:
            temp.write(raw)
        Path(temp.name).replace(path)
    return path.read_bytes()


def bounds(selected):
    to = Transformer.from_crs(2249, 3857, always_xy=True)
    boxes = []
    for b in selected.values():
        x, y, r, t = ROOFS["footprint"](b).bounds
        e, n = ORIGIN
        pad = MARGIN + .1
        boxes.append(to.transform_bounds(x + e - pad, y + n - pad, r + e + pad, t + n + pad))
    return np.asarray(boxes)


def tiles(folder, boxes, download=False):
    metadata = source(folder, "ept.json", download)
    if sha256(metadata).hexdigest() != METADATA:
        raise ValueError("Check the USGS project, units and projection")
    west, south, _, east, _, _ = json.loads(metadata)["bounds"]
    hierarchy, found = {}, []

    def visit(depth, x, y, z, hosts):
        key = f"{depth}-{x}-{y}-{z}"
        if depth and key not in hierarchy:
            return
        w = (east - west) / 2**depth
        a, b = west + x * w, south + y * w
        p = boxes[hosts]
        hits = hosts[(p[:, 0] <= a+w) & (p[:, 1] <= b+w) & (p[:, 2] >= a) & (p[:, 3] >= b)]
        if not len(hits):
            return
        if not depth or hierarchy[key] == -1:
            hierarchy.update(json.loads(source(folder, f"ept-hierarchy/{key}.json", download)))
        if hierarchy[key] > 0:
            found.append((key, hierarchy[key], hits))
        for i in range(2):
            for j in range(2):
                for k in range(2):
                    visit(depth+1, 2*x+i, 2*y+j, 2*z+k, hits)

    visit(0, 0, 0, 0, np.arange(len(boxes)))
    return found


def extract(folder, selected, download=False):
    boxes = bounds(selected)
    keys = tiles(folder, boxes, download)
    rows = list(selected)
    back = Transformer.from_crs(3857, 2249, always_xy=True)
    returns = folder / "returns"
    returns.mkdir(exist_ok=True)
    parents = defaultdict(list)

    def one(entry):
        key, count, hosts = entry
        raw = source(folder, f"ept-data/{key}.laz", download)
        scan = laspy.read(io.BytesIO(raw), laz_backend=laspy.LazBackend.Lazrs)
        if len(scan.points) != count:
            raise ValueError("Incomplete tile " + key)
        first = (np.asarray(scan.classification) == 6) & (np.asarray(scan.return_number) == 1)
        x, y, z = (np.asarray(c)[first] for c in (scan.x, scan.y, scan.z))
        a, b = boxes[hosts, :2].min(axis=0)
        c, d = boxes[hosts, 2:].max(axis=0)
        ix = (x >= a) & (x <= c) & (y >= b) & (y <= d)
        if np.any(ix):
            east, north = back.transform(x[ix], y[ix])
            points = np.c_[east - ORIGIN[0], north - ORIGIN[1], z[ix] * 3937 / 1200]
        else:
            points = np.empty((0, 3))
        np.save(returns / f"{key}.npy", points)
        return key, hosts, sha256(raw).digest()

    digest = sha256()
    with ThreadPoolExecutor(5) as pool:
        for key, hosts, fingerprint in pool.map(one, keys):
            for j in hosts:
                parents[rows[j]].append(key)
            digest.update(key.encode() + fingerprint)
    print(len(keys), "tiles, combined fingerprint", digest.hexdigest())

    # Adjacent buildings usually share all but the smallest cells.
    @lru_cache(maxsize=88)
    def lookup(key):
        p = np.load(returns / f"{key}.npy")
        return p, cKDTree(p[:, :2])

    houses = folder / "houses"
    houses.mkdir(exist_ok=True)
    for row in sorted(rows, key=lambda r: parents[r][-1]):
        g = ROOFS["footprint"](selected[row])
        x, y, right, top = g.bounds
        center = [(x+right)/2, (y+top)/2]
        radius = np.hypot(x-right, y-top) / 2 + MARGIN + .5
        near = []
        for key in parents[row]:
            p, tree = lookup(key)
            ix = tree.query_ball_point(center, radius)
            if ix:
                near.append(p[ix])
        points = np.vstack(near) if near else np.empty((0, 3))
        clipped = g.buffer(MARGIN)
        geo.prepare(clipped)
        keep = geo.contains_xy(clipped, points[:, 0], points[:, 1])
        np.save(houses / f"{row}.npy", points[keep])
    print(len(rows), "roof samples")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--download", action="store_true", help="Fetch missing USGS lidar files")
    options = parser.parse_args()
    extract(options.cache, inventory()[1], options.download)
