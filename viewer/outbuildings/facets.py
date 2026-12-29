"""Fit a surveyed pitch while keeping the City walls in plan.

Use the checked ridge position for this building. Fit height and slope
on alternate three-foot squares. Quantize the vertex changes before
testing the resulting triangles on both halves of the scan.
"""

import numpy as np
import shapely as geo
from grade import ROOFS, Survey, returns
from roof_fit import top


def move_ridge(vertices, changes):
    """A gable peak can slide along the end wall. Never move an eave."""
    peak = vertices[:, 2].max()
    seen = set()
    for i, east, north in changes:
        if (
            not all(isinstance(v, int) for v in (i, east, north))
            or i in seen
            or not 0 <= i < len(vertices)
            or vertices[i, 2] < peak - 0.01
            or np.hypot(east, north) > 2200
        ):
            return False
        seen.add(i)
        vertices[i, :2] += np.array([east, north]) / 1000
    return True


def coefficients(xyz, target, fit):
    # Pitch scales the relief above the eaves. Tilt measures a gradual
    # change in elevation across the whole cover. Both keep shared
    # edges continuous and coplanar triangles in the same plane.
    cols = {"pitch": [0, 3], "tilt": [0, 1, 2], "both": [0, 1, 2, 3]}[fit]
    a = np.column_stack((np.ones(len(xyz)), xyz))[:, cols]
    if np.linalg.cond(a) > 150:
        return
    # Downweight outlying returns during the fit only. Include them
    # when reporting the distribution of errors and checking coverage.
    weights = np.ones(len(xyz))
    result = np.zeros(4)
    for _ in range(20):
        coef = np.linalg.lstsq(a * weights[:, None], target * weights, rcond=None)[0]
        weights = (1 + ((a @ coef - target) / 0.05) ** 2) ** -0.25
    result[cols] = coef
    if np.linalg.norm(result[1:3]) <= 0.2 and abs(result[3]) <= 0.7:
        return result


def supported(xy, residual, good, polygon):
    # Cover at least fourteen of sixteen cells, including three in each
    # quarter. A run of good returns on one side alone is insufficient.
    box = geo.get_coordinates(polygon.minimum_rotated_rectangle.exterior)
    axes = np.diff(box[:3], axis=0)
    uv = (xy - box[0]) @ (axes / np.sum(axes**2, axis=1)[:, None]).T
    i, j = np.clip(np.floor(uv * 4).astype(int), 0, 3).T
    cell, corner = i + 4 * j, i // 2 + 2 * (j // 2)
    if len(np.unique(cell[good])) < 14:
        return False
    for k in range(4):
        part = corner == k
        if (
            len(np.unique(cell[part & good])) < 3
            or abs(np.median(residual[part])) > 0.19
        ):
            return False
    return True


def surface_masks(triangles, xy, height):
    """Find connected roof surfaces, keeping narrow end triangles local."""
    while len(triangles):
        # At a short hip crest a sliver can be just inches wide.
        # Start with the largest triangle so its narrow neighbor is
        # tested over its own extent, never extrapolated across the roof.
        a, b, c = triangles.transpose(1, 0, 2)
        normals = np.cross(b - a, c - a)
        i = np.argmax(abs(normals[:, 2]))
        gradient = -normals[i, :2] / normals[i, 2]
        expected = a[i, 2] + (triangles[:, :, :2] - a[i, :2]) @ gradient
        same = np.max(abs(expected - triangles[:, :, 2]), axis=1) < 0.01
        faces = geo.polygons(triangles[same, :, :2])
        z = a[i, 2] + (xy - a[i, :2]) @ gradient
        # Two wings can lie in the same plane. A well sampled wing should
        # never supply the returns for a different, disconnected wing.
        for region in geo.get_parts(geo.union_all(faces)):
            yield geo.intersects_xy(region, *xy.T) & (abs(z - height) < 0.01)
        triangles = triangles[~same]


