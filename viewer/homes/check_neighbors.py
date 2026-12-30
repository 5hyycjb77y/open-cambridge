"""Replay the independent building checks on the approved parcel overlaps.

Run python viewer/homes/check_neighbors.py from the repository root in the
building-models environment. Reads saved models and City tiles only.
Add --missing ROW... to list buildings which share a lot with those saved
models, clear them by 1.5 feet (1 foot from their packed steps and trim) and
have no entry yet. Without an entry Walk drops a drawing there. Give no rows
to check every saved model.

Attached houses can't clear a model by 1.5 feet. evidence/shared-walls.json
lists the pairs someone has looked at in Walk, with how far the model reaches
into the City outline. Add --shared ROW MODEL to print the entry for a pair.
"""

import argparse
import gzip
from hashlib import sha256
import json
import sys

import numpy as np
import shapely as geo

from laser import ROOFS
from roof_fit import HERE, models

sys.path.insert(0, str(HERE.parents[1] / "building-models"))
from walk import PARTS, model
from walk_details import geometry


def projection(points, faces):
    rings = geo.polygons(points[faces, :2])
    return geo.union_all(rings[geo.area(rings) > 1e-7])


def outlines(rows):
    """Use the City roof, or the footprint of a building without a solid."""
    found = {n: projection(v, f) for n, v, f, _ in models(rows)}
    if rows - found.keys():
        for b in json.loads(gzip.decompress((HERE.parents[1] / "walk/sites.dat").read_bytes()))["B"]:
            if b[4] in rows and b[4] not in found:
                found[b[4]] = ROOFS["footprint"](b)
    return found


def details(row):
    """The packed steps, porches and trim, which reach past the roof of some models."""
    index = json.loads((HERE.parents[1] / "walk/house-details/index.json").read_text())
    entry = index["rows"].get(str(row))
    if not entry:
        return geo.Polygon()
    data = (HERE.parents[1] / f"walk/house-details/{row}.bin").read_bytes()
    vertices, faces = geometry(data, entry)
    points = vertices[:, :2] / index["scale"] + entry["origin"]
    return projection(points, faces)


def depth(shape):
    """Width in feet of the widest part of an overlap."""
    low, high = 0.0, 16.0
    if shape.area < 1e-6:
        return 0.0
    while high - low > 0.0005:
        middle = (low + high) / 2
        low, high = (low, middle) if shape.buffer(-middle).is_empty else (middle, high)
    return 2 * high


def shared(key, row, city, extras):
    """How far a model and its trim reach into an attached house, or raise."""
    record = json.loads((PARTS.parent / "specs" / f"{row}.json").read_bytes())
    body = projection(*model(record, [])[0])
    wall = city.boundary.intersection(body.buffer(0.6)).length
    reach, trim = depth(city.intersection(body)), depth(city.intersection(details(row)))
    if extras.get(str(row)) or record["row"] != row or wall < 10 or reach > 0.3 or trim > 1:
        raise ValueError(f"{key} and {row} share {wall:.1f} feet, overlap {reach:.2f}, trim {trim:.2f}")
    return round(reach, 2)


def check_shared():
    pairs = json.loads((HERE / "evidence/shared-walls.json").read_text())
    extras = json.loads(PARTS.read_bytes())
    drawn = json.loads((HERE.parents[1] / "walk/house-models/index.json").read_bytes())["rows"]
    city = outlines(set(map(int, pairs)))
    checked = 0
    for key, (_, *walls) in pairs.items():
        if key in drawn:
            raise ValueError(f"{key} shows its own model and needs no shared wall")
        for row, reach, fingerprint in walls:
            data = (PARTS.parent / "specs" / f"{row}.json").read_bytes()
            if sha256(data).hexdigest() != fingerprint:
                raise ValueError(f"Review the new model at {row} beside {key}")
            if abs(shared(key, row, city[int(key)], extras) - reach) > 0.011:
                raise ValueError(f"Check the wall shared by {key} and {row}")
            checked += 1
    print(checked, "shared walls")


