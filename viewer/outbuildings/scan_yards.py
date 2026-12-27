"""Crop the 2021 USGS returns for small outbuildings, in local survey feet.

Reuse the house kit's raw EPT cache. Small roofs are often unclassified
or classified as vegetation, so an absence of class 6 is not proof that
a roof is missing. Keep both first and last returns and nearby ground.
"""

import argparse
import gzip
import io
import json
import subprocess
import sys
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path

import laspy
import numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "homes"))
from laser import ORIGIN, ROOFS, source, tiles

PAD = 13


def targets():
    rows = json.loads(
        subprocess.check_output(["node", "viewer/outbuildings/select.mjs"])
    )
    with gzip.open("walk/sites.dat") as stream:
        sites = json.load(stream)
    return {b[4]: b for b in sites["B"]}, sites["P"], {r[0]: r for r in rows}


def extract(folder, selected, download=False):
    to = Transformer.from_crs(2249, 3857, always_xy=True)
    back = Transformer.from_crs(3857, 2249, always_xy=True)
    boxes, limits = [], []
    for b in selected.values():
        w, s, e, n = ROOFS["footprint"](b).bounds
        bounds = (w - PAD, s - PAD, e + PAD, n + PAD)
        limits.append(bounds)
        boxes.append(
            to.transform_bounds(*(p + ORIGIN[i % 2] for i, p in enumerate(bounds)))
        )
    ids = list(selected)
    boxes = np.array(boxes)
    keys = tiles(folder, boxes, download)

    def crop(entry):
        key, count, hosts = entry
        raw = source(folder, f"ept-data/{key}.laz", download)
        scan = laspy.read(io.BytesIO(raw), laz_backend=laspy.LazBackend.Lazrs)
        if len(scan.points) != count:
            raise ValueError(f"Incomplete tile {key}")
        x, y, z = (np.asarray(field) for field in (scan.x, scan.y, scan.z))
        w, s = boxes[hosts, :2].min(axis=0)
        e, n = boxes[hosts, 2:].max(axis=0)
        keep = (x >= w) & (x <= e) & (y >= s) & (y <= n)
        subsets = {}
        if keep.any():
            east, north = back.transform(x[keep], y[keep])
            points = np.c_[
                east - ORIGIN[0],
                north - ORIGIN[1],
                z[keep] * 3937 / 1200,
                np.asarray(scan.classification)[keep],
                np.asarray(scan.return_number)[keep],
                np.asarray(scan.number_of_returns)[keep],
            ]
            tree = cKDTree(points[:, :2])
            for i in hosts:
                w, s, e, n = limits[i]
                near = tree.query_ball_point(
                    [(w + e) / 2, (s + n) / 2], np.hypot(e - w, n - s) / 2
                )
                if not near:
                    continue
                p = points[sorted(near)]
                ok = (p[:, 0] >= w) & (p[:, 0] <= e) & (p[:, 1] >= s) & (p[:, 1] <= n)
                if ok.any():
                    subsets[ids[i]] = p[ok]
        return key, sha256(raw).digest(), subsets

    destination = folder / "outbuildings"
    destination.mkdir(exist_ok=True)
    remaining = defaultdict(int)
    chunks = defaultdict(list)
    for _, _, hosts in keys:
        for i in hosts:
            remaining[ids[i]] += 1
    digest = sha256()
    with ThreadPoolExecutor(3) as pool:
        for (_, _, hosts), (key, fingerprint, subsets) in zip(
            keys, pool.map(crop, keys)
        ):
            digest.update(key.encode() + fingerprint)
            for i in hosts:
                row = ids[i]
                if row in subsets:
                    chunks[row].append(subsets[row])
                remaining[row] -= 1
                if remaining[row] == 0:
                    data = np.vstack(chunks[row]) if chunks[row] else np.empty((0, 6))
                    np.save(destination / f"{row}.npy", data)
                    del chunks[row]
    print(len(keys), "tiles", digest.hexdigest(), len(ids), "outbuildings")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument(
        "--download", action="store_true", help="Fetch missing USGS tiles"
    )
    parser.add_argument(
        "--rows", type=int, nargs="+", help="Only inspect these eligible rows"
    )
    args = parser.parse_args()
    buildings, _, candidates = targets()
    extract(
        args.cache,
        {r: buildings[r] for r in candidates if not args.rows or r in args.rows},
        args.download,
    )
