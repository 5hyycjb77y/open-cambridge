#!/usr/bin/env python3
"""Compare attached buildings where they meet. Each one was modeled alone, so shared things can disagree.

  python neighbors.py 17554 17556 17555      rows with a built model in building-models/work/. No network

For each pair that touches it checks what stands on the roofs near the shared wall, such as chimneys and pipes:
drawn twice, drawn differently on each side, or only partly drawn where the laser shows one thing across the wall.
It also prints both wall colors. It changes nothing. A line marked LOOK is a question, not always a mistake.
"""
import json
import pickle
import sys
from itertools import combinations

import numpy as np
import shapely
from shapely.geometry import Polygon

from common import WORK, flat_things

TOUCH = 1.0  # feet between two outlines that count as attached
NEAR = 1.6  # feet between two things that may be one


class Row:
    def __init__(self, row):
        from check import top

        d = self.d = WORK / str(row)
        self.row, facts = row, json.loads((d / "facts.json").read_text())
        f = facts["frame"]
        a = np.radians(f["x_axis_deg"])
        self.turn, self.origin, self.z0 = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]), np.array(f["origin"]), f["z0_navd88_ft"]
        self.outline = shapely.union_all([Polygon(self.world(r)).buffer(0) for r in facts["footprint"]])
        built = pickle.loads((d / "parts.pkl").read_bytes())
        self.colors = built["colors"]
        parts = [p for p in built["parts"] if p[1] not in ("ground", "glass", "frame")]
        size = lambda V: np.ptp(V[:, 0]) * np.ptp(V[:, 1])  # noqa: E731
        big = self.big = [(V, F) for _, _, _, V, F in parts if size(V) > 60]
        self.things = []
        for name, material, _, V, F in parts:
            if size(V) > 60 or V[:, 2].max() < 8:
                continue
            middle = V[:, :2].mean(0)
            spots = np.r_[middle[None], middle + 0.9 * (V[:, :2] - middle)]  # its middle can hang over the wall line
            roof = max((float(top(W, G, spots).max()) for W, G in big), default=-np.inf)
            if np.isfinite(roof) and V[:, 2].max() > roof + 1.2 and V[:, 2].min() < roof + 4:
                hull = shapely.MultiPoint(self.world(V[:, :2])).convex_hull
                self.things.append(dict(name=name, color=self.color(name, material), shape=hull, z=float(V[:, 2].max()) + self.z0))
        self.things = stacked(self.things)
        P = np.load(d / "points.npy")
        P = P[(P[:, 4] == 1) & ~np.isin(P[:, 3], (2, 7, 18))]
        self.points = np.c_[self.world(P[:, :2]), P[:, 2] + self.z0]
        spec = json.loads((d / "spec.json").read_text())
        walls = [p for p in spec["parts"] if p["type"] == "mass" and "area" in p]
        self.wall = spec.get("colors", {}).get(walls[0].get("material", "wall")) if walls else None

    def world(self, xy):
        return self.origin + np.asarray(xy, float) @ self.turn

    def roof(self, xy):
        """Height of the main roofs at places on the map, -inf where there is none."""
        from check import top

        here = (np.asarray(xy) - self.origin) @ self.turn.T
        return np.max([top(V, F, here) for V, F in self.big], axis=0) + self.z0

    def color(self, name, material):
        from fnmatch import fnmatch

        own = [v for k, v in self.colors.items() if " on " in k and k.split(" on ")[0] == material and fnmatch(name, k.split(" on ", 1)[1])]
        return own[-1] if own else self.colors.get(material, material)


def stacked(things):
    """One entry for a chimney and its cap, or a pipe in two pieces."""
    out = []
    for t in sorted(things, key=lambda t: -t["shape"].area):
        under = next((q for q in out if q["shape"].buffer(0.3).contains(t["shape"].centroid)), None)
        if under:
            under["z"] = max(under["z"], t["z"])
        else:
            out.append(dict(t))
    return out


def apart(a, b):
    """How different two hex colors are, 0 to about 440."""
    try:
        return float(np.linalg.norm([int(a[i : i + 2], 16) - int(b[i : i + 2], 16) for i in (1, 3, 5)]))
    except (TypeError, ValueError):
        return 0.0


