"""Check the decoded Open Cambridge street payload without any network access."""
import argparse
from collections import Counter
import gzip
import hashlib
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "vendor"))
import numpy as np
import shapely as geom


def line_points(coords, ring=False):
    if len(coords) < (6 if ring else 4) or len(coords) % 2:
        raise ValueError("Malformed coordinate list")
    if any(type(x) is not int or abs(x) > 300000 for x in coords):
        raise ValueError("Out-of-range street coordinate")
    pts = list(zip(coords[::2], coords[1::2]))
    if any(a == b for a, b in zip(pts, pts[1:])) or (ring and pts[0] == pts[-1]):
        raise ValueError("Duplicate coordinate or explicitly closed ring")
    return pts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=ROOT / "walk",
                        help="Directory with streets.json.gz and street-sources.json (default walk/)")
    parser.add_argument("--reference", type=Path, help="Compare decoded JSON with another street-sources.json")
    args = parser.parse_args()
    root = args.directory
    raw = gzip.decompress((root / "streets.json.gz").read_bytes())
    data = json.loads(raw)
    meta = json.loads((root / "street-sources.json").read_bytes())
    if hashlib.sha256(raw).hexdigest() != meta["json_sha256"]:
        raise ValueError("Street checksum changed")
    if args.reference:
        reference = json.loads(args.reference.read_bytes())
        if meta["json_sha256"] != reference["json_sha256"]:
            raise ValueError("Rebuilt street data differs from the reference snapshot")
        print("Decoded street data matches the reference manifest.")
    if meta["counts"] != {k: len(rows) for k, rows in data.items()}:
        raise ValueError("Street counts differ from the manifest")
    nodes, degree, mids = {}, Counter(), []
    for name, coords, level, start, end in data["paths"]:
        if not name or level not in (0, 1, 2):
            raise ValueError("Missing street name or class")
        pts = line_points(coords)
        for key, pt in ((start, pts[0]), (end, pts[-1])):
            if nodes.setdefault(key, pt) != pt:
                raise ValueError("Mismatched shared endpoints")
            degree[key] += 1
        mids.append(geom.LineString(pts).interpolate(.5, normalized=True))
    if len(set(nodes.values())) != len(nodes):
        raise ValueError("Multiple identifiers assigned to one endpoint")
    print("Centerline endpoints", len(nodes), "degree histogram", dict(sorted(Counter(degree.values()).items())))
    for c in data["curbs"]:
        line_points(c)
    for xy in data["lights"]:
        if len(xy) != 2 or any(type(n) is not int or abs(n) > 300000 for n in xy):
            raise ValueError("Invalid street light position")
    for x, y, d in data["trees"]:
        if not (math.isfinite(d) and d >= 0 and max(abs(x), abs(y)) < 300000):
            raise ValueError("Invalid tree")
    for key in ("roads", "walks", "parking", "drives", "footpaths", "islands", "markings", "lawns"):
        polygons = []
        for poly in data[key]:
            rings = [line_points(r, True) for r in poly]
            polygons.append(geom.Polygon(rings[0], rings[1:]))
        ok = geom.is_valid(polygons) & (geom.area(polygons) > 0)
        if not np.all(ok):
            bad = int(np.flatnonzero(~ok)[0])
            raise ValueError(f"{key} polygon {bad} invalid at display precision")
        boxes = geom.bounds(polygons)
        size = (boxes[:, 2:] - boxes[:, :2]).max() / 10
        print(f"{key} · {len(polygons):,} valid polygons · largest extent {size:.1f} ft")
        if key == "roads":
            tree = geom.STRtree(polygons)
            hits = tree.query(mids, predicate="intersects")[0]
            print(f"Road surface beneath {len(set(hits)):,} of {len(mids):,} named centerline midpoints")


if __name__ == "__main__":
    main()
