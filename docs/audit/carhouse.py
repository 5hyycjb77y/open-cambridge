"""North Cambridge yard office. Keep the neighboring shed on its own footprint."""
from pathlib import Path
import sys

import numpy as np
import shapely as geo

from roof_sections import city_mesh, plane, section

ROOT = Path(__file__).resolve().parents[2]
WALL = [-4644.877, 6766.0537, .6336, -.7737]
BASE = 23.455409
FILE = ROOT / "viewer/civic/carhouse-roof.json"


def check(s, t, elevation, roof, write=False):
    old, faces = city_mesh(3175, WALL)
    assert old.shape == (30, 3) and faces.shape == (48, 3)
    assert faces[[8, 12, 18, 32, 39]].tolist() == [
        [8, 9, 10], [10, 13, 14], [8, 20, 21], [7, 2, 5], [29, 26, 20]]
    x, z = s[roof], t[roof]
    h = elevation[roof] - BASE
    held = x % 6 < 2
    box = geo.Polygon(old[[3, 1, 4, 6], :2])
    unit = geo.contains_xy(box, x, z)
    shelter = z > old[10, 1]
    main = ~unit & ~shelter
    cover = plane(x, z, h, shelter & ~held)
    deck = plane(x, z, h, main & ~held)
    level = np.median(h[unit & ~held])
    assert max(abs(cover[:2])) < .03 and -.06 < deck[0] < -.02
    assert 16 < level < 17 and (unit & ~held).sum() >= 10
    # The old solid carries a second low roof directly over OUTBLDG
    # 3177. End the office at its own back wall. Neither its outline nor
    # its laser samples need the portion covering that separate building.
    new = old[:24].copy()
    for j in (0, 2, 5, 7):
        new[j, 2] = level
    for j in (1, 3, 4, 6, 8, 10, 14, 19):
        new[j, 2] = deck @ [*old[j, :2], 1]
    # The City labels the front 10 ft FOP. Two photographs show the
    # opening at the street and the high grille on the yard side. Lift
    # the underside only. Retain all four original canopy plan corners.
    for low, high, source in ((12, 13, 13), (17, 16, 16), (20, 21, 23), (22, 23, 25)):
        new[high, :2] = old[source, :2]
        new[high, 2] = cover @ [*old[source, :2], 1]
        new[low, :2] = old[source, :2]
        new[low, 2] = new[high, 2] - 1.128
    # Preserve the outer walls and raised roof box. Join both sides of
    # the overhang to the back wall and close the underside. Split the
    # deck around the rooftop box instead of letting two tops overlap.
    keep = set(range(10)) | {12, 13, 14, 15, 16, 17, 32, 33}
    remove = [i for i in range(len(faces)) if i not in keep]
    add = [[9, 12, 13], [13, 10, 9], [9, 15, 17], [9, 17, 12],
           [8, 18, 11], [8, 19, 18], [9, 11, 18], [9, 18, 15],
           [13, 20, 21], [13, 12, 20], [21, 22, 23], [21, 20, 22],
           [23, 17, 16], [23, 22, 17], [16, 13, 21], [23, 16, 21],
           [20, 12, 17], [22, 20, 17]]
    for a, b, c, d in ((8, 10, 1, 3), (10, 14, 4, 1), (14, 19, 6, 4), (19, 8, 3, 6)):
        add.extend([[a, b, c], [a, c, d]])
    revised = np.vstack([np.delete(faces, remove, axis=0), add])
    edges = [(int(face[j-1]), int(face[j])) for face in revised for j in range(3)]
    assert len(edges) == len(set(edges)) and all((b, a) in edges for a, b in edges)
    print(f"3175 fits {main[~held].sum()} office, {shelter[~held].sum()} shelter "
          f"and {unit[~held].sum()} upper box. Elevations above base in ft "
          f"{deck.round(4)}, {cover.round(4)}, {level:.3f}", file=sys.stderr)
    section(3175, FILE, WALL, old, faces, new, x, z, h, held, write, remove, add)
