"""Profiles with an observed change of pitch or a separate lower roof."""

import itertools

import numpy as np
import shapely as geo
from facets import supported
from fit import rotation
from grade import ROOFS, Survey, returns
from scipy.optimize import least_squares
from slopes import missed_strip, plane


def section_values(uv, folds, run, tilt):
    """Continuous piecewise slopes, optional common fall along the ridge."""
    x, y = uv.T if run else uv.T[::-1]
    return np.column_stack(
        (
            np.ones(len(uv)),
            x,
            *[np.maximum(0, x - cut) for cut in folds],
            *([y] if tilt else []),
        )
    )


def outlines(outline, reading):
    """Follow the footprint's return when a wing covers only part of an end."""
    if "corners" in reading:
        ring = geo.get_coordinates(outline.exterior)
        i, j = reading["corners"]
        annex = geo.Polygon(ring[i : j + 1])
    elif "step" in reading:
        _a, b, c, d = outline.bounds
        edge = reading["returnAt"]
        step = reading["step"]
        p, q = geo.get_coordinates(outline.exterior)[edge : edge + 2]
        cut = geo.Polygon(
            [
                (step, b - 1),
                (c + 1, b - 1),
                (c + 1, d + 1),
                (q[0], d + 1),
                q,
                p,
                (step, p[1]),
            ]
        )
        return geo.difference(outline, cut, grid_size=1e-8), geo.intersection(
            outline, cut, grid_size=1e-8
        )
    else:
        return outline, None
    return outline.difference(annex), annex


def end_pitches(annex, uv, z, train, front):
    """One common fall and eave for both short returns on a hipped wing."""
    _, left, _, right = annex.bounds
    span = np.minimum(uv[:, 1] - left, right - uv[:, 1])
    side = np.c_[span, np.ones(len(span))]
    gradient, base = least_squares(
        lambda v: (np.minimum(front, side @ v) - z)[train],
        [0.5, np.min(front)],
        loss="soft_l1",
        f_scale=0.05,
    ).x
    if not 0.15 < gradient < 0.94:
        return
    caps = np.array(
        [[0, gradient, base - gradient * left], [0, -gradient, base + gradient * right]]
    )
    heights = uv @ caps[:, :2].T + caps[:, 2]
    for i in range(2):
        hits = heights[:, i] < np.minimum(front, heights[:, 1 - i]) - 0.02
        fits = hits & (abs(heights[:, i] - z) < 0.34)
        if fits[train].sum() < 2 or fits[~train].sum() < 1 or fits.sum() < 4:
            return
    return caps


def panels(core, annex, folds, run, wing):
    """Clip the main roof at each measured fold. Intersect any end hips."""
    a, b, c, d = core.bounds
    limits = [(a if run else b) - 1, *folds, (c if run else d) + 1]
    cells = []

    def add(p, i):
        for g in geo.get_parts(geo.orient_polygons(p, exterior_cw=True)):
            if g.area > 1e-6:
                cells.append((geo.get_coordinates(g.exterior)[:-1], i))

    for l, r in itertools.pairwise(limits):
        strip = geo.box(l, b - 1, r, d + 1) if run else geo.box(a - 1, l, c + 1, r)
        add(core.intersection(strip), None)
    if annex:
        for i, f in enumerate(wing):
            part = annex
            # The wing planes form a lower envelope. Cut along the
            # equality line of each pair toward the lower half-plane.
            points = geo.get_coordinates(annex.exterior)[:-1]
            for j, g in enumerate(wing):
                if i == j:
                    continue
                x, y, z = f - g
                k = np.hypot(x, y)
                u = np.array([x, y]) / k
                v = np.array([-y, x]) / k
                foot = -z / k * u
                size = np.linalg.norm(points - foot, axis=1).max() + 1
                clip = geo.Polygon(foot + size * np.array([v, -v, -v - u, v - u]))
                part = part.intersection(clip)
            add(part, i)
    return cells


def outline_points(cells):
    """Insert matching vertices along both sides of the wall between roofs."""
    corners = np.concatenate([uv for uv, _ in cells])
    for uv, i in cells:
        points = []
        for p, q in zip(uv, np.roll(uv, -1, axis=0)):
            delta = q - p
            square = delta @ delta
            if square < 1e-12:
                continue
            dist = (corners - p) @ delta / square
            on = np.linalg.norm(corners - p - dist[:, None] * delta, axis=1) < 1e-7
            fractions = np.unique(
                np.round(dist[on & (dist > 1e-7) & (dist < 1 - 1e-7)], 10)
            )
            points.append(p)
            points.extend(p + t * delta for t in fractions)
        yield np.array(points), i


