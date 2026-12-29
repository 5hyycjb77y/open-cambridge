"""Cross sections at Shady Hill School, in feet relative to each City mesh."""
import sys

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


ADMISSIONS = [-6946.8096, -2256.5076, 0.9808, 0.1952]


def admissions(s, t, height, roof, cls, write=False):
    old, faces = city_mesh(6551, ADMISSIONS)
    assert old.shape == (53, 3) and faces.shape == (98, 3)
    x, z, h = s[roof], t[roof], height[roof] - 11.1876
    held = x % 6 < 2
    # Carry the broad level at the back onto the angled wing under the
    # canopy. Keep both east and porch eaves. Move the little hip on top
    # as a unit, and link the lower edge of its south face to the porch ridge.
    new = tied_levels(old, faces, x, z, h, held, [
        [4, 36, 39, 40, 42, 44, 46, 48, 51],
        [3, 13, 14, 20, 28],
        [37, 52],
        [0, 12, 10, 50],
        [1, 2, 7, 8, 5, 6],
    ])
    new, added, under, test = rear_gable(new, faces, s, t, height - 11.1876, cls)
    section(6551, FOLDER / "admissions-roof.json", ADMISSIONS, old, faces, new,
            x, z, h, held, write, add=added)

    # Check the rounded illustration independently on the second sample.
    # Do not mix canopy returns into any building-class statistics.
    check = surface(new, added, s[test], t[test])
    err = abs(check - (height[test] - 11.1876))
    if len(err) < 45 or not np.isfinite(err).all() or np.percentile(err, 90) > .21:
        raise ValueError("Check the small gable under the tree at 501")
    print(f"6551 rear gable, {test.sum()}/{under.sum()} canopy returns held out, "
          f"mean absolute vertical difference {err.mean():.3f} ft, "
          f"90th percentile {np.percentile(err, 90):.3f} ft", file=sys.stderr)


def rear_gable(new, faces, x, z, h, cls):
    """Small north gable visible in the leaf-off City image from 2018."""
    # All points over the high end of the angled wing are classified as
    # vegetation. Test whether the two planes suggested by the aerial
    # continue across the intervening two-foot strips, withheld here.
    u, v = np.cos(np.deg2rad(24)), np.sin(np.deg2rad(24))
    a, d = (x - 13.5)*u + (z + 81)*v, -(x - 13.5)*v + (z + 81)*u
    inside = ((cls == 4) & (d >= .3) & (d < 20.65) & (a >= -5.5)
              & (a < 4.55) & (h > 8) & (h < 16))
    train, test = inside & (d % 6 >= 2), inside & (d % 6 < 2)
    planes = [plane(x, z, h, train & (side*(a + .079*d - .33) > 1.2))
              for side in (-1, 1)]
    difference = planes[0] - planes[1]
    u, v = difference[:2] / np.linalg.norm(difference[:2])
    ridge = (81*difference[1] - difference[2]) / difference[0]
    # Seat all four corners of the gable on the flat attachment.
    across = np.array([-5.49, -5.49, 5.49, 5.49, 0, 0])
    along = np.array([0, 22.2, 22.2, 0, 22.2, 0])
    X, Z = ridge + across*u - along*v, -81 + across*v + along*u
    # A separate check on the branches above this small roof.
    width = (x - ridge)*u + (z + 81)*v
    length = -(x - ridge)*v + (z + 81)*u
    canopy = ((cls >= 3) & (cls <= 5) & (length > 0) & (length < 22.2)
              & (abs(width) < 5.49) & (h > 14.6))
    assert canopy.sum() == 141 and round(h[canopy].min() + 11.1876, 1) == 46.8
    bottom = surface(new, faces, X[:4], Z[:4])
    top = np.minimum(*(X*i + Z*j + k for i, j, k in planes))
    if not np.all(top[:4] > bottom):
        raise ValueError("Check the angled wing at 501")
    shape = np.vstack([new, np.c_[X[:4], Z[:4], bottom], np.c_[X, Z, top]])
    tris = [[4, 5, 8], [8, 9, 4], [9, 8, 6], [6, 7, 9],
            [0, 1, 5], [5, 4, 0], [2, 3, 7], [7, 6, 2],
            [1, 2, 6], [6, 8, 5], [5, 1, 6],
            [0, 4, 9], [9, 7, 3], [3, 0, 9]]
    return shape, (len(new) + np.array(tris)).tolist(), inside, test


