"""Public Works trailer. The City tile covers both pitches with one flat roof."""
from pathlib import Path

import numpy as np

from roof_sections import city_mesh, plane, section

WALL = [3960.2063, -2311.9414, .4078, .9131]
BASE = 11.56223
FILE = Path(__file__).resolve().parents[2] / "viewer/civic/norfolk-roof.json"


def check(s, t, elevation, roof, write=False):
    x, z, h = s[roof], t[roof], elevation[roof] - BASE
    old, triangles = city_mesh(755, WALL)
    assert len(old) == 8 and triangles.shape == (12, 3)
    assert np.array_equal(triangles[[0, 4, 8, 9]], [[0, 1, 2], [5, 6, 4], [2, 1, 4], [6, 2, 4]])
    held = x % 6 < 2
    # Fit opposite halves separately, then intersect the two planes on
    # each short end. Neither the outline nor the four lower corners move.
    near = plane(x, z, h, ~held & (z > -11.66))
    far = plane(x, z, h, ~held & (z < -11.66))
    assert -.04 < near[1] < -.01 and .01 < far[1] < .04
    new = np.vstack([old, np.zeros((2, 3))])
    for i, left, right in [(8, 1, 2), (9, 4, 6)]:
        a, b = old[[left, right]].copy()
        a[2] = b[2] = 1
        d = near - far
        ratio = (a @ d) / ((a - b) @ d)
        assert .38 < ratio < .55
        new[i] = a + ratio * (b - a)
        new[left, 2] = a @ near
        new[right, 2] = b @ far
        new[i, 2] = new[i] @ near
    add = [[0, 1, 8], [0, 8, 2], [5, 6, 9], [5, 9, 4],
           [2, 8, 9], [6, 2, 9], [8, 1, 4], [9, 8, 4]]
    section(755, FILE, WALL, old, triangles, new, x, z, h, held, write, [0, 4, 8, 9], add)
