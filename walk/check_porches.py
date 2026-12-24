"""Check the geometry, source row joins and counts of the illustrated walk."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent if HERE.name == 'walk' else HERE
sys.path.insert(0, str(ROOT / "vendor"))
import numpy as np
import shapely as g


def require(condition, message):
    if not condition:
        raise ValueError(message)


def pairs(flat, ring):
    require(len(flat) >= (6 if ring else 4) and len(flat) % 2 == 0, "Malformed path")
    require(all(type(v) is int and abs(v) < 300000 for v in flat), "Out-of-range xy")
    if ring:
        require(flat[:2] != flat[-2:], "Repeated ring closure")
    return np.array(flat).reshape(-1, 2)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--dir", type=Path, default=HERE)
    p.add_argument("--sites", type=Path, help="Optional viewer sites.dat to check building IDs and gaps")
    args = p.parse_args()
    manifest = json.loads((args.dir / "porch-sources.json").read_bytes())

    def load(name):
        data = gzip.decompress((args.dir / name).read_bytes())
        digest = hashlib.sha256(data).hexdigest()
        require(digest == manifest["outputs"][name]["sha256_uncompressed"], "Checksum differs for " + name)
        return data

    lookup = json.loads(load("porches.json.gz"))
    require(len(lookup) == manifest["buildings"], "Unexpected host count")
    homes = {}
    sites = args.sites or args.dir / "sites.dat"
    if args.sites or sites.exists():
        for b in json.loads(gzip.decompress(sites.read_bytes()))["B"]:
            key = str(b[4])
            if key in lookup:
                require(b[2] == "BLDG" and key not in homes, "Bad or repeated source row " + key)
                homes[key] = g.union_all([g.Polygon(pairs(poly[0], True),
                             [pairs(r, True) for r in poly[1:]]) for poly in b[3]])
        require(len(homes) == len(lookup), "Entry geometry missing from sites.dat")
        print(len(homes), "distinct building row matches in sites.dat")

    expected, audit = {}, defaultdict(Counter)
    aliases = {"Stairs":"steps", "Decks":"decks", "Porches":"porches"}
    for row in csv.DictReader(io.StringIO(load("porch-matches.csv.gz").decode())):
        key = aliases[row["source_layer"]]
        audit[key][row["result"]] += 1
        if row["result"] not in {"direct","via_platform"}:
            require(not row["building_row"], "Excluded part linked to building")
            continue
        identity = (row["building_row"], key, int(row["ring_index"]))
        require(identity not in expected, "Repeated feature link")
        expected[identity] = row
    for key, report in manifest["matches"].items():
        require(sum(audit[key].values()) == report["parts"], "Part count mismatch")
        require(all(report[code] == n for code,n in audit[key].items()), "Audit count mismatch")

    counts = Counter()
    for bid, entry in lookup.items():
        require(len(entry.get("decks", [])) == len(entry.get("deckHeights", [])), "Height list mismatch")
        for key in aliases.values():
            for i, flat in enumerate(entry.get(key, [])):
                row = expected.pop((bid, key, i))
                poly = g.Polygon(pairs(flat, True))
                require(poly.is_valid and poly.area > 0, "Invalid entry shape")
                if key == "decks":
                    h = entry["deckHeights"][i]
                    require(0 <= h == float(row["deck_elevation_ft"]), "Unknown deck height")
                if homes:
                    # Each end may shift less than 0.071 feet at display precision.
                    gap = homes[bid].distance(poly) * .1
                    require(gap <= (1.41 if row["result"] == "direct" else 10.16),
                            "Excessive feature offset for " + bid)
                counts[key] += 1
    require(not expected, "Geometry missing for one or more included features")
    print(len(lookup), "building links", dict(counts))
    context = json.loads(load("ancillaries.json.gz"))
    for key, items in context.items():
        require(len(items) == manifest["context"][key], "Count mismatch for " + key)
        for number, kind, size, coords in items:
            require(number > 0 and kind and math.isfinite(size) and size >= 0, "Malformed structure")
            if key == "structures":
                poly = g.Polygon(pairs(coords[0], True), [pairs(r, True) for r in coords[1:]])
                require(poly.is_valid and poly.area > 0, "Invalid ancillary polygon")
            else:
                line = g.LineString(pairs(coords, False))
                require(line.is_valid and line.length > 0, "Invalid perimeter line")
    print(manifest["context"], "verified")


if __name__ == "__main__":
    main()
