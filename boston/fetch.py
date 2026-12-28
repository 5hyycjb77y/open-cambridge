#!/usr/bin/env python3
"""Download the inputs for boston/build.py: python3 boston/fetch.py FOLDER

Needs laspy with a LAZ reader, numpy and pyproj. The laser scan takes a while and about 500 MB.
"""
import io
import json
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import laspy
import numpy as np
from pyproj import Transformer

STATE = "https://services1.arcgis.com/hGdibHYSPO59RG1h/ArcGIS/rest/services/"
CITY = "https://services.arcgis.com/sFnw0xNflSi8J0uh/arcgis/rest/services/"
SCAN = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/"
OX, OY = 761000, 2963000
# file, service, layer, box in EPSG:2249, tile size
LAYERS = [
    ("b.json", STATE, "Building_Structures/FeatureServer/0", (748000, 2946000, 778000, 2970000), 2500),
    ("roads.json", STATE, "MassGIS_Roads_Hosted_Feature_Layer/FeatureServer/0", (750000, 2946500, 778000, 2970000), 4000),
    ("open.json", CITY, "OpenSpace/FeatureServer/0", (750000, 2947500, 777000, 2969500), 3000),
    ("hyd.json", CITY, "hydrography_downloadable/FeatureServer/0", (750000, 2947500, 777000, 2969500), 9000),
    ("tracts.json", CITY, "Boston_Census_Tracts_2020_Shoreline_Clipped/FeatureServer/0", (750000, 2947500, 777000, 2969500), 9000),
]
FIELDS = {"b.json": "OBJECTID,STRUCT_ID,TOWN_ID,SOURCEDATE,AREA_SQ_FT", "roads.json": "OBJECTID,ST_NAME,ROAD_CLASS,MUNI_L"}
# Laser classes kept: 6 building, 2 ground, 3 to 5 plants. Depth 8 is a few points per 10 square feet.
KINDS, DEPTH = {"b6": (6,), "g2": (2,), "t5": (3, 4, 5)}, 8


def get(url, data=None):
    for wait in (0, 1, 3, 8):
        time.sleep(wait)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, data), timeout=60).read()
        except OSError as e:
            error = e
    raise error


def layer(path, base, name, bounds, step, fields):
    x0, y0, x1, y1 = bounds

    def one(cell):
        rows = []
        while True:
            query = {"f": "json", "where": "1=1", "geometryType": "esriGeometryEnvelope", "geometry": cell, "inSR": 2249,
                     "outSR": 2249, "outFields": fields, "resultOffset": len(rows), "returnGeometry": "true"}
            page = json.loads(get(base + name + "/query", urllib.parse.urlencode(query).encode()))
            if "error" in page:
                raise SystemExit(f"{name}: {page['error']}")
            rows += page["features"]
            if not page.get("exceededTransferLimit"):
                return rows

    cells = [f"{x},{y},{x + step},{y + step}" for x in range(x0, x1, step) for y in range(y0, y1, step)]
    with ThreadPoolExecutor(5) as pool:
        found = {}
        for rows in pool.map(one, cells):
            for f in rows:
                a = f["attributes"]
                found[a.get("OBJECTID", a.get("FID"))] = f
    path.write_text(json.dumps(list(found.values())))
    print(path.name, len(found))


def scan(folder, box):
    ept = json.loads(get(SCAN + "ept.json"))
    b = ept["bounds"]
    size = b[3] - b[0]
    out, back = Transformer.from_crs(2249, 3857, always_xy=True), Transformer.from_crs(3857, 2249, always_xy=True)
    xs, ys = out.transform([OX + v for v in (box[0], box[2], box[0], box[2])], [OY + v for v in (box[1], box[1], box[3], box[3])])

    def hit(key):
        d, x, y, _ = map(int, key.split("-"))
        s = size / 2**d
        return d <= DEPTH and b[0] + x * s < max(xs) and b[0] + (x + 1) * s > min(xs) and b[1] + y * s < max(ys) and b[1] + (y + 1) * s > min(ys)

    def tile(key):
        points = laspy.read(io.BytesIO(get(f"{SCAN}ept-data/{key}.laz")))
        e, n = back.transform(np.asarray(points.x), np.asarray(points.y))
        e, n, kind = e - OX, n - OY, np.asarray(points.classification)
        inside = (e >= box[0]) & (e <= box[2]) & (n >= box[1]) & (n <= box[3])
        z = np.asarray(points.z) * 3.280833
        return {k: np.stack([e, n, z])[:, inside & np.isin(kind, c)].astype("f4") for k, c in KINDS.items()}

    keys, todo = set(), ["0-0-0-0"]
    with ThreadPoolExecutor(12) as pool:
        while todo:
            pages = pool.map(lambda k: json.loads(get(f"{SCAN}ept-hierarchy/{k}.json")), todo)
            todo = []
            for page in pages:
                for key, count in page.items():
                    if hit(key) and count:
                        todo.append(key) if count == -1 and key not in keys else keys.add(key)
        parts = list(pool.map(tile, sorted(keys)))
    for k in KINDS:
        x, y, z = np.concatenate([p[k] for p in parts], axis=1)
        np.savez(folder / (k + ".npz"), x=x, y=y, z=z)
        print(k, len(x), "points")


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    for name, base, service, bounds, step in LAYERS:
        layer(folder / name, base, service, bounds, step, FIELDS.get(name, "*"))
    scan(folder, (-10000, -15000, 16500, 2500))