def fit_folds(b, scan, frame, form, reading):
    if b[2] != "OUTBLDG" or b[6] or len(b[3]) != 1 or len(b[3][0]) != 1:
        return
    annexes = int("step" in reading) + int("corners" in reading)
    if (
        form not in {"gambrel", "extended gable", "stepped"}
        or annexes != int(form == "stepped")
        or ("step" in reading) != ("returnAt" in reading)
        or ("hip" in reading and not annexes)
    ):
        return
    g = ROOFS["footprint"](b)
    if not g.is_valid or not 32 <= g.area <= 1480:
        return
    _, (seat, high, _, _), _ = frame
    sample = returns(g, scan, b[1], seat)
    if not sample:
        return
    q, datum = sample
    folds = reading["breaks"]
    run = reading.get("run", False)
    tilt = reading.get("tilt", False)

    if (
        len(folds) != {"gambrel": 3, "extended gable": 2, "stepped": 1}[form]
        or not np.isfinite(folds).all()
        or np.any(np.diff(folds) < 0.5)
    ):
        return
    axes = rotation(reading["axis"])
    ring = np.asarray(b[3][0][0]).reshape(-1, 2) / 10
    bounds = ring @ axes.T
    center = (bounds.min(axis=0) + bounds.max(axis=0)) / 2
    outline = geo.Polygon(bounds - center)
    if "returnAt" in reading and not 0 <= reading["returnAt"] < len(ring):
        return
    if "corners" in reading:
        i, j = reading["corners"]
        if i < 0 or j < i + 2 or j >= len(ring):
            return

    def local(points):
        return points[:, :2] @ axes.T - center

    uv = local(q)
    xy = q[:, :2]
    z = q[:, 2] - seat
    train = np.floor(xy / 3).sum(axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    core, annex = outlines(outline, reading)
    if annexes and (
        core.is_empty
        or annex.is_empty
        or not core.is_valid
        or not annex.is_valid
        or abs(core.area + annex.area - outline.area) > 0.00001
    ):
        return
    wing = geo.contains_xy(annex, *uv.T) if annex else np.zeros(len(uv), bool)
    matrix = section_values(uv, folds, run, tilt)
    choose = train & ~wing
    m = matrix[choose]
    target = z[choose]
    guess, _, rank, _ = np.linalg.lstsq(m, target, rcond=None)
    if rank < len(guess):
        return
    fit = least_squares(lambda c: m @ c - target, guess, loss="soft_l1", f_scale=0.069)
    if not fit.success:
        return
    c = fit.x
    slopes = np.cumsum(c[1 : 2 + len(folds)])
    if np.max(np.hypot(slopes, c[-1] if tilt else 0)) > 0.94:
        return
    prediction = matrix @ c
    planes = None
    if annex:
        # The last few feet of the small annex need a closer inset. Do
        # not add these points to the 1.2 foot interior control samples.
        extra = (scan[:, 4] == scan[:, 5]) & (scan[:, 3] >= 1) & (scan[:, 3] <= 6)
        extra &= (scan[:, 2] >= datum + 3.5) & (scan[:, 2] < datum + b[1] + 4.5)
        extra &= geo.contains_xy(g.buffer(-0.35), *scan[:, :2].T)
        side = scan[extra]
        side = side[geo.contains_xy(annex.buffer(-0.11), *local(side).T)]
        su = local(side)
        side_train = np.floor(side[:, :2] / 3).sum(axis=1) % 2 == 0
        selected = side_train.copy()
        if "hip" in reading:
            _, left, _, right = annex.bounds
            selected &= np.minimum(su[:, 1] - left, right - su[:, 1]) > reading["hip"]
        axis = None if reading.get("crossfall") else np.array([1.0, 0.0])
        f = plane(su[selected], side[selected, 2] - seat, axis)
        if f is None or np.linalg.norm(f[:2]) > 0.94:
            return
        planes = f[None, :]
        if "hip" in reading:
            caps = end_pitches(
                annex, su, side[:, 2] - seat, side_train, su @ f[:2] + f[2]
            )
            if caps is None:
                return
            planes = np.vstack((planes, caps))

        def wing_height(xy):
            return (xy @ planes[:, :2].T + planes[:, 2]).min(axis=1)

        errors = abs(side[:, 2] - seat - wing_height(su))
        for mask in (side_train, ~side_train):
            local_errors = errors[mask]
            if (
                len(local_errors) < 5
                or np.median(local_errors) > 0.165
                or np.mean(local_errors < 0.34) < 0.7
            ):
                return
        prediction[wing] = wing_height(uv[wing])
    residual = z - prediction
    e = abs(residual)
    good = e < 0.34
    if not supported(xy, residual, good, g) or missed_strip(xy, residual):
        return
    for mask in (train, ~train):
        old = abs(z[mask] - b[1])
        new = e[mask]
        if (
            np.median(new) > 0.14
            or good[mask].mean() < 0.88
            or np.median(old) - np.median(new) < 0.1
            or np.quantile(old, 0.9) < np.quantile(new, 0.9)
        ):
            return
    groups = np.searchsorted(folds, uv[:, 0 if run else 1])
    groups[wing] = len(folds) + 1
    for j in range(len(folds) + 1 + (annex is not None)):
        group = groups == j
        ok = group & good
        if (
            min(ok[train].sum(), ok[~train].sum()) < 3
            or good[group].mean() < 0.8
            or np.median(e[group]) > 0.16
        ):
            return

    parts = []
    for coords, i in outline_points(panels(core, annex, folds, run, planes)):
        if i is None:
            h = section_values(coords, folds, run, tilt) @ c
        else:
            h = coords @ planes[i, :2] + planes[i, 2]
        absolute = (coords + center) @ axes
        parts.append(np.rint(np.c_[absolute, h] * 1e5).astype(int).tolist())
    heights = [p[2] / 100000 for part in parts for p in part]
    low, top = min(heights), max(heights)
    if (
        low + seat - max(seat, high, datum) < 4.8
        or top - low < 0.5
        or top > 21
        or abs(top - b[1]) > 2.75
    ):
        return
    level = {
        "original": b[1],
        "ring": b[3][0][0],
        "peak": top,
        "eave": low,
        "profile": form,
        "sections": parts,
    }
    return Survey(
        form, 0, round((top - low) * 20), level, xy[good], q, prediction + seat, ~train
    )
