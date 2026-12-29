"""North Station Signal Tower A and the garage inside Cambridge Cemetery.

All roof heights are in local feet. Keep every outline vertex in place.
"""
from pathlib import Path
import sys

import numpy as np
from roof_sections import city_mesh, plane, section

SITES = {
    5186: ([-7611.8046, -3483.6484, -.9811, -.1937], 12.996077, "oak-yard"),
    5470: ([12504.502, -2993.7256, .5984, -.8012], 10.140141, "tower-a"),
}
CIVIC = Path(__file__).resolve().parents[2] / "viewer/civic"


def slope(points, indices, fit):
    points[indices, 2] = points[indices, :2] @ fit[:2] + fit[2]


def split_edges(faces, splits, remove, add):
    """Divide long wall edges at the ends of the lower roofs."""
    for index, first, last, *inside in splits:
        a, b, c = map(int, faces[index])
        while a != first and first in (a, b, c):
            a, b, c = b, c, a
        assert a == first and b == last
        remove.append(index)
        path = [first, *inside, last]
        add.extend([[j, k, c] for j, k in zip(path, path[1:])])


def closed(points, faces, remove, add):
    revised = np.vstack([np.delete(faces, remove, axis=0), add])
    edges = {(a, b) for tri in revised for a, b in zip(tri, np.roll(tri, -1))}
    assert len(edges) == revised.size and all((b, a) in edges for a, b in edges)
    a, b, c = points[revised].transpose(1, 0, 2)
    assert np.min(np.linalg.norm(np.cross(b-a, c-a), axis=1)) > .001


def garage(old, faces, x, z, h):
    assert old.shape == (29, 3) and faces.shape == (51, 3)
    # The back shed and short west wing sit below the single slope
    # across the garage doors. Exclude the common edges from fitting.
    main = plane(x, z, h, (z > -23.8) & (x < 69))
    rear = plane(x, z, h, (z < -25) & (x < 68.6))
    wing = plane(x, z, h, (z > -28.8) & (x > 71.5))
    print(f"5186 garage {main.round(4)}, rear {rear.round(4)}, wing {wing.round(4)}", file=sys.stderr)
    new = old.copy()
    slope(new, [1, 2, 4, 7], main)
    slope(new, [9, 10, 13, 14, 17, 19], rear)
    slope(new, [6, 8, 11, 12, 15, 21, 23, 26, 27], wing)
    # Do not invert a small return where the two low planes meet.
    assert new[13, 2] > new[12, 2] and new[14, 2] > new[15, 2]
    remove, add = [], []
    split_edges(faces, [(1, 2, 3, 9), (3, 5, 4, 8), (14, 14, 16, 15)], remove, add)
    return new, remove, add


def tower(old, faces, x, z, h, rim):
    assert old.shape == (48, 3) and faces.shape == (88, 3)
    # The 2018 parapet is level all around. The wall facing the tracks
    # steps up over the carved name. Fit only the returns on the lip,
    # separately from the lower roof draining toward the copper slope.
    s, t, high = rim
    center = (s > 15) & (s < 53) & (t > -1.07) & (t < .2) & (high > 28.5)
    edge = ((((s > 2) & (s < 13)) | ((s > 56) & (s < 66))) & (t > -1) & (t < .2) |
            ((s > 2) & (s < 66) & (t > -25.31) & (t < -24.27))) & (high > 27.4)
    assert center.sum() >= 60 and edge.sum() >= 140
    raised, rim_height = np.median(high[center]), np.median(high[edge])
    assert 1.2 < raised - rim_height < 2
    deck = plane(x, z, h, (x > 1.65) & (x < 66.8) & (z < -1.66) & (z > -23.75))
    shed = plane(x, z, h, z < -26.36)
    north = plane(x, z, h, x < -1.2)
    south = plane(x, z, h, x > 70)
    print(f"5470 deck {deck.round(4)}, return {shed.round(4)}, north {north.round(4)}, "
          f"south {south.round(4)}, rim {rim_height:.3f} ({edge.sum()}), step {raised:.3f} "
          f"({center.sum()})", file=sys.stderr)
    new = old.copy()
    # Only the inner corners belong to the deck. Retain the original
    # outer wall subdivision above both bays to avoid a folded return.
    slope(new, [20, 23, 25, 27], deck)
    slope(new, [1, 5, 44, 46], shed)
    slope(new, [8, 10, 36, 38, 40, 42], north)
    slope(new, [14, 15, 28, 30, 32, 34], south)
    new[[16, 17, 18, 19, 21, 22, 24, 26], 2] = rim_height
    for lo, seam, top in ((8, 9, 17), (10, 0, 19), (14, 12, 16), (15, 4, 18)):
        assert new[lo, 2] < new[seam, 2] < new[top, 2]
    # The inscription sits on the central three window bays. These
    # ends lie between the first and last full-height returns and the
    # transitions seen in the west elevation (survey, figure 11).
    corners = [[x, t, rim_height] for t in (0, old[22, 1]) for x in (13.61, 54.58)]
    new = np.vstack([new, corners, [[x, t, raised] for x, t, _ in corners]])
    # Seat the deck entirely inside the inner return of the parapet.
    remove = [54, 55, 59, 62]
    add = [[25, 20, 27], [25, 23, 20]]
    split_edges(faces, [(0, 2, 0, 10), (3, 4, 6, 15), (8, 9, 11, 8), (9, 13, 12, 14),
                        (12, 16, 17, 49, 48), (26, 22, 26, 50, 51)], remove, add)
    for a, b, c, d in ((17, 48, 50, 22), (49, 16, 26, 51), (48, 49, 53, 52),
                       (49, 51, 55, 53), (51, 50, 54, 55), (50, 48, 52, 54), (52, 53, 55, 54)):
        add.extend([[a, b, c], [a, c, d]])
    return new, remove, add


def check(row, s, t, elevation, roof, cls, echo, write=False):
    wall, base, name = SITES[row]
    old, faces = city_mesh(row, wall)
    keep = s % 7 >= 2
    train = roof & keep
    h = elevation - base
    args = old, faces, s[train], t[train], h[train]
    if row == 5186:
        new, remove, add = garage(*args)
    else:
        rim = keep & (cls == 6) & (echo == 1)
        new, remove, add = tower(*args, (s[rim], t[rim], h[rim]))
    path = CIVIC / (name + "-roof.json")
    closed(new, faces, remove, add)
    section(row, path, wall, old, faces, new, s[roof], t[roof], h[roof], ~keep[roof], write, remove, add)
    closed(new, faces, remove, add)
