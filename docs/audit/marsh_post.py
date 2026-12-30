"""Marsh Post, in feet along the parking-facing eave of 383-4."""
import numpy as np

from roof_sections import ROOT, city_mesh, plane, section, tied_levels

WALL = [-5760.8537, -2565.201, .4972, -.8676]
BASE = 6.34687
FILE = ROOT / "viewer/civic/marsh-roof.json"


def check(s, t, height, roof, write=False):
    old, faces = city_mesh(6069, WALL)
    assert old.shape == (40, 3) and faces.shape == (76, 3)
    levels = height - BASE
    x, z, h = s[roof], t[roof], levels[roof]
    held = x % 6 < 2
    new = tied_levels(old, faces, x, z, h, held, [
        [22, 33], [1, 5, 8, 32], [25, 28],
        [2, 3, 9, 12, 16, 21, 23, 29], [30, 39], [11, 20],
    ])

    # Two separate strips of brick beneath the eave. The porch sits
    # between them. Keep the outer edge of the slate in its original plan.
    strip = (levels > 2) & (levels < 8) & (abs(t + 1.2) < .62)
    left = strip & (s > -33) & (s < -8)
    right = strip & (s > .4) & (s < 46)
    assert left.sum() >= 30 and right.sum() >= 70
    assert abs(np.median(t[left]) - np.median(t[right])) < .12
    back = np.median(t[left | right])
    front = new[36, 1]

    # The normal footprint inset misses most of the small gable.
    # Use a separate strip on its roof, still holding out the same
    # two of each six feet. Fit just one pitch mirrored at the ridge.
    axis = (old[14, 0] + old[15, 0]) / 2
    porch = ((s > -6.65) & (s < -.24) & (t > .2) & (t < 4.35)
             & (levels > 7.9) & (levels < 9.9) & (s % 6 >= 2))
    pitch, run, top = plane(abs(s - axis), t, levels, porch)
    assert -.23 < pitch < -.04 and -.22 < run < .03
    new[[10, 13, 14, 15, 17, 18], 1] = back
    for k in (14, 15, 36, 38):
        new[k, 2] = top + run * new[k, 1] + pitch * abs(new[k, 0] - axis)
    corners = new[[12, 16]].copy()
    corners[:, 1] = back
    corners[:, 2] = new[12, 2] + back / new[11, 1] * (new[11, 2] - new[12, 2])
    new = np.vstack([new, corners, [axis, back, top + run * back],
                     [axis, front, top + run * front]])
    # Split the end walls from the main roof and give the porch
    # its own ridge. The entry recess is an Illustrated detail.
    remap = {12: 40, 16: 41}
    remove = [10, 12, 13, 15, 16, 18]
    add = [[int(remap.get(i, i)) for i in tri] for tri in faces[remove]]
    remove += [60, 61]
    add += [[42, 14, 36], [43, 42, 36], [15, 42, 43], [38, 15, 43], [36, 38, 43]]
    section(6069, FILE, WALL, old, faces, new, x, z, h, held, write, remove, add)


def grove(s, t, z, cls):
    """Check the illustrated trees against the vegetation clusters on the lawn."""
    X, Y, u, v = WALL
    x, y = X + u*s + v*t, Y + v*s - u*t
    lawn = (cls >= 3) & (cls <= 5) & (s > -6) & (s < 48) & (t > 1) & (t < 43)
    # Separate low foliage from the mapped wood fence and parked cars.
    # These are estimated centres of foliage, not surveyed trees.
    centers = []
    for a, b, count in ((11, 19.8, 9), (24.5, 26.4, 5), (37.2, 30.4, 9)):
        low = lawn & (np.hypot(s-a, t-b) < 3) & (z > 9.35) & (z < 13.35)
        assert low.sum() == count
        centers.append(np.round(np.median(np.c_[x[low], y[low]], axis=0), 1))
    assert np.array_equal(centers, [[-5772.4, -2584.9], [-5771.5, -2599.3], [-5768.3, -2612.5]])

    radius = np.stack([np.hypot(x-a, y-b) for a, b in centers])
    own = radius.argmin(axis=0)
    checks = [
        [22, 10, 27, 30, 27, 26, 31, 27, 14, 19, 20, 20, 18, 17, 15, 13],
        [19, 8, 17, 18, 14, 25, 18, 20, 12, 13, 19, 20, 17, 17, 16, 15],
        [18, 9, 8, 12, 13, 17, 24, 21, 3, 0, 9, 20, 19, 14, 10, 7],
    ]
    for j, (a, b) in enumerate(centers):
        base = np.median(z[(cls == 2) & (radius[j] < 10)])
        hit = lawn & (z >= base + 6) & (z < base + 30) & (own == j) & (radius[j] < 17)
        assert hit.sum() == [788, 341, 154][j]
        h = z[hit] - base
        r = radius[j, hit]
        # For an empty sector retain the viewer's usual minimum reach.
        sector = ((np.arctan2(y[hit]-b, x[hit]-a)*4/np.pi + .5)//1) % 8
        top, bottom = np.percentile(h, [99.5, 8])
        reach = [np.percentile(r[sector == k], 92) if (sector == k).any() else 0 for k in range(8)]
        bins = np.linspace(bottom, top, 7)
        slices = [r[(h >= l) & (h <= u)] for l, u in zip(bins, bins[1:])]
        widths = np.array([np.percentile(q, 85) if len(q) > 5 else 0 for q in slices])
        profile = [top, bottom, *(2*p for p in reach), *(20*widths/widths.max())]
        assert np.rint(profile).tolist() == checks[j]
