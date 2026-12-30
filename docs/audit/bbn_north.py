"""Fit BB&N’s low main ridge and the shorter roof above the recessed entry."""
from roof_sections import ROOT, city_mesh, plane, section
import numpy as np

WALL = [-6417.042, -1737.5233, .4699, .8827]
BASE = 22.479
SECTION = ROOT / "viewer/civic/upper-north.json"


def check(x, z, height, roof, write=False):
    # The parking lot lies more than six feet below the median bank.
    # Compare both meshes from the same City floor, in ft NAVD88.
    x, z, h = x[roof], z[roof], height[roof] - BASE
    held = (x % 6) < 2
    rear = plane(x, z, h, ~held & (z < -22.6) & (z > -34))
    front = plane(x, z, h, ~held & (z > -19) & (z < -9))
    low = plane(x, z, h, ~held & (z > -5.8) & (h > 15) & (h < 19))
    old, faces = city_mesh(7221, WALL)
    new = np.vstack([old, np.zeros((2, 3))])
    for i, (u, v, level) in enumerate(old):
        if level < .5:
            continue
        side = low if i in (9, 10, 12, 15) else rear if v < -21 else front
        new[i, 2] = side @ [u, v, 1]
    # Intersect the two fitted pitches along the surveyed gable ends.
    # Leave the existing eaves, shared side edges and all plan coordinates in place.
    a, b, c = rear - front
    for i, left, right in [(16, 2, 0), (17, 5, 7)]:
        start = old[left, :2]
        span = old[right, :2] - start
        t = -(start @ [a, b] + c) / (span @ [a, b])
        if not .35 < t < .7:
            raise ValueError("Check the north campus ridge")
        u, v = start + span * t
        new[i] = [u, v, front @ [u, v, 1]]
    add = [[0, 2, 16], [5, 7, 17], [7, 0, 16], [7, 16, 17], [17, 16, 2], [5, 17, 2]]
    section(7221, SECTION, WALL, old, faces, new, x, z, h, held, write, [18, 19], add)
