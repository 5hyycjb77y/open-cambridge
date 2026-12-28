"""Check selected upper roofs against local class-6 first returns in feet.

The City footprint and roof planes do not move horizontally. A single
measured offset can lower a connected set of upper surfaces that Walk
otherwise lifts too high when it places the building on the terrain.
No network calls. Run from the repository root after laser.py.
"""

import argparse
import json
from pathlib import Path
import subprocess

import numpy as np
import shapely as geo

from laser import HERE, ROOFS, inventory
from roof_fit import models, top


# Minimum local height included in each fit. Reviewed in the City flights.
# The low entrance at 329 Harvard and the rear roof at 182 Brattle have
# different support and stay exactly where they were.
REVIEWED = {
    3987: 8, 5513: 20, 5775: 20, 5867: 10, 5960: 20, 6354: 20, 6543: 20,
    6708: 15, 6749: 15, 8086: 8, 8259: 18, 8400: 23, 9569: 10,
    10863: 20, 10917: 17, 11159: 19.5, 11232: 20, 12649: 20, 12695: 10, 13297: 19,
    14285: 15, 17547: 14,
}


def signature(v, indices):
    h = 2166136261
    for words in (v.astype("<f4").view("<u4"), indices):
        for word in words.flat:
            h = ((h ^ int(word)) * 16777619) & 0xFFFFFFFF
    return h


def canopy(v, faces, base, seat, points):
    """The Harvard Street roof and entrance have different offsets."""
    q = v[faces]
    plate = q[(np.ptp(q[:, :, 2], axis=1) < .02) & (abs(q[:, 0, 2] - base - 10.188) < .02)]
    if len(plate) != 2:
        raise ValueError("Check the entrance slab")
    outline = geo.union_all(geo.polygons(plate[:, :, :2])).buffer(-.8)
    inside = geo.contains_xy(outline, points[:, 0], points[:, 1])
    z = points[inside, 2] - seat
    low = z[(z > 4) & (z < 15)]
    if len(low) < 18 or len(low) < .8 * len(z) or np.ptp(low) > 1:
        raise ValueError("Uncertain canopy at 329 Harvard")
    return dict(source=round(float(plate[0, 0, 2] - base), 3),
                top=round(float(np.median(low)), 2), count=len(low))


def meacham_porch(v, faces, base, seat, points):
    """Separate the low balcony floor from the open railing above it."""
    q = v[faces]
    plate = q[(np.ptp(q[:, :, 2], axis=1) < .02) & (abs(q[:, 0, 2] - base - 17.68) < .02)]
    if len(plate) != 3:
        raise ValueError("Check the 24 Meacham porch")
    # Only these three triangles receive the separate offset. There
    # must be a continuous strip between this floor and the main roof.
    z = v[:, 2] - base
    if np.any((z > 17.70) & (z < 19)):
        raise ValueError("Review the Meacham deck edge")
    outline = geo.union_all(geo.polygons(plate[:, :, :2])).buffer(-.38)
    hits = points[geo.contains_xy(outline, points[:, 0], points[:, 1]), 2] - seat
    if len(hits) < 18:
        raise ValueError("Not enough balcony returns")
    level = hits[abs(hits - np.median(hits)) < .35]
    if len(level) < .75 * len(hits) or not 11.7 < np.median(level) < 12.5:
        raise ValueError("Uncertain balcony at 24 Meacham")
    return dict(source=round(float(plate[0, 0, 2] - base), 3),
                top=round(float(np.median(level)), 2), count=len(level),
                at=[round(x, 3) for x in outline.centroid.coords[0]])


def fit(v, faces, base, seat, points, cut):
    """Use alternating 5 ft cells for fitting and independent evaluation."""
    upper = v[:, 2] >= base + cut
    # A vertical wall can leave a narrow sliver in plan after the
    # survey vertices have been quantized. Ignore only those walls.
    q = v[faces]
    normal = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])
    faces = faces[abs(normal[:, 2]) > .001 * np.linalg.norm(normal, axis=1)]
    # A threshold through a pitched face would flatten part of the roof.
    if not upper.any() or upper.all() or np.any(np.ptp(upper[faces].astype(int), axis=1)):
        return
    if len(points) < 175:
        return
    z = top(v, faces, points[:, :2])
    if np.mean(np.isfinite(z)) < .92:
        return
    valid = np.isfinite(z) & (z >= base + cut)
    if np.count_nonzero(valid) < 175:
        return
    p = points[valid]
    # Compare against the displayed elevations, including the terrain seat.
    before = z[valid] - base + seat - p[:, 2]
    xy = p[:, :2]
    test = np.floor(xy / 5).astype(int).sum(axis=1) % 2 == 0
    if min(test.sum(), (~test).sum()) < 60:
        return
    lower = round(float(np.median(before[~test])), 2)
    if not 1.2 <= lower <= 7:
        return
    lowest = min(v[upper, 2]) - lower
    if lowest < max(base + 7.8, max(v[~upper, 2]) + .5):
        return
    # Check all four quadrants. A deep wing can have a different bias.
    right, back = (xy > np.median(xy, axis=0)).T
    for side in (right, ~right):
        for end in (back, ~back):
            d = before[side & end]
            if len(d) < 12 or abs(np.median(d) - lower) > .65:
                return
    held = before[test]
    err = abs(held - lower)
    if np.median(err) > .66 or np.mean(err < 1.3) < .70:
        return
    if np.median(abs(held)) - np.median(err) < .75 or abs(np.median(held) - lower) > .35:
        return
    return dict(lower=lower, checked=len(held), before=round(float(np.median(abs(held))), 2),
                after=round(float(np.median(err)), 2))


def build(cache):
    _, buildings = inventory()
    output = {}
    records = json.loads(subprocess.check_output(
        ["node", str(HERE / "roof-bases.mjs"), *map(str, REVIEWED)], text=True))
    for row, v, faces, base, indices in models(REVIEWED, with_walls=True):
        b = buildings[row]
        if b[7] and (b[7][3] or 0) > 2021:
            raise ValueError(f"Review construction date for {row}")
        seat, link = records[str(row)]
        g = ROOFS["footprint"](b).buffer(-.9)
        p = np.load(cache / "houses" / f"{row}.npy")
        inside = geo.contains_xy(g, p[:, 0], p[:, 1]) & (p[:, 2] > base + 6)
        result = fit(v, faces, base, seat, p[inside], REVIEWED[row])
        if result:
            if row == 5960:
                result["hood"] = canopy(v, faces, base, seat, p)
            if row == 13297:
                result["hood"] = meacham_porch(v, faces, base, seat, p)
            output[row] = dict(link=link, signature=signature(v, indices), base=base,
                               seat=round(seat, 3), cut=REVIEWED[row], **result)
    if missing := REVIEWED.keys() - output.keys():
        raise ValueError(f"Check these upper roofs {sorted(missing)}")
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    levels = build(args.cache)
    dest = HERE / "roof-levels.json"
    packed = "{\n" + ",\n".join(f'  "{n}": ' + json.dumps(levels[n], separators=(",", ":"))
                                   for n in sorted(levels)) + "\n}\n"
    if args.write:
        dest.write_text(packed)
    elif dest.read_text() != packed:
        raise ValueError("Review roof-levels.json")
    print(len(levels), "roofs,", sum(m["checked"] for m in levels.values()), "held-out returns")
