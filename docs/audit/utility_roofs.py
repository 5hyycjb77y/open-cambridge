"""Measure two small square service buildings without assuming similar roofs."""
from pathlib import Path
import sys

import numpy as np
import shapely as geo

from roof_sections import city_mesh, plane, section

ROOT = Path(__file__).resolve().parents[2]
# Position, walking base in NAVD88 ft, name and coping width in plan.
SITES = {
    2448: ([-7924.8203, 3309.9485, .8629, -.5053], 9.61524, "concord-yard", 1.01),
    2568: ([-3369.262, 4201.916, -.4723, -.8814], 29.72845, "walden-yard", 1.31),
}


def inside(wall, footprint, x, z, inset):
    a, b, u, v = wall
    d = u*u + v*v
    return geo.contains_xy(footprint.buffer(-inset), 761000+a+(u*x+v*z)/d, 2963000+b+(v*x-u*z)/d)


def check(row, s, t, elevation, roof, cls, echo, footprint, write=False):
    wall, base, name, width = SITES[row]
    old, faces = city_mesh(row, wall)
    assert old.shape == (8, 3) and faces.shape == (12, 3)
    outer = [0, 2, 5, 7]
    assert set(faces[8:10].flatten()) == set(outer)
    assert faces[10:].tolist() == [[6, 4, 1], [3, 6, 1]]
    first = echo == 1
    # No class 6 returns at Walden. Keep all first returns including high
    # foliage. A separate class 4 comparison makes the difference visible.
    if row == 2448:
        use = roof
        assert use.sum() == 318
    else:
        use = first & inside(wall, footprint, s, t, 2)
        assert not roof.any() and use.sum() == 259 and set(cls[use]) == {4, 5}
    x, z, h = s[use], t[use], elevation[use] - base
    held = x % 6 < 2
    train = ~held
    vent = (x > 9.17) & (x < 13.74) & (z > -12.741) & (z < -8.472)
    if row == 2568:
        train = train & ~vent
    top = plane(x, z, h, train)
    assert max(abs(top[:2])) < .04
    # Aerials show the bright caps separately from the dark roof membrane.
    # Use the first-return median across the edge. Vines and trees make
    # the outside of the cap much less certain than the inset roof.
    edge = np.minimum.reduce([s, -t, t - old[0, 1], old[4, 0] - s])
    band = first & (edge >= 0) & (edge < width) & (s % 6 >= 2)
    cap = np.median(elevation[band]) - base
    assert 1 < cap - top[2] < 2.3
    new = old.tolist()
    for i in outer:
        new[i][2] = float(cap)
    triangles = []

    def ring(previous, corners, level):
        start = len(new)
        for a, d in corners:
            new.append([a, d, np.dot([a, d, 1], top) if level is None else level])
        ids = list(range(start, start+4))
        for j in range(4):
            i = (j - 1) % 4
            triangles.extend([[previous[i], previous[j], ids[j]], [previous[i], ids[j], ids[i]]])
        return ids

    inner = [[a + width if a < 10 else a - width, d - width if d > -10 else d + width]
             for a, d, _ in old[outer]]
    lip = ring(outer, inner, cap)
    deck = ring(lip, inner, None)
    print(f"{row} cap {cap+base:.3f} ft NAVD88 ({band.sum()} samples), "
          f"deck {np.round(top, 4).tolist()}", file=sys.stderr)
    if row == 2568:
        # The white square persists on four flights. Keep its own sides
        # and top separate from the inclined charcoal surface below.
        cap_samples = vent & ~held
        assert cap_samples.sum() >= 6
        lid = np.median(h[cap_samples])
        assert 1.4 < lid - top[2] < 3
        print(f"{row} square {lid+base:.3f} ft NAVD88 ({cap_samples.sum()} fit)", file=sys.stderr)
        box = [[9.17, -12.741], [9.17, -8.472], [13.74, -8.472], [13.74, -12.741]]
        base_ring = ring(deck, box, None)
        deck = ring(base_ring, box, lid)
    a, b, c, d = deck
    triangles.extend([[a, b, c], [a, c, d]])
    output = ROOT / "viewer" / "civic" / (name + "-roof.json")
    new = np.array(new)
    section(row, output, wall, old, faces, new, x, z, h, held, write, [8, 9], triangles)
    if row == 2568:
        from roof_sections import compare
        q = cls[use] == 4
        revised = np.vstack([np.delete(faces, [8, 9], axis=0), triangles])
        print("2568 class 4 subset, same training strips and same mesh", file=sys.stderr)
        compare(row, x[q], z[q], h[q], held[q], (old, faces), (new, revised))