GREEN = [-6880.1567, -2226.9216, .9755, .2199]


def green(s, t, height, roof, write=False):
    """Fit the long hall, its east overhang and the high north wing."""
    old, faces = city_mesh(6592, GREEN)
    assert old.shape == (148, 3) and faces.shape == (264, 3)
    x, z, h = s[roof], t[roof], height[roof] - 12.664
    # Oblique check strips cross both long and short eaves.
    held = (x + .721*z) % 6 < 2
    train = ~held

    # At the west step there are overlapping high and low returns.
    # Use the break which puts the fewest points on the wrong side.
    west = train & (z > -56) & (z < -39) & (x > -16) & (x < -8)
    order = np.argsort(x[west])
    values = x[west][order]
    high = h[west][order] > 18
    cost = high.cumsum()[:-1] + (~high)[::-1].cumsum()[::-1][1:]
    left = np.median(((values[:-1] + values[1:])/2)[cost == cost.min()])

    # On the other two sides use the last high return in the strip.
    right = x[train & (z > -56) & (z < -39) & (x > 16) & (x < 26) & (h > 18)].max()
    back = z[train & (z > -62) & (z < -54) & (x > -10) & (x < 19) & (h > 18)].min()
    lip = x[train & (z > -27) & (z < -12) & (x > 104) & (x < 115) & (h > 17)].max()
    assert -14 < left < -12 and 22 < right < 24
    assert -60 < back < -57 and 111 < lip < 113

    # These shifts apply only above the first roof. Retain the end
    # wall underneath the overhang across the east entry.
    base = np.vstack([old, old[[43, 44]]])
    base[[108, 111, 113, 114], 0] = left
    base[[101, 102, 105, 106, 107], 0] = right
    base[[106, 107, 108, 109, 110, 111, 112], 1] = back
    base[[148, 149], 0] = lip
    added = [[43, 148, 149], [149, 44, 43]]
    # Tie the short porch hips to the low wing. Each upper cap moves
    # with its neighbors on the same ridge.
    new = tied_levels(base, np.vstack([faces, added]), x, z, h, held, [
        [58, 80, 84, 88, 90, 92],
        [56, 57, 59, 93, 94, 98, 99, 104, 138, 147, 24, 26, 27, 28, 25, 18, 20, 48, 50, 51, 52, 19, 29],
        [37, 38],
        [95, 97, 120, 122, 123],
        [82, 83, 85, 86, 101, 103, 107, 108, 113, 115, 116, 131, 132],
        [96, 100, 102],
        [36, 140],
        [1, 5, 7, 11, 13, 17, 144],
        [39, 40],
        [45, 47],
        [33, 34, 124, 129],
        [43, 44, 148, 149],
        [30, 32],
        [0, 2, 3, 4, 6, 8, 9, 10],
        [105, 106, 109, 110, 111, 114, 142, 143],
        [12, 14, 15, 16],
        [41, 146],
        [46, 139],
        [21, 22, 135, 136],
        [23, 137],
        [35, 145],
        [112, 141],
        [31, 42],
    ], limit=2.1)
    section(6592, FOLDER / "green-roof.json", GREEN, old, faces, new,
            x, z, h, held, write, add=added)


def cut(take, axis, after):
    """Find the break with the fewest high or low returns on the wrong side."""
    order = np.argsort(axis[take])
    values, high = axis[take][order], after[take][order]
    assert min(sum(high), sum(~high)) >= 6
    cost = high.cumsum()[:-1] + (~high)[::-1].cumsum()[::-1][1:]
    return np.median(((values[:-1] + values[1:])/2)[cost == cost.min()])


BEEHIVE = [-6877.6455, -2514.6365, .9781, .2081]


