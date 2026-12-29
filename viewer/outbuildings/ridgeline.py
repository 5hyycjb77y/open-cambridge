"""Fit new folds to an existing solid without changing its wall positions."""

import numpy as np
import shapely as geo
from facets import supported
from grade import Survey, city_surface, returns
from slopes import fit_sides, limits, missed_strip


def wall_feet(vertices, triangles):
    """Follow lower wall edges in the solid, including a wall split in two."""
    bottom = np.flatnonzero(vertices[:, 2] <= 0.5)
    if not 3 <= len(bottom) <= 16 or np.ptp(vertices[bottom, 2]) > 0.0001:
        return
    links = {int(i): set() for i in bottom}
    for face in triangles:
        feet = [int(i) for i in face if i in links]
        if len(feet) == 2:
            a, b = feet
            links[a].add(b)
            links[b].add(a)
    if any(len(neighbors) != 2 for neighbors in links.values()):
        return
    ring = [min(links)]
    while len(ring) < len(links):
        following = links[ring[-1]].difference(ring)
        if not following:
            return
        ring.append(min(following))
    if ring[0] not in links[ring[-1]]:
        return
    outline = geo.Polygon(vertices[ring, :2])
    if not outline.is_valid or not 32 <= outline.area <= 1480:
        return
    if outline.exterior.is_ccw:
        ring = ring[:1] + ring[:0:-1]
    return ring, outline


def fit_ridgeline(b, scan, frame, mesh, reading):
    """When a crease is missing or misplaced, retain the actual lower loop.

    A detached structure can have two different outlines in Walk. The
    footprint layer and the wall feet of its City solid can be several
    feet apart. Sample and test the exact surface that Walk will show.
    """
    _, (seat, high, vertices, indices), base = frame
    if b[2] != "OUTBLDG" or not b[6] or base != mesh["base"]:
        return
    src = np.asarray(vertices, dtype=float).reshape(-1, 3).copy()
    src[:, 2] -= base
    boundary = wall_feet(src, np.asarray(indices).reshape(-1, 3))
    if not boundary:
        return
    feet, outline = boundary
    peak = float(src[:, 2].max())
    sample = returns(outline, scan, peak, seat)
    if not sample:
        return
    q, datum = sample
    xy, z = q[:, :2], q[:, 2] - seat
    train = np.floor(xy / 3).sum(axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    old = city_surface(frame, xy)
    if not np.isfinite(old).all():
        return
    ring = src[feet, :2]
    center = (ring.max(axis=0) + ring.min(axis=0)) / 2
    local = xy - center
    form = reading["form"]
    slopes = fit_sides(ring - center, local[train], z[train], form, reading)
    if slopes is None:
        return
    values = np.rint(slopes * 100000).astype(int)
    slopes = values / 100000
    low, top = limits(ring - center, slopes)
    if (
        low + seat - max(seat, high, datum) < 4.8
        or top - low < 0.5
        or top > 21
        or abs(top - peak) > 2.75
        or np.max(np.linalg.norm(slopes[:, :2], axis=1)) > 0.94
    ):
        return
    sides = local @ slopes[:, :2].T + slopes[:, 2]
    prediction = sides.min(axis=1)
    residual = z - prediction
    error = abs(residual)
    good = error < 0.34
    if not supported(xy, residual, good, outline) or missed_strip(xy, residual):
        return
    # Require a gain over moving the entire old roof up or down. The
    # offset baseline uses only fitting cells, even on the second pass.
    shift = np.median((z - old)[train])
    for mask in (train, ~train):
        before, after = abs((z - old)[mask]), error[mask]
        median = np.median(after)
        if (
            median > 0.14
            or good[mask].mean() < 0.85
            or np.median(before) - median < 0.11
            or np.quantile(before, 0.9) - np.quantile(after, 0.9) < 0.11
            or np.median(abs((z - old - shift)[mask])) - median < 0.04
            or np.median(abs(z[mask] - np.median(z[mask]))) - median < 0.05
        ):
            return
    faces = sides.argmin(axis=1)
    for i in range(len(slopes)):
        segment = faces == i
        hits = good & segment
        if (
            hits.sum() < 9
            or min(hits[train].sum(), hits[~train].sum()) < 3
            or good[segment].mean() < 0.8
            or np.median(error[segment]) > 0.16
        ):
            return
    level = dict(
        mesh,
        feet=feet,
        form=form,
        peak=round(float(top), 4),
        eave=round(float(low), 4),
        planes=values.tolist(),
    )
    return Survey("mesh", 0, 0, level, xy[good], q, prediction + seat, ~train)
