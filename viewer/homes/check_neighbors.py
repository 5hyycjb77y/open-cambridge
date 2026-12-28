"""Replay the independent building checks on the approved parcel overlaps.

Run python viewer/homes/check_neighbors.py from the repository root in the
building-models environment. Reads saved models and City tiles only.
"""

from hashlib import sha256
import json
import sys

import shapely as geo

from roof_fit import HERE, models

sys.path.insert(0, str(HERE.parents[1] / "building-models"))
from walk import PARTS, model


def projection(points, faces):
    rings = geo.polygons(points[faces, :2])
    return geo.union_all(rings[geo.area(rings) > 1e-7])


def check():
    pairs = json.loads((HERE / "evidence/neighbors.json").read_text())
    extras = json.loads(PARTS.read_bytes())
    city = {n: projection(v, f) for n, v, f, _ in models(set(map(int, pairs)))}
    checked = 0
    for key, (_, *neighbors) in pairs.items():
        for row, gap, fingerprint in neighbors:
            data = (PARTS.parent / "specs" / f"{row}.json").read_bytes()
            if sha256(data).hexdigest() != fingerprint or extras.get(str(row)):
                raise ValueError(f"Review the new model at {row} beside {key}")
            record = json.loads(data)
            body, _, _ = model(record, extras.get(str(row), []))
            distance = city[int(key)].distance(projection(*body))
            if record["row"] != row or distance < 1.5 or abs(distance - gap) > .001:
                raise ValueError(f"Check {key} beside {row} at {distance:.3f} feet")
            checked += 1
    print(checked, "separate pairs")


if __name__ == "__main__":
    check()