def beehive(s, t, height, roof, write=False):
    """Find the steps between the Beehive's separate sloping roofs."""
    old, faces = city_mesh(6195, BEEHIVE)
    assert old.shape == (64, 3) and faces.shape == (122, 3)
    x, z, h = s[roof], t[roof], height[roof] - 5.315
    held = (x + .721*z) % 6 < 2

    # Order the returns across each step and find the cut that puts
    # the fewest high or low points on the wrong side of it.
    def step(left, right, back, front, axis, after):
        take = ~held & (x > left) & (x < right) & (z > back) & (z < front)
        return cut(take, axis, after)

    west = step(19, 35, -49.2, -38.2, x, h > 27)
    shoulder = step(53, 74, -33, -16, x, h < 19 - .37*z)
    lip = step(67, 81, -39, -30, z, h < 31.5)
    light = step(79, 88, -34.5, -31, x, h > 33)
    end = step(85, 92, -35, -25, z, h < 33)
    east = step(96, 119, -40, -34, z, h > 27.5)
    eave = step(99, 119, -14, -8, z, h < 18)
    # The right edge borders a gap in the returns. Take the last
    # high return as a lower bound on the reach of the upper roof.
    right = x[~held & (x > 88) & (x < 99) & (z > -46) & (z < -31) & (h > 30)].max()
    assert 28 < west < 30 and 62 < shoulder < 64 and -36 < lip < -34
    assert 84 < light < 86 and 93 < right < 96 and -31 < end < -28 and -38 < east < -37

    assert -12 < eave < -11
    # Keep the positions of every opening and the outline at grade.
    # Split the high wall at the turn over the west doors, then carry
    # the ridge out over the gap between the two field-side slopes.
    new = old.copy()
    new[[21, 23], 0] = west
    new[[1, 3], 0] = shoulder
    new[[0, 2, 4, 5], 0] = light
    new[[6, 7, 11, 12], 0] = right
    new[[4, 5, 6, 7], 1] = end
    new[[11, 12, 39, 41], 1] = east
    south = plane(x, z, h, ~held & (x > 66) & (x < 118) & (z > -27) & (z < -15))
    level = south @ [93, eave, 1]
    new = np.vstack([new, [old[20, 0], old[20, 1], 29.5], [west, old[20, 1], 29.5],
                     [shoulder, lip, 33.4], [light, lip, 33.4], [west, old[20, 1], old[20, 2]],
                     [shoulder, eave, level], [old[35, 0], eave, level]])
    remove = [19, 21, 71]
    add = [[19, 20, 64], [64, 20, 65], [65, 20, 68], [21, 65, 68],
           [21, 68, 23], [20, 23, 68],
           [21, 3, 65], [65, 3, 19], [65, 19, 64],
           [0, 3, 66], [0, 66, 67], [32, 69, 35], [69, 70, 35]]
    revised = np.vstack([np.delete(faces, remove, axis=0), add])
    new = tied_levels(new, revised, x, z, h, held, [
        [48, 50], [34, 37], [57, 59, 44, 45], [9, 15], [29, 31, 32, 35],
        [20, 47, 54, 55, 13, 61, 68], [17, 19], [23, 26, 12, 41, 62], [4, 7],
        [1, 2, 11, 39], [0, 3, 21, 27], [5, 6], [64, 65], [66, 67],
    ], limit=2)
    section(6195, FOLDER / "beehive-roof.json", BEEHIVE, old, faces, new,
            x, z, h, held, write, remove=remove, add=add)


BEGINNERS = [-6700.7158, -2427.4829, .9757, .2192]


