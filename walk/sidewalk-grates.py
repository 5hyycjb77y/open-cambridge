"""Copy the sidewalk gratings outlined in two City survey drawings.

Reads the drawings unpacked by layers/plan_routes/fetch.py, which checks the
pinned archives. Run from the repository root with the project requirements.
"""
import argparse
import csv
import gzip
import json
import math
from pathlib import Path

import shapely as sh

HERE = Path(__file__).resolve().parent
# IDs in grid/route-cad.csv. MassAve4 existing conditions, sections C-D and B.
DRAWINGS = ("031-0", "052-0")
EAST, NORTH = 761000, 2963000


def rectangle(ring):
    """Center, length and width in tenths of a foot, long axis in 1e-5 radians."""
    box = sh.MultiPoint(ring).minimum_rotated_rectangle
    if box.geom_type != "Polygon":
        return None
    a, b, c = list(box.exterior.coords)[:3]
    if math.dist(a, b) < math.dist(b, c):
        a, b, c = b, c, a
    center = box.centroid
    angle = math.atan2(b[1]-a[1], b[0]-a[0])
    return [round(center.x), round(center.y), round(math.dist(a, b)), round(math.dist(b, c)),
            round((angle + math.pi/2) % math.pi * 1e5 - math.pi/2 * 1e5)]


def extract(folder):
    with (HERE.parent / "grid/route-cad.csv").open(encoding="utf8") as f:
        ledger = {r["id"]: r for r in csv.DictReader(f)}
    streets = json.loads(gzip.decompress((HERE / "streets.json.gz").read_bytes()))
    walks = sh.STRtree([sh.make_valid(sh.Polygon(list(zip(g[0][::2], g[0][1::2])),
                                                [list(zip(r[::2], r[1::2])) for r in g[1:]]))
                        for g in streets["walks"]])
    sources, grates, left = [], [], 0
    for key in DRAWINGS:
        r = ledger[key]
        sources.append(dict(id=key, drawing=r["member"], url=r["url"], archiveSHA256=r["archiveSHA256"],
                            drawingSHA256=r["memberSHA256"], layer="GRATE"))
        found = {}
        for e in json.loads(gzip.decompress((folder / (key + ".json.gz")).read_bytes()))["arr"]:
            if e["layer"] != "GRATE" or e["type"] != "LWPOLYLINE":
                continue
            ring = [((p["x"]-EAST)*10, (p["y"]-NORTH)*10) for p in e["vertices"]]
            box = len(ring) > 3 and rectangle(ring)
            if not box:
                continue
            shape = sh.Polygon(ring)
            on = sh.union_all(walks.geometries[walks.query(shape)]).intersection(shape).area
            # Keep whole outlines on a mapped sidewalk. The rest are beside a
            # building front or on a surface the street map does not call a walk.
            if on < .98*shape.area:
                left += 1
                continue
            # Section B repeats six outlines. Keep the first handle.
            found.setdefault(tuple(box), e["handle"])
        grates += [[*box, key, str(handle)] for box, handle in found.items()]
    print(len(grates), "sidewalk gratings,", left, "outlines off the mapped sidewalk")
    return dict(sources=sources, grates=grates)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("drawings", type=Path, help="The set folder written by layers.plan_routes.fetch")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result, path = extract(args.drawings), HERE / "sidewalk-grates.json"
    if args.check:
        if json.loads(path.read_bytes()) != result:
            raise SystemExit("Regenerate walk/sidewalk-grates.json with walk/sidewalk-grates.py")
    else:
        rows = ",\n".join("  " + json.dumps(g) for g in result["grates"])
        path.write_text('{"sources": ' + json.dumps(result["sources"], indent=1) + ',\n "grates": [\n' + rows + "\n]}\n")