def size(g):
    with np.errstate(all="ignore"):  # shapely divides by zero on an upright box, and still gets it right
        x, y = np.array(g.minimum_rotated_rectangle.exterior.coords[:3]).T
    a, b = sorted(np.hypot(np.diff(x), np.diff(y)))
    return f"{a:.1f} by {b:.1f} ft"


def crossing(a, b, least=8):
    """Laser points of single flat-topped things that stand on both roofs, such as a chimney on the shared wall."""
    P = np.unique(np.r_[a.points, b.points].round(2), axis=0)
    strip = a.outline.buffer(4).intersection(b.outline.buffer(4)).intersection(a.outline.union(b.outline).buffer(0.3))
    P = P[shapely.contains_xy(strip, P[:, 0], P[:, 1])]
    if not len(P):
        return
    roof = np.maximum(a.roof(P[:, :2]), b.roof(P[:, :2]))
    for q in flat_things(P, roof, least):
        if min(int(shapely.contains_xy(r.outline, q[:, 0], q[:, 1]).sum()) for r in (a, b)) >= 3:
            yield q


def compare(a, b):
    """Lines to look at where row a meets row b."""
    said, used = [], set()
    for p, q in ((p, q) for p in a.things for q in b.things):
        gap = p["shape"].distance(q["shape"])
        if max(p["shape"].area, q["shape"].area) < 1:  # two pipes side by side are two pipes
            continue
        if gap > NEAR or max(p["shape"].distance(b.outline), q["shape"].distance(a.outline)) > NEAR:
            continue
        used |= {id(p), id(q)}
        who = f"{a.row} {p['name']} ({size(p['shape'])}) and {b.row} {q['name']} ({size(q['shape'])})"
        both = p["shape"].intersection(q["shape"]).area / min(p["shape"].area, q["shape"].area)
        if both > 0.15:
            said.append(f"{who} overlap. If it is one thing, give each model only the half on its own side")
            continue
        wide = [np.sqrt(t["shape"].area) for t in (p, q)]
        odd = [w for w, yes in (("size", max(wide) > 1.8 * min(wide)), ("color", apart(p["color"], q["color"]) > 25), ("height", abs(p["z"] - q["z"]) > 0.8)) if yes]
        if odd:
            said.append(f"{who} are {gap:.1f} ft apart and differ in {' and '.join(odd)}. Are they one thing? The laser points of both rows together can tell")
    known = shapely.union_all([t["shape"].buffer(0.2) for t in a.things + b.things] or [Polygon()])
    for P in crossing(a, b):
        whole = shapely.MultiPoint(P[:, :2]).convex_hull
        have = known.intersection(whole).area / max(whole.area, 0.01)
        if have < 0.7:
            here = [f"{r.row} {t['name']}" for r in (a, b) for t in r.things if t["shape"].distance(whole) < 0.5]
            said.append(f"the laser shows one thing across the wall, about {size(whole)}, {len(P)} points. "
                        f"The models cover {have:.0%} of it" + (f", as {' and '.join(here)}" if here else ""))
    return said


def main(rows):
    if len(rows) < 2 or not all(r.isdigit() for r in rows):
        sys.exit(__doc__)
    ready = [r for r in dict.fromkeys(rows) if (WORK / r / "parts.pkl").exists()]
    for r in dict.fromkeys(rows):
        if r not in ready:
            print(f"{r}: no built model in work/, so it isn't compared")
    models, pairs = [Row(r) for r in ready], 0
    for a, b in combinations(models, 2):
        if a.outline.distance(b.outline) > TOUCH:
            continue
        pairs += 1
        print(f"{a.row} and {b.row}: walls {a.wall} and {b.wall}")
        if apart(a.wall, b.wall) > 25:
            print("  LOOK: the wall colors differ. If one photo shows both with the same paint, use one color")
        for line in compare(a, b):
            print(f"  LOOK: {line}")
    print(f"{pairs} attached pair(s) compared")


if __name__ == "__main__":
    main(sys.argv[1:])