def beginners(s, t, height, roof, write=False):
    """Align the 2010 Commons and classroom wing to the four hip slopes."""
    old, faces = city_mesh(6269, BEGINNERS)
    assert old.shape == (105, 3) and faces.shape == (189, 3)
    x, z, h = s[roof], t[roof], height[roof] - 6.66
    held = (x + .721*z) % 6 < 2
    # Opposite slopes meet on the center lines of the Commons. The
    # offset of their intersection from the old apex also puts the
    # shorter classroom walls back on the City's footprint.
    panel = np.argmin(np.c_[z + 42.3, -z, 42.5 - x, x], axis=1)
    take = ~held & (x > 2) & (x < 41) & (z > -39) & (z < -2) & (h < 32)
    north, south, east, west = [plane(x, z, h, take & (panel == i)) for i in range(4)]
    axes = np.array([north - south, east - west])
    peak = np.linalg.solve(axes[:, :2], -axes[:, 2])
    shift = peak - old[24, :2]
    assert 1 < shift[0] < 1.4 and .7 < shift[1] < 1
    aligned = old.copy()
    aligned[:, :2] += shift

    # Read the square cap independently of the roof beneath it.
    cap = ~held & (h > 34) & (x > 15) & (x < 30)
    assert cap.sum() > 30
    edge = np.maximum(abs(x[cap] - peak[0]), abs(z[cap] - peak[1]))
    pitch, tip = np.polyfit(edge, h[cap], 1)
    assert -.75 < pitch < -.55 and 41 < tip < 41.6
    aligned[24, 2] = tip
    aligned[25:29, 2] = tip + pitch*np.max(abs(old[25:29, :2] - old[24, :2]))

    # The plane to the west stops above the low eave. Returns through
    # the glazing include both heights along the same vertical edge.
    below = ~held & (x > -51) & (x < -46) & (z > -34) & (z < -8) & (h < 14)
    edge = x[below].max()
    assert -49.2 < edge < -48.2
    aligned[[36, 37, 38], 0] = edge

    new = tied_levels(aligned, faces, x, z, h, held, [
        [50, 51, 52, 53], [54, 55, 59, 61, 63, 64], [99, 36],
        [97, 100, 7, 11, 13, 17, 6, 9, 12, 15], [2, 4, 20, 22],
        [33, 35, 39, 40, 43, 47, 48, 67, 69, 73, 75, 77, 83, 85, 87, 91, 93, 95],
        [37, 38], [41, 101, 34, 96], [8, 10, 14, 16], [0, 3, 18, 21], [29, 30, 31, 32],
    ])
    # A horizontal lip along the east wall reaches beyond the sloping
    # panels. Extend it one foot, leaving its wall and windows below.
    lip = ~held & (x > new[59, 0]) & (x < 45)
    assert lip.sum() >= 12 and x[lip].max() > 44.3
    edge = new[[59, 61]].copy()
    edge[:, 0] += 1
    edge[:, 2] = np.median(h[lip])
    new = np.vstack([new, edge])
    add = [[59, 105, 106], [59, 106, 61]]

    # Keep the strict common sample check. Account separately for the
    # narrow strip outside the original model. No returns may be lost.
    inside = np.isfinite(surface(old, faces, x, z))
    top = surface(new.round(3), np.vstack([faces, add]), x, z)
    assert np.isfinite(top).all() and (~inside).sum() == 59
    extra = held & ~inside
    print(f"6269, {extra.sum()} held-out points outside the source roof, "
          f"mean absolute vertical difference {abs(top[extra] - h[extra]).mean():.3f} ft",
          file=sys.stderr)
    section(6269, FOLDER / "beginners-roof.json", BEGINNERS, old, faces, new,
            x[inside], z[inside], h[inside], held[inside], write, add=add)


KINDERGARTEN = [-6676.7549, -2349.3965, .9759, .2182]


