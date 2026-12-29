"""Fit the individual pitches on a surveyed footprint without a City solid.

The short ends of a hip roof can have steeper pitches than the sides.
The crest need not be level, parallel to a wall or centered on the plan.
Use the observed roof family and direction for this row only.
"""

from itertools import combinations

import numpy as np
import shapely as geo
from facets import supported
from fit import rotation
from grade import ROOFS, Survey, returns
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree


def plane(xy, height, axis):
    """Distances across one pitch, or both horizontal coordinates for tilt."""
    if len(height) < 6:
        return
    x = xy if axis is None else xy @ axis
    a = np.column_stack((x, np.ones(len(xy))))
    keep = np.ones(len(xy), bool)
    for _ in range(6):
        v, _, rank, s = np.linalg.lstsq(a[keep], height[keep], rcond=None)
        if rank < len(v) or s[-1] < s[0] * 0.003:
            return
        diff = height - a @ v
        offset = np.median(diff[keep])
        v[-1] += offset
        error = abs(diff - offset)
        use = error <= np.clip(3.15 * np.median(error[keep]), 0.146, 0.7)
        if use.sum() < 5 or np.array_equal(keep, use):
            break
        keep = use
    return v if axis is None else np.r_[v[0] * axis, v[1]]


def fit_sides(ring, xy, z, form, reading):
    """Start at the nearest eave, then reassign points at each roof fold."""
    if form == "shed":
        v = plane(xy, z, None)
        return None if v is None else v[None, :]
    if form not in ("gable", "hip"):
        return
    u, v = rotation(reading["axis"])
    directions = np.array([v, -v] if form == "gable" else [v, -v, u, -u])
    edges = (ring @ directions.T).min(axis=0)
    group = (xy @ directions.T - edges).argmin(axis=1)
    for _ in range(7):
        pitches = []
        for i, direction in enumerate(directions):
            mask = group == i
            axis = None if reading["tilt"] else direction
            p = plane(xy[mask], z[mask], axis)
            if p is None or direction @ p[:2] < 0.064:
                return
            pitches.append(p)
        slopes = np.array(pitches)
        next_group = (xy @ slopes[:, :2].T + slopes[:, 2]).argmin(axis=1)
        if np.array_equal(group, next_group):
            return slopes
        group = next_group


def limits(ring, slopes):
    """Check corners, intersections with the outline and interior hip peaks."""
    points = list(ring)
    for a, b in combinations(slopes, 2):
        x, y, c = a - b
        side = ring @ [x, y] + c
        for i, t in enumerate(side):
            s = side[i - 1]
            if s * t < 0:
                points.append(ring[i] + (ring[i - 1] - ring[i]) * t / (t - s))
    outline = geo.Polygon(ring)
    for a, b, c in combinations(slopes, 3):
        d = np.array([a - b, a - c])
        if abs(np.linalg.det(d[:, :2])) > 1e-8:
            p = np.linalg.solve(d[:, :2], -d[:, 2])
            if outline.covers(geo.Point(p)):
                points.append(p)
    levels = (np.array(points) @ slopes[:, :2].T + slopes[:, 2]).min(axis=1)
    return levels.min(), levels.max()


def missed_strip(xy, residual):
    """Catch a low wing or a smaller fold hidden by a good overall median."""
    # Ignore high tree returns only for this local test. Both signs and
    # all returns still count in the coverage and residual checks.
    for mask in (residual < -0.34, (residual > 0.34) & (residual < 1.5)):
        if mask.sum() < 6:
            continue
        points = xy[mask]
        tree = cKDTree(points)
        edges = tree.sparse_distance_matrix(tree, 2.1, output_type="coo_matrix")
        count, group = connected_components(edges)
        for i in range(count):
            part = points[group == i]
            if len(part) >= 6 and np.ptp(part, axis=0).max() > 2:
                return True
    return False


def check_edges(g, xy, error, old, train):
    """Check the original interior and the additional eave strip separately."""
    interior = geo.contains_xy(g.buffer(-1.2), *xy.T)
    check = interior & ~train
    if (
        interior.sum() < 30
        or (~interior).sum() < 8
        or check.sum() < 12
        or np.median(old[check]) - np.median(error[check]) < 0.05
    ):
        return False
    for part in (interior, ~interior):
        e = error[part]
        if np.median(e) > 0.16 or np.mean(e < 0.34) < 0.85:
            return False
    return True


def fit_slopes(b, scan, frame, form, reading):
    if b[2] != "OUTBLDG" or b[6] or len(b[3]) != 1 or len(b[3][0]) != 1:
        return
    g = ROOFS["footprint"](b)
    if not g.is_valid or not 32 <= g.area <= 1480:
        return
    _, (seat, high, _, _), _ = frame
    # At small buildings the 1.2 ft margin can remove much of a pitch.
    # A reviewed .75 ft inset must also predict the interior on its own.
    inset = reading.get("inset", 1.2)
    if inset not in (1.2, 0.75):
        return
    sample = returns(g, scan, b[1], seat, inset=inset)
    if not sample:
        return
    q, datum = sample
    xy, z = q[:, :2], q[:, 2] - seat
    train = np.floor(xy / 3).sum(axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    corners = np.asarray(b[3][0][0]).reshape(-1, 2) / 10
    center = (corners.min(axis=0) + corners.max(axis=0)) / 2
    ring, local = corners - center, xy - center
    slopes = fit_sides(ring, local[train], z[train], form, reading)
    if slopes is None or not np.isfinite(slopes).all():
        return
    # Use these exact rounded slopes again in the viewer.
    values = np.rint(slopes * 100000).astype(int)
    slopes = values / 100000
    low, top = limits(ring, slopes)
    if (
        low + seat - max(seat, high, datum) < 4.8
        or top - low < 0.5
        or top > 21
        or abs(top - b[1]) > 2.75
        or np.max(np.linalg.norm(slopes[:, :2], axis=1)) > 0.94
    ):
        return
    sides = local @ slopes[:, :2].T + slopes[:, 2]
    prediction = sides.min(axis=1)
    residual = z - prediction
    error = abs(residual)
    good = error < 0.34
    if not supported(xy, residual, good, g) or missed_strip(xy, residual):
        return
    if inset < 1.2 and not check_edges(g, xy, error, abs(z - b[1]), train):
        return
    for mask in (train, ~train):
        old, new = abs(z[mask] - b[1]), error[mask]
        median = np.median(new)
        if (
            median > 0.157
            or good[mask].mean() < 0.83
            or np.median(old) - median < 0.11
            or np.quantile(old, 0.9) < np.quantile(new, 0.9)
            or np.median(abs(z[mask] - np.median(z[mask]))) - median < 0.05
        ):
            return
    if np.mean(q[good, 3] == 6) < 0.3 and (
        np.median(error) > 0.137 or good.mean() < 0.88
    ):
        return
    # Include each side in both halves of the check. A main ridge can
    # otherwise give a good score with no evidence at a short end.
    faces = sides.argmin(axis=1)
    for i in range(len(slopes)):
        hit = good & (faces == i)
        if (
            hit.sum() < 9
            or min(hit[train].sum(), hit[~train].sum()) < 3
            or good[faces == i].mean() < 0.8
            or np.median(error[faces == i]) > 0.16
        ):
            return
    level = {
        "original": b[1],
        "ring": b[3][0][0],
        "peak": round(float(top), 4),
        "eave": round(float(low), 4),
        "planes": values.tolist(),
    }
    rise = round((top - low) * 20)
    return Survey(form, 0, rise, level, xy[good], q, prediction + seat, ~train)
