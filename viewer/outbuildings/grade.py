"""Fit a detached roof relative to the base at which Walk displays it.

Use alternating three-foot squares to fit and check each surface. Work in
local survey feet. The ordinary fit checks a City mesh without changing it.
An individual reading can also test one vertical offset of its roof.
"""

from dataclasses import dataclass

import numpy as np
import shapely as geo
from fit import pitches, rectangle, robust_line, rotation
from roof_fit import top
from scan_yards import ROOFS


@dataclass
class Survey:
    form: str
    angle: int
    rise: int
    level: list | dict | None
    samples: np.ndarray
    points: np.ndarray
    prediction: np.ndarray
    test: np.ndarray

    def check(self, original, drawing):
        """Compare to the actual rounded triangles emitted by Walk."""
        _, (seat, _, vertices, indices), base = drawing
        v = np.asarray(vertices).reshape(-1, 3)
        f = np.asarray(indices).reshape(-1, 3)
        rendered = top(v, f, self.points[:, :2]) + seat - base
        if not np.allclose(rendered, self.prediction, rtol=0, atol=0.001):
            raise ValueError("Roof facets disagree with the survey")
        if not (self.rise or self.level):
            return
        measured = self.points[self.test, 2]
        if self.form == "mesh":
            original = city_surface(original, self.points[self.test, :2])
        return [
            np.median(abs(measured - seat - original)),
            np.median(abs(measured - rendered[self.test])),
        ]


def city_surface(frame, xy):
    _, (_, _, vertices, indices), base = frame
    v = np.asarray(vertices).reshape(-1, 3)
    f = np.asarray(indices).reshape(-1, 3)
    return top(v, f, xy) - base


def across(g, angle, xy):
    uv = geo.get_coordinates(g.exterior) @ rotation(angle).T
    half = np.ptp(uv, axis=0) / 2
    u, v = (xy @ rotation(angle).T - uv.min(axis=0) - half).T
    return u, v, half


def ridge_run(v, half_width, shift):
    """From zero at the ridge to one at either eave."""
    return abs(v - shift) / (half_width - np.sign(v - shift) * shift)


def fit_planes(g, axis, xy, z, peak):
    def scatter(x):
        return np.median(abs(x - np.median(x)))

    # Start with one level. The usual centered roofs have fewer parameters
    # than an offset ridge, so try them first.
    flat = scatter(z)
    limit = min(0.67 * flat, flat - 0.08)
    answer = ("flat", 0, 0, 0)
    for form, angle, rise, levels in pitches(g, xy, z, peak + 2.75, axis):
        error = scatter(z - levels)
        if error < limit:
            limit = error
            answer = form, angle, rise, 0

    # One side of a gable can be longer. Require a further improvement
    # of nearly half an inch with both eaves still at the same height.
    limit -= 0.036
    for angle in (axis, axis + 15708):
        _, v, half = across(g, angle, xy)
        for distance in (-20, -12, -6, 6, 12, 20):
            shift = distance / 20
            if abs(shift) > 0.2 * half[1]:
                continue
            x = -ridge_run(v, half[1], shift)
            rise = round(20 * robust_line(x, z))
            if not 0.7 <= rise / 20 <= 0.94 * (half[1] - abs(shift)):
                continue
            error = scatter(z - x * rise / 20)
            if error < limit:
                limit = error
                answer = "gable", angle, rise, distance
    return answer


def relative(g, xy, form, angle, rise, distance):
    u, v, half = across(g, angle, xy)
    if form == "gable":
        return -ridge_run(v, half[1], distance / 20) * rise / 20
    if form == "hip":
        run = np.maximum(abs(v), abs(u) - (half[0] - half[1]))
        return -run / half[1] * rise / 20
    if form == "shed":
        return (np.sign(rise) * v / half[1] - 1) * abs(rise) / 40
    return np.zeros(len(xy))


def returns(g, scan, peak, seat, *, inset=1.2):
    ground = scan[scan[:, 3] == 2]
    ground = ground[geo.contains_xy(g.buffer(8), *ground[:, :2].T)]
    if len(ground) < 22:
        return
    datum = np.median(ground[:, 2])
    if abs(datum - seat) > 2:
        return
    inside = geo.contains_xy(g.buffer(-inset), *scan[:, :2].T)
    # Include low returns in the gap test before dropping any outliers.
    valid = (scan[:, 4] == scan[:, 5]) & (scan[:, 3] >= 1) & (scan[:, 3] <= 6)
    q = scan[inside & valid]
    if not len(q) or np.mean(q[:, 2] < datum + 3.5) > 0.035:
        return
    z = q[:, 2] - datum
    q = q[(z >= 3.5) & (z < peak + 4.5)]
    if len(q) >= max(46, 0.3 * g.area):
        return q, datum