def kindergarten(s, t, height, roof, write=False):
    """Recover the intersection of the central gable and classroom ridge."""
    old, faces = city_mesh(6458, KINDERGARTEN)
    assert old.shape == (130, 3) and faces.shape == (224, 3)
    x, z, h = s[roof], t[roof], height[roof] - 7.4147
    held = (x + .721*z) % 6 < 2
    # The cross gable is visible beyond the two low monitors at
    # both ends. Read the long perpendicular ridge to their west.
    ends = ~held & (((z > -35) & (z < -29)) | ((z > -12.95) & (z < -5.4)))
    left, right = [plane(x, z, h, ends & (x > lo) & (x < hi))
                   for lo, hi in [(10, 16.5), (17.4, 23.5)]]
    west = ~held & (x > -16) & (x < -9)
    north, south = [plane(x, z, h, west & (z > lo) & (z < hi))
                    for lo, hi in [(-34, -25), (-23.1, -18)]]
    axes = np.array([left - right, north - south])
    shift = np.linalg.solve(axes[:, :2], -axes[:, 2]) - [old[28, 0], old[1, 1]]
    assert (shift > 1).all() and (shift < 1.45).all()
    aligned = old.copy()
    aligned[:, :2] += shift
    new = tied_levels(aligned, faces, x, z, h, held, [
        [6, 7, 9, 11, 12, 14, 15, 16], [1, 5, 118, 20, 22, 110, 125, 126],
        [28, 31], [30, 32, 27, 29], [3, 42, 0, 39, 18, 21, 106, 109],
        [2, 38, 40, 119, 127, 4, 41, 123, 10, 122, 124, 8, 13, 17, 23, 19, 108, 105, 107, 128, 129],
        [24, 26, 37, 25, 116], [33, 45, 48, 49], [50, 89, 53, 85], [36, 52],
        [113, 114], [51, 121], [57, 117, 78, 120],
        [56, 58, 59, 63, 65, 67, 69, 71, 73, 75, 77, 80, 82, 84, 87, 90, 91, 94, 96, 98, 100, 102, 104],
    ])
    section(6458, FOLDER / "kindergarten-roof.json", KINDERGARTEN, old, faces, new,
            x, z, h, held, write)


SECOND = [-6646.5952, -2479.4392, .9755, .2201]


def second(s, t, height, roof, write=False):
    """Locate 510 at the intersection of the two high gables."""
    old, faces = city_mesh(6185, SECOND)
    assert old.shape == (72, 3) and faces.shape == (140, 3)
    x, z, h = s[roof], t[roof], height[roof] - 5.84
    held = (x + .721*z) % 6 < 2
    upper = ~held & (z > -36) & (z < -29.25)
    wings = ~held & (((x > -27) & (x < -3)) | ((x > 34) & (x < 57)))
    left, right = [plane(x, z, h, upper & (x > lo) & (x < hi))
                   for lo, hi in [(8, 15.5), (16.5, 23)]]
    north, south = [plane(x, z, h, wings & (z > lo) & (z < hi))
                    for lo, hi in [(-36, -26.54), (-23.72, -15)]]
    axes = np.array([left - right, north - south])
    shift = np.linalg.solve(axes[:, :2], -axes[:, 2]) - [old[0, 0], old[35, 1]]
    assert .8 < shift[0] < 1.2 and .6 < shift[1] < 1
    aligned = old.copy()
    aligned[:, :2] += shift
    # Both porch peaks meet the same valley. Leave the poorly
    # sampled eave under the west stack at its original elevation.
    new = tied_levels(aligned, faces, x, z, h, held, [
        [0, 68], [1, 2, 69, 71, 70, 21], [4, 6], [45, 46, 50, 52], [35, 61, 66, 67],
        [9, 11, 27, 33, 38, 40, 42, 44, 48, 51, 53, 56, 58, 60], [14, 16, 18, 20, 23, 25],
    ])
    section(6185, FOLDER / "second-roof.json", SECOND, old, faces, new,
            x, z, h, held, write)