def check_faces(src, dst, indices, xy, height, error, good, train):
    def normal(points):
        a, b, c = points
        return np.cross(b - a, c - a)

    roofs = []
    triangles = dst[indices]
    for before, after in zip(src[indices], triangles, strict=True):
        old = normal(before)
        n = normal(after)
        if before[:, 2].max() <= 0.5:
            continue
        # A vertical gable end can consist entirely of upper vertices.
        if abs(old[2]) <= 0.002 * np.linalg.norm(old):
            if old @ n <= 0 or abs(n[2]) > 0.002 * np.linalg.norm(n):
                return False
            continue
        if old[2] * n[2] <= 0 or np.linalg.norm(n[:2]) > 0.95 * abs(n[2]):
            return False
        roofs.append(after)
    if not roofs:
        return False
    for plane in surface_masks(np.array(roofs), xy, height):
        hits = good & plane
        if (
            hits.sum() < 9
            or min(hits[train].sum(), hits[~train].sum()) < 3
            or np.median(error[plane]) > 0.165
        ):
            return False
    return True


def fit_facets(b, scan, frame, mesh, profile):
    _, (seat, high, vertices, indices), base = frame
    if not b[6] or base != mesh["base"] or not np.isfinite([seat, high, base]).all():
        return
    g = ROOFS["footprint"](b)
    if not g.is_valid or g.area <= 0:
        return
    data = returns(g, scan, b[1], seat)
    if not data:
        return
    q, datum = data
    src = np.array(vertices, dtype=float).reshape(-1, 3)
    src[:, 2] -= base
    tri = np.asarray(indices).reshape(-1, 3)
    roof = src[:, 2] > 0.5
    if not roof.any() or not np.isfinite(src).all() or src[roof, 2].min() < 5:
        return
    dst = src.copy()
    if not move_ridge(dst, profile.get("ridge", [])):
        return
    old = top(src, tri, q[:, :2])
    hit = np.isfinite(old)
    if hit.mean() < 0.94 or hit.sum() < 46:
        return
    q, old = q[hit], old[hit]
    xy, z = q[:, :2], q[:, 2] - seat
    train = np.sum(np.floor(xy / 3), axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    trial = top(dst, tri, xy)
    if not np.isfinite(trial).all():
        return
    center = (src[roof].min(axis=0) + src[roof].max(axis=0)) / 2
    basis = np.column_stack((xy, trial)) - center
    coef = coefficients(basis[train], (z - trial)[train], profile["fit"])
    if coef is None:
        return
    dst[roof, 2] += coef[0] + (dst[roof] - center) @ coef[1:]
    changes = np.rint((dst - src) * 1000).astype(int)
    dst = src + changes / 1000
    if (
        np.max(abs(changes[:, 2])) > 2750
        or dst[roof, 2].min() + seat - max(high, datum, seat) < 4.8
        or dst[:, 2].max() > 21
    ):
        return
    height = top(dst, tri, xy)
    residual = z - height
    error = abs(residual)
    good = error < 0.38
    if not np.isfinite(height).all() or not supported(xy, residual, good, g):
        return
    # Also beat a single vertical adjustment. Otherwise use the simpler
    # height check in grade.py or keep the original mesh.
    shift = np.median((z - old)[train])
    for mask in (train, ~train):
        before, after = abs((z - old)[mask]), error[mask]
        median = np.median(after)
        if (
            median > 0.14
            or good[mask].mean() < 0.85
            or np.median(before) - median < 0.11
            or np.median(abs((z - old - shift)[mask])) - median < 0.04
            or np.quantile(before, 0.9) - np.quantile(after, 0.9) < 0.11
        ):
            return
    if np.mean(q[good, 3] == 6) < 0.3 and (
        np.median(error) > 0.137 or good.mean() < 0.88
    ):
        return
    if not check_faces(src, dst, tri, xy, height, error, good, train):
        return
    facets = [[int(i), *changes[i].tolist()] for i in np.flatnonzero(roof)]
    level = dict(mesh, facets=facets)
    return Survey("mesh", 0, 0, level, xy[good], q, height + seat, ~train)
