"""1880s hospital range facing Mount Auburn Street, in US survey feet."""
import numpy as np

from roof_sections import ROOT, city_mesh, section, surface, tied_levels

WALL = [-6245.1968, -1231.2179, -.9968, .0796]
BASE = 24.65198
FILE = ROOT / "viewer/civic/parsons-roof.json"


def check(s, t, height, roof, cls, write=False):
    old, faces = city_mesh(7717, WALL)
    assert old.shape == (246, 3) and faces.shape == (435, 3)
    levels = height - BASE
    x, z, h = s[roof], t[roof], levels[roof]
    held = x % 6 < 2

    # The footprint reaches almost to the edge of the eaves. Many
    # first returns several stories below that edge are classed as
    # buildings. Count these in the score too, including both strips.
    side_x = ((x > -6.2) & (x < 2)) | ((x > -57) & (x < -49))
    side_mask = side_x & (z > -11.5) & (z < 39)
    large = held & (abs(surface(old, faces, x, z) - h) > 10)
    assert large.sum() == 530 and (side_mask & large).sum() == 480

    # West and east eaves, backs of the four stacks, then the central
    # ridge. Each of the two smaller hips has its own eave and ridge.
    # The older surgical block also has a shallower rear addition.
    new = tied_levels(old, faces, x, z, h, held, [
        [48, 49], [156, 158],
        [88, 90, 91, 93, 96, 98, 99, 101, 104, 106, 107, 109, 112, 114, 115, 117],
        [50, 221, 222, 223, 224, 225, 127, 128, 129, 130, 120, 122, 125, 226, 123, 227],
        [2, 5, 8, 11, 57, 59, 60, 62], [0, 1, 3, 4, 6, 7, 9, 10],
        [14, 17, 20, 23, 64, 66, 68, 70], [12, 13, 15, 16, 18, 19, 21, 22],
        [65, 69, 236, 240, 67, 71, 237, 238, 241],
        [75, 77, 79, 80, 204, 206, 209, 213, 216],
        [76, 243, 78, 242, 244, 135, 136, 137, 138],
        [72, 74, 199, 201, 220], [73, 245],
        [194, 198, 25, 84, 215, 26, 85, 86, 200],
    ])

    # The 2010 model brings the eaves down to grade. Fit the masonry
    # separately, under the roof. Exclude every held-out return.
    use = ~roof | (s % 6 >= 2)
    side = use & (cls == 6) & (t > 2) & (t < 33) & (levels > 8.5) & (levels < 40)
    east = side & (abs(s + 53.4) < 1)
    west = side & (abs(s + 3.8) < 1)
    north = (use & (cls == 6) & (s > -51) & (s < -6) & (levels > 21)
             & (levels < 26) & (abs(t - 36) < 2))
    assert min(east.sum(), west.sum(), north.sum()) >= 24
    a, b, front = np.median(s[east]), np.median(s[west]), np.median(t[north])
    assert -53.5 < a < -53 and -4 < b < -3.5 and 36 < front < 36.4

    # Retain the hip and its projections. New corners 246..249 belong
    # to the brickwork. Connect the adjoining lower roofs to that wall.
    new = np.vstack([new, new[[156, 158, 48, 49]]])
    new[[153, 154, 155, 157, 159, 246, 247], 0] = a
    new[[160, 163, 164, 165, 166, 248, 249], 0] = b
    new[[154, 160, 246, 248], 1] = front
    corners = {156: 246, 158: 247, 48: 248, 49: 249}
    remove = list(range(122, 147)) + [401, 402, 403, 411, 425, 429]
    add = [[int(corners.get(j, j)) for j in faces[i]]
           for i in [122, 123, 124, 125, 126, 134, 135, 136, 137, 138, 139, 140]]
    add += [[154, 248, 246], [154, 160, 248], [160, 154, 153], [166, 160, 153]]

    # The open porch has its own shallow hip. The original three solid
    # sides become freestanding piers and columns in the illustration.
    lip = ((s % 6 >= 2) & (s > -36.85) & (s < -18.41) & (t > 48)
           & (t < 50) & (levels > 18) & (levels < 20))
    assert lip.sum() >= 30
    new[[51, 52, 55], 1] = front
    new[[52, 53, 54, 55], 2] = np.median(levels[lip])
    section(7717, FILE, WALL, old, faces, new, x, z, h, held, write, remove, add)