def center_on_plan(row, wall, footprint, old, faces, returns=()):
    """Center a shell on the City footprint, then align any measured returns."""
    import shapely as geo
    from shapely.affinity import affine_transform, translate

    x0, y0, u, v = wall
    local = translate(footprint, -(761000 + x0), -(2963000 + y0))
    plan = affine_transform(local, [u, v, v, -u, 0, 0])
    mesh = geo.union_all([geo.Polygon(old[f, :2]).buffer(0) for f in faces])
    dx = plan.centroid.x - mesh.centroid.x
    dz = plan.centroid.y - mesh.centroid.y
    if max(abs(dx), abs(dz)) > 1.6:
        raise ValueError(f"Review the horizontal fit for {row}")

    def overlap(shape):
        return shape.intersection(plan).area / shape.union(plan).area

    new = old.copy()
    new[:, :2] += [dx, dz]
    for group, x, z in returns:
        hit = plan.boundary.intersection(geo.LineString([(x-3, z), (x+3, z)]))
        if hit.is_empty or hit.geom_type != "Point":
            raise ValueError(f"Review the projecting bay at {row}")
        new[group, 0] = hit.x
    fitted = geo.union_all([geo.Polygon(new[f, :2]).buffer(0) for f in faces])
    before, after = overlap(mesh), overlap(fitted)
    if after <= before or after < .96:
        raise ValueError(f"Review the footprint match for {row}")
    print(f"{row} moved by ({dx:.3f}, {dz:.3f}) ft, overlap {before:.1%} → {after:.1%}", file=sys.stderr)
    return new

FOURTH = [-6772.4531, -2230.4035, -.9774, -.2113]


def fourth(s, t, height, roof, footprint, write=False):
    """Three raised lights run along the length of this classroom building."""
    old, faces = city_mesh(6489, FOURTH)
    assert old.shape == (85, 3) and faces.shape == (143, 3)
    aligned = center_on_plan(6489, FOURTH, footprint, old, faces)
    x, z, h = s[roof], t[roof], height[roof] - 10.6463
    held = (x + .721*z) % 6 < 2
    # Keep the two sets of lower eaves apart. Fit the three monitor
    # edges separately. Keep the sparsely sampled front edge under the trees.
    new = tied_levels(aligned, faces, x, z, h, held, [
        [36, 37, 73, 69], [38, 39, 51, 57], [30, 31, 33, 34, 44, 48, 74, 79],
        [45, 50], [40, 84], [43, 53], [0, 3], [2, 4, 6, 7, 9, 11],
        [12, 13, 15, 17, 35], [18, 19, 21, 23], [8, 10, 14, 16, 20, 22, 82, 83],
        [24, 25], [26, 27, 28, 29], [32, 80, 81],
    ], limit=1.75)
    section(6489, FOLDER / "fourth-roof.json", FOURTH, old, faces, new, x, z, h, held, write)


FIFTH = [-6769.0151, -2328.9617, .9764, .2162]


