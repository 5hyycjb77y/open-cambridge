"""Project mapped drives onto the actual Walk walls, in local survey feet.

Estimate a single run of opaque panels where a broad drive ends at one
wall. The run does not assign a use, occupancy or number of parking spaces.
"""

import gzip
import json
import math

import numpy as np
import shapely as geo
from scan_yards import ROOFS
from shapely.affinity import affine_transform


def polygon(rings):
    shell, *holes = [np.asarray(r).reshape((-1, 2)) / 10 for r in rings]
    poly = geo.Polygon(shell, holes)
    return poly if poly.is_valid else geo.make_valid(poly)


def nearby(shapes, tree, region):
    ids = tree.query(region, predicate="intersects")
    return geo.union_all([shapes[i].intersection(region) for i in sorted(ids)])


class Drives:
    def __init__(self):
        with gzip.open("walk/streets.json.gz") as stream:
            streets = json.load(stream)
        drives = [polygon(p) for p in streets["drives"]]
        walks = [polygon(p) for k in ("footpaths", "walks") for p in streets[k]]
        self.drives = drives, geo.STRtree(drives)
        self.walks = walks, geo.STRtree(walks)

    def apron(self, b, parcel, points):
        """A traced surface can meet a sidewalk, but cannot establish access."""
        pad = geo.Polygon(points)
        lot = geo.union_all([polygon(poly) for poly in parcel[8]])
        roof = ROOFS["footprint"](b)
        if not pad.is_valid or pad.is_empty or not lot.covers(pad):
            raise ValueError("Check the apron against the lot")
        if pad.intersects(roof) or pad.distance(roof) > 0.25:
            raise ValueError("Check the apron against the structure")
        # Points in the drawing are rounded to hundredths of a foot.
        region = pad.buffer(0.12)
        walk = nearby(*self.walks, region)
        drive = nearby(*self.drives, region)
        if walk.is_empty or pad.intersection(walk).area > 0.01 or pad.intersects(drive):
            raise ValueError("Reconcile the apron with mapped paving")
        return points

    def opening(self, b, parcel, frames, approach=None):
        if not frames:
            return
        g = ROOFS["footprint"](b)
        if g.area < 153:
            return
        region = g.buffer(16)
        paved = nearby(*self.drives, region)
        if paved.is_empty or g.distance(paved) > 0.6:
            return
        lot = geo.union_all([polygon(poly) for poly in parcel[8]])
        walks = nearby(*self.walks, region)
        if approach:
            return observed(frames, g, paved, walks, lot, approach)
        clear = paved.intersection(lot).difference(walks.buffer(0.16))
        options = []
        for f in frames:
            span = fit(f, g, clear)
            if span:
                options.append(span)
        # Corners and through drives are ambiguous. Do not decide by
        # choosing the widest face, or by assuming the front of the house.
        if len(options) == 1:
            return options[0]


def observed(frames, building, paved, walks, lot, approach):
    """Check a particular driveway end against both versions of the wall.

    Some mesh walls are inset from the mapped footprint. Others face
    the sidewalk across a short apron. Never shorten the clearance check
    in Walk or extend the panel beyond the continuous paved width.
    """
    bearing, x, w, sill, sidewalk = approach
    if not 7.6 <= w <= 17.4 or not 0.83 <= sill <= 1.5:
        return
    options = []
    for X, Y, u, v, width in frames:
        normal = math.degrees(math.atan2(u, v))
        if abs((normal - bearing + 180) % 360 - 180) > 0.6:
            continue
        l, r = x - w / 2, x + w / 2
        if l < 0.76 or r > width - 0.76:
            continue
        matrix = [-v, u, u, v, v * X - u * Y, -u * X - v * Y]
        inside, drive, path, site = (
            affine_transform(p, matrix) for p in (building, paved, walks, lot)
        )
        if not inside.covers(geo.box(l, -13.25, r, -0.3)):
            continue
        join = geo.box(l, -0.4, r, 4.5)
        if not site.covers(join) or path.intersects(join):
            continue
        if not drive.covers(geo.box(l, sill, r, 4.5)):
            continue
        lane = geo.box(l, 0, r, 10.75)
        if inside.intersects(geo.box(l, sill, r, 10.75)):
            continue
        if sidewalk:
            # Drive and sidewalk polygons can differ by a few inches
            # at their seam. Require the entire far edge on the walk.
            if not path.covers(geo.box(l, 10, r, 10.75)):
                continue
            deck = drive.union(path.buffer(0.32))
        else:
            deck = drive.intersection(site).difference(path.buffer(0.16))
        if lane.difference(inside.union(deck)).area > 0.0001:
            continue
        ends = [round(p * 100) for a in (l, r) for p in (X - v * a, Y + u * a)]
        if sill > 0.83:
            ends.append(round(sill * 100))
        options.append(ends)
    return options[0] if len(options) == 1 else None


def free_runs(mask, lo, hi, near, far):
    """Project *every* gap, including holes and small interior islands."""
    missing = geo.box(lo, near, hi, far).difference(mask)
    left = lo
    for a, _, b, _ in sorted(p.bounds for p in geo.get_parts(missing) if p.area > 1e-6):
        if a > left:
            yield left, a
        left = max(left, b)
    if hi > left:
        yield left, hi


def fit(frame, building, clear):
    X, Y, u, v, width = frame
    # Along the wall, then out toward the driveway. The wall origin is
    # its leftmost point as viewed from the drive, not a footprint vertex.
    matrix = [-v, u, u, v, v * X - u * Y, -u * X - v * Y]
    inside = affine_transform(building, matrix)
    if inside.bounds[1] > -14 or inside.bounds[2] - inside.bounds[0] < 10.2:
        return
    paved = affine_transform(clear, matrix)
    if paved.is_empty:
        return
    deck = paved.difference(inside)
    options = []
    for a, b in free_runs(deck, 0.68, width - 0.68, 0.68, 10.75):
        if b - a < 7.96:
            continue
        # Both the approach and the receiving building have to carry
        # the full width. A drive along a wall is insufficient.
        x = (a + b) / 2
        w = min(17.4, b - a - 0.32)
        if w < 14:
            w = min(w, 9.22)
        if not inside.covers(geo.box(x - w / 2, -13.25, x + w / 2, -1.05)):
            continue
        if not paved.intersects(geo.box(x - w / 2, -0.25, x + w / 2, 0.54)):
            continue
        if not deck.covers(geo.box(x - w / 2, 0.7, x + w / 2, 10.74)):
            continue

        # Save endpoints, not plane array indices. Recheck their fit,
        # height and clearance in the JS wall frame before drawing.
        def endpoint(q):
            return [round((X - v * q) * 100), round((Y + u * q) * 100)]

        ends = [*endpoint(x - w / 2), *endpoint(x + w / 2)]
        if math.dist(ends[:2], ends[2:]) >= 760:
            options.append(ends)
    return options[0] if len(options) == 1 else None
