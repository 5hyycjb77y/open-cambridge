"""Offline sampling input for residential roof finishes. No imagery goes into Walk."""

import argparse
import math
import time
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

import cv2
import numpy as np
from laser import ORIGIN, ROOFS, inventory

SPAN = 1800
APRON = 112
RES = 0.5
WIDTH = round((SPAN + 2 * APRON) / RES)


def group_by_cell(rows):
    cells = defaultdict(list)
    for n, b in rows.items():
        x, y, e, t = ROOFS["footprint"](b).bounds
        cells[(math.floor((x + e) / (2 * SPAN)), math.floor((y + t) / (2 * SPAN)))].append(n)
    return cells


def address(cell, year):
    x, y = cell
    w = x * SPAN + ORIGIN[0] - APRON
    s = y * SPAN + ORIGIN[1] - APRON
    bounds = (w, s, w + WIDTH * RES, s + WIDTH * RES)
    service = (
        f"https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_{year}/MapServer"
    )
    url = (
        service
        + "/export?bbox="
        + ",".join(str(int(v)) for v in bounds)
        + f"&bboxSR=2249&imageSR=2249&size={WIDTH},{WIDTH}&format=jpg&f=image"
    )
    return bounds, url, f"{year}_{x}_{y}.jpg"


def sample(cell, year, cache, download=False):
    b, url, name = address(cell, year)
    path = cache / name
    if not path.exists():
        if not download:
            raise FileNotFoundError(path)
        with urlopen(url, timeout=80) as req:
            raw = req.read()
        if not raw.startswith(b"\xff\xd8") or not raw.endswith(b"\xff\xd9"):
            raise ValueError(raw[:130])
        if cv2.imdecode(np.frombuffer(raw, np.uint8), 1).shape != (WIDTH, WIDTH, 3):
            raise ValueError(name)
        with NamedTemporaryFile(dir=cache, delete=False) as fp:
            fp.write(raw)
        Path(fp.name).replace(path)
        time.sleep(2)
    return path, sha256(path.read_bytes()).hexdigest()


def prepare(cache, download=False):
    cells = group_by_cell(inventory()[1])
    print(len(cells), "source windows")
    cache.mkdir(exist_ok=True, parents=True)
    digest = sha256()
    for i, key in enumerate(sorted(cells, key=lambda c: -len(cells[c]))):
        for year in [2026, 2021]:
            path, check = sample(key, year, cache, download)
            print(i + 1, path.name, len(cells[key]), path.stat().st_size, check, flush=True)
            digest.update(path.name.encode() + bytes.fromhex(check))
    print("Sources", digest.hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--download", action="store_true")
    opt = parser.parse_args()
    prepare(opt.cache, opt.download)
