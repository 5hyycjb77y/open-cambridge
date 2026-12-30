"""Check the low yard roof and line of posts from Steel Place."""
from pathlib import Path

import numpy as np
from roof_sections import city_mesh, section

WALL = [-8528.4229, 5389.376, -.9496, .3134]
ROOF = Path(__file__).resolve().parents[2] / "viewer/civic/west-cambridge-roof.json"


def check(s, t, z, echo, base):
    # No first returns classified as building in this narrow roof.
    # Fit alternate groups of two one-foot strips, saving the third.
    # All samples, even near-ground outliers, remain in both comparisons.
    assert abs(base - 7.217833) < .001
    inside = (echo == 1) & (s >= 0) & (s <= 119.785) & (t >= -11) & (t <= -.8)
    x, d, h = s[inside], t[inside], z[inside] - base
    held = np.floor(x).astype(int) % 3 == 1
    assert (len(x), held.sum()) == (1066, 356)
    a = np.c_[d, np.ones(len(d))]
    keep = ~held
    for _ in range(4):
        slope, level = np.linalg.lstsq(a[keep], h[keep], rcond=None)[0]
        keep = ~held & (abs(h - slope * d - level) < .34)
    assert keep.sum() == 703
    posts = (s > 0) & (s < 121) & (t > -18) & (t < -16) & (z - base > 4) & (z - base < 6)
    assert posts.sum() == 32 and abs(np.median(z[posts]) - base - 5.35) < .06
    old, faces = city_mesh(2844, WALL)
    assert (old.shape, faces.shape) == ((8, 3), (12, 3))
    new = old.copy()
    new[[0, 2], 2] = level - 11.965 * slope
    new[[5, 7], 2] = level
    # The aligned shadows at the joint are visible from both sides.
    # Their width, underside and the landing in the drawing are estimates.
    # Keep the two continuous roof triangles and the four end faces.
    new = np.vstack([new, [
        [56.36, -.003, .025], [56.36, -.003, 13.02],
        [63.96, -.003, 13.02], [63.96, -.003, .025],
        [56.36, -11.965, .025], [56.36, -11.965, 13.02],
        [63.96, -11.965, 13.02], [63.96, -11.965, .025]]])
    add = [
        [4, 8, 9], [4, 9, 5], [5, 9, 10], [5, 10, 7], [7, 10, 11], [7, 11, 6],
        [1, 13, 12], [1, 2, 13], [2, 14, 13], [2, 0, 14], [0, 15, 14], [0, 3, 15],
        [4, 1, 12], [4, 12, 8], [11, 15, 3], [11, 3, 6],
        [9, 8, 12], [9, 12, 13], [10, 9, 13], [10, 13, 14], [11, 10, 14], [11, 14, 15]]
    section(2844, ROOF, WALL, old, faces, new, x, d, h, held, False, [0, 1, 4, 5, 10, 11], add)