def missing(chosen):
    pairs = json.loads((HERE / "evidence/neighbors.json").read_text())
    extras = json.loads(PARTS.read_bytes())
    saved = {int(p.stem): p.read_bytes() for p in (PARTS.parent / "specs").glob("*.json")}
    buildings = json.loads(gzip.decompress((HERE.parents[1] / "walk/sites.dat").read_bytes()))["B"]
    lots, beside = {}, {}
    for b in buildings:
        if b[4] in saved:
            for i, _ in b[5]:
                lots.setdefault(i, set()).add(b[4])
    for b in buildings:
        near = set().union(*(lots.get(i, set()) for i, _ in b[5]))
        listed = {n[0] for n in pairs.get(str(b[4]), [])[1:]}
        if (near & chosen if chosen else near) - listed and b[4] not in saved:
            beside[b[4]] = b[0], sorted(near)
    city, bodies = outlines(set(beside)), {}
    for key, (name, near) in sorted(beside.items()):
        entry = [name]
        for row in near:
            if row not in bodies:
                body = model(json.loads(saved[row]), extras.get(str(row), []))[0]
                bodies[row] = projection(*body)
            gap = city[key].distance(bodies[row])
            if gap < 1.5 or city[key].distance(details(row)) < 1 or extras.get(str(row)):
                break
            entry.append([row, round(gap, 3), sha256(saved[row]).hexdigest()])
        else:
            print(f'  "{key}": {json.dumps(entry, separators=(",", ":"))},' + ("  << replaces its entry" if str(key) in pairs else ""))


def check():
    pairs = json.loads((HERE / "evidence/neighbors.json").read_text())
    extras = json.loads(PARTS.read_bytes())
    city = outlines(set(map(int, pairs)))
    drawn = json.loads((HERE.parents[1] / "walk/house-models/index.json").read_bytes())["rows"]
    checked = 0
    for key, (_, *neighbors) in pairs.items():
        # A reviewed City shell can later get a drawing of its own.
        # Keep the original gap and check the displayed pair as well.
        own = None
        if key in drawn:
            spec = json.loads((PARTS.parent / "specs" / f"{key}.json").read_bytes())
            own = projection(*model(spec, extras.get(key, []))[0])
            close = own.union(details(int(key)))
        for row, gap, fingerprint in neighbors:
            data = (PARTS.parent / "specs" / f"{row}.json").read_bytes()
            if sha256(data).hexdigest() != fingerprint or extras.get(str(row)):
                raise ValueError(f"Review the new model at {row} beside {key}")
            record = json.loads(data)
            body = model(record, extras.get(str(row), []))[0]
            neighbor = projection(*body)
            distance = city[int(key)].distance(neighbor)
            if record["row"] != row or distance < 1.5 or abs(distance - gap) > .001:
                raise ValueError(f"Check {key} beside {row} at {distance:.3f} feet")
            trim = details(row)
            if city[int(key)].distance(trim) < 1:
                raise ValueError(f"Check {key} beside the steps and trim of {row}")
            if own is not None:
                if own.distance(neighbor) < 1.5 or close.distance(neighbor.union(trim)) < 1:
                    raise ValueError(f"Check the displayed shapes and trim of {key} and {row}")
            checked += 1
    print(checked, "separate pairs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--missing", nargs="*", type=int, metavar="ROW")
    parser.add_argument("--shared", nargs=2, type=int, metavar=("ROW", "MODEL"))
    args = parser.parse_args()
    if args.shared:
        key, row = args.shared
        reach = shared(key, row, outlines({key})[key], json.loads(PARTS.read_bytes()))
        print(json.dumps([row, reach, sha256((PARTS.parent / "specs" / f"{row}.json").read_bytes()).hexdigest()]))
    elif args.missing is not None:
        missing(set(args.missing))
    else:
        check()
        check_shared()