def fifth(s, t, height, roof, footprint, write=False):
    """Reconstruct the fourth, south-facing light above the long hip on 504."""
    old, faces = city_mesh(6421, FIFTH)
    assert old.shape == (96, 3) and faces.shape == (167, 3)
    # The walls flanking the south projection sit in two narrow
    # notches of the footprint. Sample halfway along each return for
    # the paired eave and ground corners.
    aligned = center_on_plan(6421, FIFTH, footprint, old, faces, returns=(
        ([44, 45, 46, 47], 1, -7.41),
        ([48, 49, 50, 51], 41.5, -7.71),
    ))
    x, z, h = s[roof], t[roof], height[roof] - 7.9724
    held = (x + .721*z) % 6 < 2
    front = cut(~held & (x > 13) & (x < 30) & (z > -6.5) & (z < -1), z, h < 17)
    band = ~held & (z > -9.9) & (z < front-.08)
    left = cut(band & (x > 7) & (x < 20), x, h > 17.35)
    right = cut(band & (x > 23) & (x < 36), x, h < 17.35)
    # Two roof pitches meet along a short ridge. Stay clear of
    # the hips when fitting the planes. Level each across its width.
    across = ~held & (x > left+3.13) & (x < right-3.16)
    back = plane(x, z, h, across & (z > -11) & (z < -7.21))
    face = plane(x, z, h, across & (z > -6.99) & (z < front-.06))
    mid = (left+right)/2
    ridge = ((face[0]-back[0])*mid + face[2]-back[2])/(back[1]-face[1])
    high = face @ [mid, ridge, 1]
    top = face @ [mid, front, 1]
    if not (11.5 < left < 13 and 30 < right < 31.5 and -3.5 < front < -2.1 and
            -8.2 < ridge < -6.3 and 17.65 < top < 18.7 and 19.5 < high < 20.7):
        raise ValueError("Review the 504 roof light")

    aligned[[84, 86], 0] = [left, right]
    # Keep the new high returns out of the fit to the original planes.
    raised = (x > left) & (x < right) & (z > aligned[84, 1]) & (z < front)
    new = tied_levels(aligned, faces, x, z, h, held | raised, [
        [30, 31, 40, 80, 78], [36, 38, 55, 60, 62],
        [32, 37, 83, 87, 90, 91, 92, 93, 94, 95], [35, 88], [39, 54, 85, 89],
        [41, 45, 47, 49, 51, 53], [64, 76], [84, 86], [0, 3],
        [2, 4, 6, 7, 9, 11], [12, 13, 15, 17], [18, 19, 21, 23],
        [24, 25], [26, 27], [28, 29],
    ], limit=1.75)
    # Cut just the two triangles of the original south slope. The
    # back corners share its old ridge and the front keeps a strip
    # of pitched roof above the windows. No buried second roof.
    assert faces[[93, 94]].tolist() == [[86, 47, 49], [86, 84, 47]]
    bottom = np.interp(front, new[[84, 47], 1], new[[84, 47], 2])
    hip = (high-top)/abs(face[1])
    new = np.vstack([new, [left, front, bottom], [right, front, bottom],
                     [left, front, top], [right, front, top],
                     [left+hip, ridge, high], [right-hip, ridge, high]])
    added = [[96, 47, 49], [97, 96, 49], [84, 47, 96], [86, 97, 49],
             [96, 97, 98], [98, 97, 99], [84, 96, 98], [86, 99, 97],
             [100, 98, 99], [101, 100, 99], [84, 98, 100], [86, 101, 99],
             [100, 101, 86], [84, 100, 86]]
    section(6421, FOLDER / "fifth-roof.json", FIFTH, old, faces, new,
            x, z, h, held, write, remove=[93, 94], add=added)


THIRD = [-6716.1382, -2162.5155, -.9785, -.2064]


def third(s, t, height, roof, footprint, write=False):
    """Register the hips of 502 independently on opposite sides of the courtyard."""
    import shapely as geo
    from shapely.affinity import affine_transform, translate

    old, faces = city_mesh(6629, THIRD)
    assert old.shape == (83, 3) and faces.shape == (156, 3)
    x, z, h = s[roof], t[roof], height[roof] - 12.0078
    held = (x + .721*z) % 6 < 2

    def pitch(l, d, r, b):
        return plane(x, z, h, ~held & (x > l) & (z > d) & (x < r) & (z < b))

    # Intersect the east pair at the side door and the west pair
    # in the middle of the straight run between the two hips.
    a, b, c = pitch(-58, -60, -48, -24) - pitch(-46, -61, -36, -48)
    dx = (42*b - c)/a - old[79, 0]
    a, b, c = pitch(1, -11, 22, -3) - pitch(1, -22, 22, -15)
    dz = -(14*a + c)/b - old[66, 1]
    assert -1.5 < dx < -1.1 and -1.3 < dz < -.9
    aligned = old.copy()
    # The west end and the short return at the north ramp already
    # match the footprint across the path. Ease the displacement
    # out over the last classroom and keep that return in place.
    aligned[:, 0] += dx*np.clip((23.3-old[:, 0])/23.3, 0, 1)
    aligned[[52, 54, 55, 56], 0] = old[[52, 54, 55, 56], 0]
    aligned[:, 1] += dz

    x0, y0, u, v = THIRD
    plan = affine_transform(translate(footprint, -(761000+x0), -(2963000+y0)), [u, v, v, -u, 0, 0])

    def overlap(model):
        shadow = geo.union_all([geo.Polygon(model[tri, :2]).buffer(0) for tri in faces])
        return shadow.intersection(plan).area / shadow.union(plan).area

    before, after = map(overlap, (old, aligned))
    print(f"6629 ridge offsets ({dx:.3f}, {dz:.3f}) ft, overlap {before:.1%} → {after:.1%}", file=sys.stderr)
    assert after > .96 and after > before
    # A separate ten-face box over the northern slope in the old
    # model. First building returns now lie on the roof beneath it.
    removed = [*range(2, 10), 79, 80]
    assert set(faces[removed].flatten()) == set(range(6, 14))
    box = (x > -26.5) & (x < -20.5) & (z > 2.25) & (z < 8.5)
    roof_only = np.delete(faces, removed, axis=0)
    assert not np.isin(roof_only, np.arange(6, 14)).any()
    new = tied_levels(aligned, roof_only, x, z, h, held, [
        [0, 1, 65, 60, 47, 45], [2, 43, 66], [3, 4, 79], [5, 41, 42],
        [14, 16, 19, 21, 24, 26, 28, 30, 32, 34, 36, 38],
        [49, 51], [54, 56, 58], [53, 59, 82], [67, 70, 72, 75, 77, 78],
        [22, 80], [74, 81],
    ], limit=2.25)
    returns = surface(new, roof_only, x[box], z[box])
    assert box.sum() > 15 and max(abs(returns-h[box])) < .4
    # The west porch is outside both roof surfaces. Report its
    # separate section and keep both points out of the comparison.
    beyond = ~np.isfinite(surface(old, faces, x, z))
    assert beyond.sum() == 2 and min(x[beyond]) > 40
    section(6629, FOLDER / "third-roof.json", THIRD, old, faces, new,
            x, z, h, held, write, remove=removed)


