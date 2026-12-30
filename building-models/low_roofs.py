#!/usr/bin/env python3
"""Find porch, bay and ell roofs that the lidar survey did not label as building.

    python building-models/low_roofs.py DIR

Low roofs are often labeled vegetation (class 4) or unlabeled (class 1). `survey.py` reads
only class 6, so it misses them. This lists flat patches among the other returns over and
near the footprint as planes `z = a x + b y + c` ready for `"top": {"planes": [[a, b, c]]}`.
Once a model is built, it also reports how far the model's top sits from each patch.
"""

import json
from pathlib import Path
import pickle
import sys

import numpy as np
import shapely
from shapely.geometry import Polygon

sys.path.insert(0, str(Path(__file__).resolve().parent))
NAMES = {1: "unlabeled", 3: "low vegetation", 4: "vegetation", 5: "high vegetation"}


def main(d):
    from check import score
    from render import top
    from survey import planes

    d = Path(d)
    facts = json.loads((d / "facts.json").read_text())
    P = np.load(d / "points.npy")
    g = shapely.union_all([Polygon(r).buffer(0) for r in facts["footprint"]])
    beside = shapely.union_all([Polygon(r).buffer(0) for r in facts["around"]["neighbors"]] or [Polygon()])
    near = shapely.contains_xy(g.buffer(4).difference(beside.buffer(1)), P[:, 0], P[:, 1])
    q = P[near & np.isin(P[:, 3], list(NAMES)) & (P[:, 4] == 1) & (P[:, 2] > 6)]
    if len(q) < 25:
        return print("Too few such returns to look for a roof.")
    built = d / "parts.pkl"
    parts = [p for p in pickle.loads(built.read_bytes())["parts"] if p[1] != "ground"] if built.exists() else []
    n = 0
    for c, j in planes(q[:, :3], least=15)[0]:
        a = q[j]
        off = abs(a[:, :2] @ c[:2] + c[2] - a[:, 2])
        if np.hypot(*c[:2]) > 1.6 or np.median(off) > 0.2:
            continue
        n += 1
        span = lambda k, a=a: "{:.1f} to {:.1f}".format(*np.percentile(a[:, k], [2, 98]))  # noqa: E731
        kinds = ", ".join(f"{NAMES[int(k)]} {m}" for k, m in zip(*np.unique(a[:, 3], return_counts=True)))
        print(f"{len(a)} returns ({kinds})  x {span(0)}  y {span(1)}  z {span(2)}  plane {[round(float(v), 3) for v in c]}")
        if parts:
            z = np.max([top(V, F, a[:, :2]) for *_, V, F in parts], axis=0)
            if np.isfinite(z).any():
                s = score(z, a[:, 2])
                print(f"    model: {s['covered']:.0%} covered, {s['median_ft']} ft off at the median, {s['within_1ft']:.0%} within 1 ft")
            else:
                print("    model: nothing there")
    if not n:
        print("No flat patches among the returns that are not labeled building.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
