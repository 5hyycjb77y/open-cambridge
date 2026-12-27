"""Reproduce the broken roof pitch and crossing at 211 Columbia Street."""
import json

import numpy as np

from roof_sections import ROOT, city_mesh, compare, plane

WALL = [4049.4363, -3423.0791, .3965, .918]
SECTION = ROOT / "viewer/civic/columbia-section.json"


def check(x, z, h, roof, write=False):
    x, z, h = x[roof], z[roof], h[roof]
    # Leave two feet out of every six along the nave for validation.
    held = (-z % 6) < 2

    def fit(mask):
        return plane(x, z, h, mask & ~held)

    end = (z > -62) & (z < -12)
    aisle = fit((x > 3) & (x < 10.65) & (end | (z > -8.8)))
    porch = fit((x > 12.3) & (x < 20.2) & (z > -8.8))
    left = fit((x > 13.06) & (x < 24) & end)
    right = fit((x > 27.19) & (x < 38) & end)
    arms = ((x > 1) & (x < 9)) | ((x > 33) & (x < 40))
    front = fit(arms & (z < -67) & (z > -75.5))
    rear = fit(arms & (z < -78) & (z > -83))
    low = fit((x > 1.2) & (x < 27) & (z < -86) & (z > -107) & ((x < 14) | (z < -100)))
    plant = fit((x > 17) & (x < 27) & (z < -92) & (z > -98.2))

    old, faces = city_mesh(15001, WALL)
    new = np.vstack([old, np.zeros((6, 3))])
    # Fix each wall in plan. A ridge meets two planes on that wall, or
    # three at a valley. Only the shared ridge and valley points can move.
    def meet(i, a, b=None, c=None, fixed=1):
        u, v = new[i, :2]
        if c is not None:
            m = np.array([a - b, a - c])
            u, v = np.linalg.solve(m[:, :2], -m[:, 2])
        elif b is not None:
            p, q, r = a - b
            if fixed:
                u = -(r + v * q) / p
            else:
                v = -(r + u * p) / q
        new[i] = [u, v, a @ [u, v, 1]]

    # Match the smaller raised box to the white rectangle in the 2026
    # aerial rather than dropping it onto a lower parapet at the old offset.
    new[:8, :2] += [-1.4, 1.1]
    for i in range(8):
        meet(i, plant if i in (0, 2, 5, 7) else low)
    for i in (8, 10, 13, 15):
        meet(i, aisle)
    for i in (17, 20):
        meet(i, porch)
    for i in (18, 25):
        meet(i, aisle, porch)
    for i in (24, 42):
        meet(i, left, right)
    for i in (27, 32):
        meet(i, right)
    for i in (34, 49):
        meet(i, front)
    meet(36, rear)
    for i in (37, 50):
        meet(i, front, rear, fixed=0)
    meet(39, right, rear)
    for i in (40, 44, 46):
        meet(i, low)
    meet(41, low, left)
    meet(47, low, rear, fixed=0)
    meet(51, aisle, front)
    meet(56, left, rear, low)
    meet(57, left, front, rear)
    meet(58, right, front, rear)
    new[59, 1] = new[25, 1]
    meet(59, aisle, left)
    meet(60, aisle, left, front)

    # The gable projects beyond the wall. Use the outermost evident
    # edge of the high roof, keeping the fascia independent of the porch.
    brow = (~held) & (z > -10) & (z < -7) & (x > 14) & (x < 36) & (h > 21)
    edge = np.round(z[brow].max(), 1)
    new[61:, :2] = new[[25, 59, 24, 27], :2]
    new[61:, 1] = edge
    for i, slope in enumerate([aisle, aisle, left, right], 61):
        meet(i, slope)

    # Split only the Columbia gable and the old single plane over the aisle.
    remove = [22, 69, 73, 75]
    add = [[20, 24, 59], [20, 59, 25], [10, 25, 59], [10, 59, 51], [51, 59, 60],
           [59, 24, 60], [24, 57, 60], [57, 51, 60]]
    for j, (a, b) in enumerate(((25, 59), (59, 24), (24, 27))):
        add.extend([[a, 61 + j, b], [b, 61 + j, 62 + j]])
    changed = []
    for i, (u, v, level) in enumerate(new):
        if i < len(old) and np.array_equal(new[i], old[i]):
            continue
        # A null plan coordinate keeps the original double exactly.
        changed.append([i, *(None if i < len(old) and t == old[i, j] else round(float(t), 3)
                             for j, t in enumerate((u, v, level)))])
    record = dict(wall=WALL, vertices=changed, remove=remove, add=add)
    # Score the rounded coordinates actually used by Walk.
    for i, u, v, level in changed:
        new[i] = [u if u is not None else old[i, 0], v if v is not None else old[i, 1], level]
    revised = np.vstack([np.delete(faces, remove, axis=0), add])
    compare(15001, x, z, h, held, (old, faces), (new, revised))
    if write:
        SECTION.write_text(json.dumps(record) + "\n")
    if json.loads(SECTION.read_text()) != record:
        raise ValueError("Review the 211 Columbia roof sections")
    return new, revised