def move_eaves(b, scan, frame, reading):
    """Test a single offset of an existing roof, including nonrectangular ones."""
    _, (seat, high, vertices, _), base = frame
    if not b[6] or base != reading["base"] or not np.isfinite([base, seat, high]).all():
        return
    g = ROOFS["footprint"](b)
    if not g.is_valid or g.area <= 0:
        return
    sample = returns(g, scan, b[1], seat)
    if not sample:
        return
    q, datum = sample
    surface = city_surface(frame, q[:, :2])
    hit = np.isfinite(surface)
    if hit.mean() < 0.94 or hit.sum() < 46:
        return
    q, surface = q[hit], surface[hit]
    xy = q[:, :2]
    train = np.sum(np.floor(xy / 3), axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    diff = q[:, 2] - seat - surface
    offset = round(20 * np.median(diff[train]))
    if not 9 <= abs(offset) <= 55:
        return
    shift = offset / 20
    z = np.asarray(vertices)[2::3] - base
    if not np.isfinite(z).all() or not np.any(z > 0.5):
        return
    eave = z[z > 0.5].min()
    if (
        eave < 5
        or eave + shift + seat - max(high, datum, seat) < 4.8
        or z.max() + shift > 21
    ):
        return
    error = abs(diff - shift)
    good = error < 0.5
    for subset in (train, ~train):
        old = abs(diff[subset])
        new = error[subset]
        if (
            np.median(new) > 0.25
            or good[subset].mean() < 0.83
            or np.median(old) - np.median(new) < 0.25
            or np.quantile(old, 0.9) - np.quantile(new, 0.9) < 0.15
        ):
            return
    if np.mean(q[good, 3] == 6) < 0.3 and (
        np.median(error) > 0.137 or good.mean() < 0.88
    ):
        return

    # A different offset at one end could mean the pitch is wrong.
    # Check all four quarters including returns outside the inlier set.
    bounds = g.envelope if g.equals(g.envelope) else g.minimum_rotated_rectangle
    p = geo.get_coordinates(bounds.exterior)
    axes = np.diff(p[:3], axis=0)
    uv = (xy - p[0]) @ (axes / np.sum(axes**2, axis=1)[:, None]).T
    i, j = np.clip(np.floor(uv * 4).astype(int), 0, 3).T
    bins = np.bincount(i[good] + j[good] * 4, minlength=16)
    if np.count_nonzero(bins) < 14:
        return
    for k in range(4):
        quarter = i // 2 + 2 * (j // 2) == k
        if len(np.unique((i + 4 * j)[quarter & good])) < 3:
            return
        if abs(np.median(diff[quarter]) - shift) > 0.25:
            return
    level = dict(reading, offset=offset)
    return Survey("mesh", 0, 0, level, xy[good], q, surface + seat + shift, ~train)


def fit_at_grade(b, scan, frame):
    g = ROOFS["footprint"](b)
    bounds = rectangle(g)
    if not bounds:
        return
    axis, center, half = bounds
    _, (seat, high, _, _), _ = frame
    peak = b[1]
    sample = returns(g, scan, peak, seat)
    if not sample:
        return
    q, datum = sample
    fixed = bool(b[6])
    if fixed:
        surface = city_surface(frame, q[:, :2])
        hit = np.isfinite(surface)
        if hit.mean() < 0.94 or hit.sum() < 46:
            return
        surface, q = surface[hit], q[hit]

    xy, z = q[:, :2], q[:, 2] - seat
    train = np.sum(np.floor(xy / 3), axis=1) % 2 == 0
    if min(train.sum(), (~train).sum()) < 18:
        return
    level = None
    if fixed:
        # A small constant datum difference is allowed when checking the
        # shape of an existing roof. Do not apply it to the City's mesh.
        form, angle, rise, distance = "mesh", 0, 0, 0
        bias = np.median(z[train] - surface[train])
        if abs(bias) > 0.84:
            return
        error = abs(z - surface - bias)
        good = error < 0.5
    else:
        fit = fit_planes(g, axis, xy[train], z[train], peak)
        form, angle, rise, distance = fit
        drop = relative(g, xy, *fit)
        height = round(20 * np.median(z[train] - drop[train])) / 20
        if abs(height - peak) < 0.17:
            height = peak
        if abs(height - peak) > 2.75 or height > 21:
            return
        eave = height - abs(rise) / 20 + seat
        if eave - high < 4.8 or eave - datum < 4.7 or height - abs(rise) / 20 < 4.8:
            return
        # A gable can keep the recorded peak and still need the two
        # sloping shadow lines. Give every new pitch the same guard.
        if rise or height != peak:
            level = [round(peak * 20), round(height * 20), distance]
        surface = height + drop
        error = abs(z - surface)
        good = error < 0.34

    for subset in (train, ~train):
        residual = error[subset]
        if (
            np.median(residual) > (0.25 if fixed else 0.157)
            or good[subset].mean() < 0.83
        ):
            return
        if not fixed and (level or rise):
            heights = z[subset]
            old = abs(heights - peak)
            if np.median(old) - np.median(residual) < 0.11 or np.quantile(
                old, 0.9
            ) < np.quantile(residual, 0.9):
                return
            if (
                rise
                and np.median(abs(heights - np.median(heights)))
                < np.median(residual) + 0.05
            ):
                return

    # A group of returns from a tree or just one side must not supply a
    # roof. Require support across the footprint and on both end hips.
    if np.mean(q[good, 3] == 6) < 0.3 and (
        np.median(error) > 0.137 or good.mean() < 0.88
    ):
        return
    local = (xy[good] @ rotation(axis).T - center) / half
    cells = np.clip(np.floor((local + 1) * 2), 0, 3).astype(int)
    seen = np.bincount(cells[:, 0] + 4 * cells[:, 1], minlength=16).reshape(4, 4) > 0
    if seen.mean() < 0.875 or np.any(seen.reshape(2, 2, 2, 2).sum(axis=(1, 3)) < 3):
        return
    if form in ("hip", "gable"):
        u, v, span = across(g, angle, xy)
        side = v - distance / 20
        if min(np.sum(good & (side < -0.2)), np.sum(good & (side > 0.2))) < 0.22 * len(
            q
        ):
            return
        if form == "hip":
            ends = abs(v) + span[0] - span[1] + 0.15
            if min(np.sum(good & (u > ends)), np.sum(good & (-u > ends))) < 6:
                return
    return Survey(form, angle, rise, level, xy[good], q, surface + seat, ~train)
