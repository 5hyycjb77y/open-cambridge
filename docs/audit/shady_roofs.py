"""Cross sections at Shady Hill School, in feet relative to each City mesh."""
import numpy as np
from roof_sections import ROOT, city_mesh, panels, plane, section, surface

FOLDER = ROOT / "viewer/civic/shady"
SIXTH = [-7030.752, -2313.3418, .9735, .2288]


def sixth(s, t, height, roof, write=False):
    old, faces = city_mesh(6445, SIXTH)
    assert old.shape == (32, 3) and faces.shape == (62, 3)
    x, z, h = s[roof], t[roof], height[roof] - 5.767
    held = x % 6 < 2

    def panel(left, back, right, front, omit_center=False):
        take = ~held & (x > left) & (x < right) & (z > back) & (z < front)
        if omit_center:
            take &= (x < -1) | (x > 18)
        return plane(x, z, h, take)

    # The hip lines meet the long clerestory. Require their ends to meet
    # at a common eave and sill, while keeping all measured plan vertices.
    a = panel(-18, -23.9, 36, -13)
    b = panel(-17, -48, 32, -37, True)
    c = panel(36, -39, 46, -23)
    d = panel(-30, -37, -19, -23)
    eave = np.mean([a @ [8, -12.05, 1], b @ [8, -49.16, 1],
                    c @ [46.87, -31, 1], d @ [-30.47, -31, 1]])
    sill = np.mean([a @ [8, -25.96, 1], b @ [8, -35.58, 1],
                    c @ [33.09, -31, 1], d @ [-16.43, -31, 1]])
    new = old.copy()
    new[[0, 2, 5, 7], 2] = panel(-14, -34, 30, -27) @ [8, -30.64, 1]
    new[[1, 3, 4, 6], 2] = sill
    new[[13, 15, 17, 19, 25, 27, 29, 31], 2] = eave
    new[[8, 10], 2] = a @ [8, 0, 1]
    new[[21, 23], 2] = b @ [8, -53.33, 1]

    # Two shorter monitors above the doors. End each on the underlying
    # roof. The end cheeks and the top use the same four corner points.
    added = []
    for lo, hi, lip, join, fit in [
        (1.13, 15.59, -3.61, -12.52, panel(.9, -11.7, 15.8, -4)),
        (.37, 16.41, -48.72, -38.86, panel(1, -47.6, 15, -41)),
    ]:
        i = len(new)
        u = np.array([lo, hi, hi, lo])
        v = np.array([lip, lip, join, join])
        bottom = surface(new, faces, u, v)
        top = np.array([fit @ [8.35, lip, 1]] * 2 + [fit @ [8.35, join, 1]] * 2)
        if not np.all(top > bottom):
            raise ValueError("Check clerestory meeting line")
        new = np.vstack([new, np.c_[u, v, bottom], np.c_[u, v, top]])
        triangles = [[4, 5, 6], [4, 6, 7]]
        for p in range(4):
            q = (p + 1) % 4
            triangles += [[p, q, q + 4], [p, q + 4, p + 4]]
        if lip < join:
            triangles = [row[::-1] for row in triangles]
        added.extend([[i + a for a in tri] for tri in triangles])
    section(6445, FOLDER / "sixth-roof.json", SIXTH, old, faces, new,
            x, z, h, held, write, add=added)


def pitch(old, faces, x, z, h, held, low, high, minimum, limits):
    """Fit a common change of slope, keeping the hip and valley lines."""
    original = surface(old, faces, x, z)
    main = ~held & (original > low) & (original < high)
    slope = np.polyfit(original[main], h[main], 1)
    for _ in range(4):
        keep = main & (abs(np.polyval(slope, original) - h) < 1)
        slope = np.polyfit(original[keep], h[keep], 1)
    if not (limits[0] < slope[0] < limits[1] and keep.sum() > minimum):
        raise ValueError("Check the Shady Hill roof planes")
    new = old.copy()
    upper = old[:, 2] > low
    new[upper, 2] = np.polyval(slope, old[upper, 2])
    return new


EIGHTH = [-7030.3472, -2378.8606, -.2212, .9752]


def eighth(s, t, height, roof, write=False):
    old, faces = city_mesh(6361, EIGHTH)
    assert old.shape == (89, 3) and faces.shape == (149, 3)
    x, z, h = s[roof], t[roof], height[roof] - 4.8531
    held = x % 6 < 2
    # Roof over the middle school porch. Preserve the two setbacks.
    new = pitch(old, faces, x, z, h, held, 23, 32.3, 2000, (.68, .82))
    # The small rectangular stack stands proud of the slope. Its top
    # has its own cluster of returns, independent of the main fit.
    top = ~held & (x > 36.48) & (x < 40.83) & (z > -24.4) & (z < -19.85)
    assert top.sum() >= 10
    new[[33, 34, 36, 38], 2] = np.median(h[top])
    section(6361, FOLDER / "eighth-roof.json", EIGHTH, old, faces, new,
            x, z, h, held, write)


