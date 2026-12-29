"""Cross sections at Shady Hill School, in feet relative to each City mesh."""
import numpy as np
from roof_sections import ROOT, city_mesh, plane, section, surface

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
