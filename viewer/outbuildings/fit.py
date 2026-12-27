"""Check a small roof against the scan. Units are local survey feet.

Keep every supplied City mesh. Only fit pitches to a simple extrusion.
The footprint and its recorded peak are fixed. Fit the relative roof
heights, not the absolute elevation of a surrounding driveway.
"""

import math
from dataclasses import dataclass

import numpy as np
import shapely as geo
from scan_yards import ROOFS

# isort: split
from roof_fit import top


@dataclass
class Reading:
    form: str
    angle: int
    rise: int
    samples: np.ndarray
    error: float
    bias: float
    flat_error: float
    coverage: float
    classified: float
    returns: np.ndarray


def rectangle(g):
    """Minimum bounding rectangle with its long axis first."""
    if g.geom_type != "Polygon" or g.area < 32 or g.area > 1480:
        return
    ring = geo.get_coordinates(g.exterior)
    best = math.inf
    for x, y in np.diff(ring, axis=0):
        length = math.hypot(x, y)
        if length < 1:
            continue
        basis = np.array([[x, y], [-y, x]]) / length
        span = np.ptp(ring @ basis.T, axis=0)
        area = span.prod()
        if area < best - 0.01:
            best = area
            direction = basis[np.argmax(span)]
    if g.area < best * 0.946:
        return
    angle = round(math.atan2(direction[1], direction[0]) * 10000)
    basis = rotation(angle)
    uv = ring @ basis.T
    half = np.ptp(uv, axis=0) / 2
    if half.min() < 2.5 or half.max() > 23:
        return
    return angle, uv.min(axis=0) + half, half


def rotation(angle):
    c, s = math.cos(angle / 10000), math.sin(angle / 10000)
    return np.array([[c, s], [-s, c]])


def robust_line(x, y):
    """Trim isolated returns from tree crowns. Refit on the retained support."""
    keep = np.ones(len(y), dtype=bool)
    for _ in range(4):
        u, v = x[keep], y[keep]
        m, n = np.mean(u), np.mean(v)
        d = np.sum((u - m) ** 2)
        if d < 0.01:
            return 0
        slope = np.sum((u - m) * (v - n)) / d
        err = y - slope * x
        err = np.abs(err - np.median(err))
        good = err < max(0.25, 3 * np.median(err))
        if np.array_equal(good, keep):
            break
        keep = good
    return slope


def pitches(g, xy, z, peak, axis):
    # Reproject the final rounded rise and direction, just as the renderer
    # does. A narrow return must not set the ridge on a complex footprint.
    ring = geo.get_coordinates(g.exterior)
    for i in range(2):
        angle = axis + round(i * math.pi * 5000)
        basis = rotation(angle)
        face = ring @ basis.T
        half = np.ptp(face, axis=0) / 2
        u, v = (xy @ basis.T - face.min(axis=0) - half).T
        for form in ("gable", "hip", "shed") if i == 0 else ("gable", "shed"):
            if form == "gable":
                x = -abs(v) / half[1]
            elif form == "hip":
                x = -np.maximum(abs(v), abs(u) - (half[0] - half[1])) / half[1]
            else:
                x = (v / half[1] - 1) / 2
            rise = round(robust_line(x, z) * 20)
            if rise < 0 and form == "shed":
                x = -1 - x
            elif rise < 0:
                continue
            pitch = abs(rise) / 20
            if not 0.65 <= pitch <= min(peak - 4.8, 0.94 * half[1]):
                continue
            if form != "shed" and min(np.sum(v < -0.2), np.sum(v > 0.2)) < 0.21 * len(
                z
            ):
                continue
            yield form, angle, rise, x * pitch


def read(b, p, model=None):
    g = ROOFS["footprint"](b)
    frame = rectangle(g)
    if frame is None:
        return
    angle, center, half = frame
    ground = p[p[:, 3] == 2]
    if len(ground) < 22:
        return
    ground = ground[geo.contains_xy(g.buffer(8), *ground[:, :2].T)]
    if len(ground) < 12:
        return
    datum = np.median(ground[:, 2])
    peak = b[1]
    inside = geo.contains_xy(g.buffer(-0.62), p[:, 0], p[:, 1])
    interior = p[inside & (p[:, 4] == p[:, 5]) & (p[:, 3] >= 1) & (p[:, 3] <= 6)]
    # Do not complete a roof across a yard, a demolished wing or a gap.
    if len(interior) < 30:
        return
    below = interior[:, 2] < datum + 3.25
    if below.mean() > 0.075:
        # Allow a narrow strip of ground at a displaced drip line, only
        # where the inner roof is continuous. A missing half still fails.
        core = geo.contains_xy(g.buffer(-1.35), *interior[:, :2].T)
        if below.mean() > 0.15 or core.mean() < 0.6 or below[core].mean() > 0.035:
            return
    relative = interior[:, 2] - datum
    points = interior[(relative > max(4, peak * 0.39)) & (relative < peak + 2.3)]
    if len(points) < max(0.28 * g.area, 30):
        return
    xy = points[:, :2]
    z = points[:, 2] - datum
    flat = np.median(abs(z - np.median(z)))
    if model is not None:
        v, f, _ = model
        h = top(v, f, xy)
        delta = points[:, 2] - h
        if np.mean(np.isfinite(h)) < 0.92:
            return
        form = "mesh"
        direction = rise = 0
        tolerance = 0.86
    else:
        form, direction, rise, predicted = "flat", 0, 0, np.zeros(len(z))
        best = flat
        for name, az, lift, levels in pitches(g, xy, z, peak, angle):
            r = z - levels
            score = np.median(abs(r - np.median(r)))
            # Require a clear improvement over an extrusion.
            if score < min(best, 0.7 * flat, flat - 0.085):
                best = score
                form, direction, rise, predicted = name, az, lift, levels
        delta = z - (predicted + peak)
        if rise:
            # A good relative fit can still move the roof farther from
            # the laser at the recorded peak. Reject that case, even
            # when fitting a free vertical translation would hide it.
            old = abs(z - peak)
            if np.median(abs(delta)) + 0.12 > np.median(old) or np.quantile(
                abs(delta), 0.9
            ) > np.quantile(old, 0.9):
                return
        tolerance = 0.43
    bias = np.median(delta)
    error = abs(delta - bias)
    good = error < tolerance
    median = np.median(error)
    classified = np.mean(points[good, 3] == 6) if good.any() else 0
    if abs(bias) > 1.85 or median > tolerance * 0.44 or good.mean() < 0.79:
        return
    # Non-building returns alone require a sharply defined surface.
    if classified < 0.4 and (median > 0.13 or np.mean(error < 0.37) < 0.88):
        return
    local = (xy[good] @ rotation(angle).T - center) / half
    cells = np.clip(np.floor((local + 1) * 2), 0, 3).astype(int)
    present = np.bincount(cells[:, 0] + 4 * cells[:, 1], minlength=16).reshape(4, 4) > 0
    if present.mean() < 0.875 or np.any(
        present.reshape(2, 2, 2, 2).sum(axis=(1, 3)) < 3
    ):
        return
    return Reading(
        form,
        direction,
        rise,
        xy[good],
        median,
        bias,
        flat,
        present.mean(),
        classified,
        points[:, :3],
    )