SEVENTH = [-7007.4746, -2451.2625, .974, .2265]


def seventh(s, t, height, roof, write=False):
    old, faces = city_mesh(6216, SEVENTH)
    assert old.shape == (76, 3) and faces.shape == (134, 3)
    x, z, h = s[roof], t[roof], height[roof] - 4.6653
    held = x % 6 < 2
    new = pitch(old, faces, x, z, h, held, 11, 18.6, 1650, (.79, .9))
    # The little flue and its apron are too narrow for a separate fit.
    # Applying the classroom pitch there would flatten a steep wall.
    new[17:29] = old[17:29]
    # Three windows over the field have a flat cap sitting above the hips.
    cap = ~held & (x > 3) & (x < 12) & (z > -11) & (z < -2)
    assert cap.sum() > 50
    new[[11, 12, 14, 16], 2] = np.median(h[cap])
    section(6216, FOLDER / "seventh-roof.json", SEVENTH, old, faces, new,
            x, z, h, held, write)


FLEX = [-6918.583, -2351.9357, .9767, .2145]


def flex(s, t, height, roof, write=False):
    old, faces = city_mesh(6380, FLEX)
    assert old.shape == (103, 3) and faces.shape == (200, 3)
    x, z, h = s[roof], t[roof], height[roof] - 6.8102
    held = x % 6 < 2
    new = pitch(old, faces, x, z, h, held, 10.5, 17, 3500, (.93, 1.06))
    # The lights over the field have a distinct pitch toward the north.
    light = ~held & (x > 9) & (x < 24) & (z > -23.7) & (z < -17.8)
    assert light.sum() >= 50
    new[[0, 3], 2] = plane(x, z, h, light) @ [15, -17.569, 1]
    section(6380, FOLDER / "flex-roof.json", FLEX, old, faces, new,
            x, z, h, held, write)


def tied_levels(old, faces, x, z, h, held, groups, limit=1.25):
    """Fit one change of elevation per group of linked roof vertices.

    Only training strips contribute. Interpolate the same three vertex
    weights as the City surface. Downweight large residuals from foliage,
    vents and seams. A unit penalty per offset favors the original level.
    """
    basis = np.zeros((len(old), len(groups)))
    for j, group in enumerate(groups):
        basis[group, j] = 1
    assert np.all(basis.sum(axis=1) <= 1)
    x, z, h = x[~held], z[~held], h[~held]
    top = np.full_like(h, -np.inf)
    design = np.zeros((len(h), len(groups)))
    for corners, on_face, level, s, t in panels(old, faces, x, z):
        use = on_face & (level > top)
        top[use] = level[use]
        a, b = s[use], t[use]
        design[use] = np.c_[1 - a - b, a, b] @ basis[corners]
    good = np.isfinite(top)
    design, difference = design[good], (h - top)[good]
    w = np.ones_like(difference)
    prior = np.eye(len(groups))
    for _ in range(10):
        matrix = np.vstack([design * w[:, None], prior])
        target = np.r_[difference * w, np.zeros(len(groups))]
        offsets = np.linalg.lstsq(matrix, target, rcond=None)[0]
        residual = abs(design @ offsets - difference)
        w = np.sqrt(.16 / np.maximum(residual, .16))
    if (w @ design).min() < 12 or max(abs(offsets)) > limit:
        raise ValueError("Review the heights and support for each roof level")
    new = old.copy()
    new[:, 2] += basis @ offsets
    return new


CLASSROOM = [-6963.031, -2305.5754, .9768, .2141]


def classroom(s, t, height, roof, write=False):
    old, faces = city_mesh(6443, CLASSROOM)
    assert old.shape == (57, 3) and faces.shape == (97, 3)
    x, z, h = s[roof], t[roof], height[roof] - 9.9081
    held = x % 6 < 2
    # Three shared eave heights, the ends of the lower roofs and the
    # linked shoulders and peaks of the three short roof monitors.
    new = tied_levels(old, faces, x, z, h, held, [
        [39, 42], [28, 30], [22, 23, 26, 27, 32, 37, 44, 49],
        [38, 43], [50, 51], [53, 54, 55, 56],
        [0, 1, 3, 5, 6, 7, 9, 11, 12, 13, 15, 17, 52],
        [18, 19, 20, 21, 24, 25],
    ])
    # These sill points belong to vertical faces. Carry the slope
    # under each monitor through to its front rather than fitting air.
    sill = [2, 4, 8, 10, 14, 16]
    new[sill, 2] = np.interp(old[sill, 1], old[[53, 23], 1], new[[53, 23], 2])
    section(6443, FOLDER / "classroom-roof.json", CLASSROOM, old, faces, new,
            x, z, h, held, write)
