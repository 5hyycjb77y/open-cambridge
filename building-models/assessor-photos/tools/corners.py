#!/usr/bin/env python3
"""List a prepared building's named corners in feet, with ground marks ready to copy.

  python corners.py ROW
  python corners.py ROW --windows    where the last build put each measured window, as marks for another photo
  python corners.py ROW --neighbors  roof corners of the buildings next door, for a photo that shows too few of its own

A ground mark ties the foot of a wall corner in the photo to its place on the building. Copy the line for a corner
whose foot you can see, and put its read.png pixel in place of PX, PY. The height is the ground's, so the pixel must be
where the wall meets the ground, not the bottom of the siding.
"""
import json
import sys

from common import WORK


def windows(d, spec):
    """Two corners of each window and door measured from a photo."""
    from shorthand import expand

    if not (d / "solved.json").exists():
        sys.exit(f"Nothing is measured yet. Run apply_row.py {d.name} first")
    boxes = json.loads((d / "solved.json").read_text())["boxes"]
    facts = json.loads((d / "facts.json").read_text())
    print("A window seen in two photos ties them together. Once the first photo's camera is right, use these in the other's marks.")
    import math

    for p in expand(spec, facts, boxes):
        if "px" not in p or p["name"] not in boxes or p.get("hidden"):
            continue
        u0, u1, z0, z1 = boxes[p["name"]]
        left, right = (u1, u0) if p["wall"] in ("front", "left") else (u0, u1)  # as seen from outside
        at = (lambda u: (p["at"], u)) if p["wall"] in ("front", "back") else (lambda u: (u, p["at"]))
        for label, u, z in (("top left", left, z1), ("bottom right", right, z0)):
            x, y = at(u)
            if "turn" in p:
                tx, ty, deg = p["turn"]
                c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
                x, y = tx + c * x - s * y, ty + s * x + c * y
            print(f"  [PX, PY, {x:.1f}, {y:.1f}, {z:.1f}]   {label} of {p['name']}, from {p['px'][0]}")


def neighbors(d):
    """Corners of the outlines nearby, with the height of the laser roof just inside each."""
    import numpy as np
    import shapely

    facts, P = json.loads((d / "facts.json").read_text()), np.load(d / "points.npy")
    P = P[P[:, 3] == 6]
    print("Roof corners next door, nearest first. The City outline follows the wall or the eave, so expect up to 2 ft of error.")
    print("Use one only if the photo shows that corner and nothing has changed there.")
    here = shapely.union_all([shapely.Polygon(r).buffer(0) for r in facts["footprint"]])
    found = []
    for ring in facts["around"]["neighbors"]:
        g = shapely.Polygon(ring).buffer(0)
        for x, y in shapely.get_coordinates(g.simplify(1).normalize())[:-1]:
            near = P[(np.hypot(P[:, 0] - x, P[:, 1] - y) < 3) & shapely.contains_xy(g, P[:, 0], P[:, 1])]
            if len(near) >= 4 and np.ptp(np.percentile(near[:, 2], [20, 80])) < 2:
                found.append((here.distance(shapely.Point(x, y)), x, y, float(np.median(near[:, 2]))))
    for away, x, y, z in sorted(found)[:12]:
        print(f"  [PX, PY, {x:.1f}, {y:.1f}, {z:.1f}]   {away:.0f} ft from this building")
    if not found:
        print("  none with a clear laser height")


def main(row, *flags):
    from shorthand import spot

    d = WORK / row
    if not (d / "spec.json").exists():
        sys.exit(f"building-models/work/{row} is not prepared. Run prepare.py {row} first")
    spec, survey = (json.loads((d / n).read_text()) for n in ("spec.json", "survey.json"))
    if "--neighbors" in flags:
        return neighbors(d)
    if "--windows" in flags:
        return windows(d, spec)
    ground = survey["ground"]
    names = {"fl": "front left", "fr": "front right", "bl": "back left", "br": "back right"}
    print("corner  x (away from street)  y (left)  roof height")
    for name, (x, y, z) in spec["corners"].items():
        print(f"{name:<7} {x:>8.1f} {y:>19.1f} {z:>12.1f}")
    print("\nGround near the building's corners, in feet: " + ", ".join(f"{k} {v:g}" for k, v in ground.items() if v is not None))
    if (d / "points.npy").exists():
        import numpy as np

        P = np.load(d / "points.npy")
        g_vals = [v for v in ground.values() if v is not None]
        g_ref = float(np.median(g_vals)) if g_vals else 0.0
        xs = [c[0] for c in spec["corners"].values()]
        ys = [c[1] for c in spec["corners"].values()]
        c3 = P[(P[:, 3] == 3) & (P[:, 0] >= min(xs) - 6) & (P[:, 0] <= max(xs) + 6) & (P[:, 1] >= min(ys) - 6) & (P[:, 1] <= max(ys) + 6) & (P[:, 2] >= g_ref + 1.5) & (P[:, 2] <= g_ref + 8.0)]
        if len(c3) >= 10:
            print(f"Note: {len(c3)} class-3 returns near the footprint sit at z {c3[:, 2].min():.1f} to {c3[:, 2].max():.1f} ft (possible raised courtyard or terrace; check with laser.py DIR summary).")
    print("\nGround marks. The height is the nearest building corner's, so check it on a slope:")
    for name in spec["corners"]:
        wing, corner = name.split(".")
        if wing.isalpha() and corner in names and ground.get(names[corner]) is not None:
            x, y, _ = spot(spec, name, True)
            print(f"  [PX, PY, {x:.1f}, {y:.1f}, {ground[names[corner]]:g}]   foot of the wall at {name}")


if __name__ == "__main__":
    main(*sys.argv[1:]) if len(sys.argv) in (2, 3) else sys.exit(__doc__)
