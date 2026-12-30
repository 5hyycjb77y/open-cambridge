"""Lowell School. Work in feet from the southeast corner of the City roof."""
import numpy as np

from roof_sections import ROOT, city_mesh, compare, plane, section

WALL = [-5753.0171, -977.1692, -.1983, .9801]
BASE = 21.5738
FILE = ROOT / "viewer/civic/lowell-roof.json"


def check(x, z, height, roof, write=False):
    old, faces = city_mesh(7932, WALL)
    assert old.shape == (18, 3) and faces.shape == (26, 3)
    h = height - BASE
    revised = old.copy()
    # The mesh includes both roof and wall at each of the four corners.
    # Measure the clapboards in strips excluding both entries and corners.
    def wall(a, b, center, start, end):
        take = ((abs(a - center) < .6) & (b > start) & (b < end)
                & (h > 7) & (h < 28))
        assert take.sum() >= 14
        return np.median(a[take])

    left = wall(x, z, 1.65, -65, -4)
    right = wall(x, z, 46., -65, -4)
    back = wall(z, x, -67.25, 3, 30)
    front = wall(z, x, -1.1, 3, 34)
    assert abs(right - left - 45) < 1.5 and abs(front - back - 65) < 1.5

    # Fit the four slopes independently. Tie them along two common
    # levels, keeping the eave outline and short ridge in the City plan.
    s, t, y = x[roof], z[roof], h[roof]
    held = s % 6 < 2
    widths = (s, 48.3 - s, -t, 70.3 + t)
    distance = np.minimum.reduce(widths)
    eaves = []
    ridges = []
    for d, axis, center in zip(widths, (t, t, s, s), (-34, -34, 24, 24)):
        side = ~held & (d < distance + .1) & (d < 19) & (d > 4) & (y > 26)
        slope, drift, level = plane(d, axis, y, side)
        assert .52 < slope < .59
        eaves.append(level + drift * center)
        ridges.append(eaves[-1] + slope * 24.15)
    lip, ridge = np.mean(eaves), np.mean(ridges)
    revised[[0, 4], 2] = ridge
    revised[[1, 2, 3, 5], 2] = lip
    # Separate wall planes under the intact eaves. The shallow cornice
    # and brackets below them are drawn by the viewer.
    for i, (a, b) in enumerate([(left, back), (right, back), (left, front), (right, front)]):
        revised[i + 6, :2] = a, b
    top = revised[6:10].copy()
    top[:, 2] = lip - .26
    revised = np.vstack([revised, top])
    remap = {1: 19, 2: 18, 3: 21, 5: 20}
    remove = list(range(2, 10))
    add = [[int(remap.get(i, i)) for i in face] for face in faces[remove]]
    section(7932, FILE, WALL, old, faces, revised, s, t, y, held, write, remove, add)
    # The normal two-foot footprint inset includes first returns on
    # the two end walls and porch roofs. Report the full comparison
    # above, then a second one four feet inside the main roof edges.
    inner = distance > 4
    edited = np.vstack([np.delete(faces, remove, axis=0), add])
    compare("7932 inner", s[inner], t[inner], y[inner], held[inner],
            (old, faces), (revised, edited))