MUSIC = [-7193.9419, -2258.3145, .2357, -.9718]
STUDIO = [-7145.0411, -2356.8987, -.9728, -.2316]


def arts(row, s, t, height, roof, footprint, write=False):
    """Locate the two gables bordering the Arts Court independently."""
    import shapely as geo
    from shapely.affinity import affine_transform, translate

    wall, base, name = {
        6453: (MUSIC, 6.9226, "music"),
        6300: (STUDIO, 6.2336, "studio"),
    }[row]
    old, faces = city_mesh(row, wall)
    assert old.shape == (10, 3) and faces.shape == (16, 3)
    x, z, h = s[roof], t[roof], height[roof] - base
    held = (x + .713*z) % 6 < 2
    # Both roofs are simple gables in the archived mesh. Fit the
    # pitches away from the ridge, vents and raised glass. The
    # comparison includes those features and low outliers too.
    ordinary = ~held
    if row == 6453:
        ordinary &= (h < 31) & (h > 20)
    else:
        lights = ((x > 9) & (x < 32)) | ((x > 68) & (x < 91))
        ordinary &= ~((z > -14.1) & (z < -7.2) & lights)
    mid = old[2, 1]
    pitches = [plane(x, z, h, ordinary & ((z-mid)*side > 2) & ((z-mid)*side < abs(mid)-1))
               for side in (-1, 1)]
    a, b, c = pitches[0]-pitches[1]
    assert .79 < b < .87
    x0, y0, u, v = wall
    plan = affine_transform(translate(footprint, -(761000+x0), -(2963000+y0)), [u, v, v, -u, 0, 0])

    def overlap(model):
        shadow = geo.union_all([geo.Polygon(model[tri, :2]).buffer(0) for tri in faces])
        return shadow.intersection(plan).area / shadow.union(plan).area

    # Along the ridge use the footprint center. Across the ridge
    # intersect the fitted slopes at each end, preserving the span.
    dx = plan.centroid.x - old[2, 0] / 2
    new = old.copy()
    new[:, 0] += dx
    new[:, 1] += -(a*new[:, 0] + c)/b - mid
    assert np.max(abs(new[:, :2]-old[:, :2])) < 1.67
    for k in (2, 3, 4, 6, 8, 9):
        new[k, 2] = min(p @ [*new[k, :2], 1] for p in pitches)
    before, after = map(overlap, (old, new))
    assert after > .973 and after > before
    print(f"{row} footprint overlap {before:.1%} → {after:.1%}", file=sys.stderr)
    section(row, FOLDER / f"{name}-roof.json", wall, old, faces, new,
            x, z, h, held, write)
