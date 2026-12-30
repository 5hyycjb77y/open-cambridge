"""Check the short white enclosure beside the drive at 6 Jefferson Street."""
from pathlib import Path
import json
import sys

import numpy as np
import shapely as geo

from roof_sections import city_mesh, surface

WALL = [6286.8013, -1859.6809, .9851, -.172]
BASE = 9.3414
FILE = Path(__file__).resolve().parents[2] / "viewer/civic/jefferson-roof.json"


def check(x, z, elevation, cls, echo, footprint, write=False):
    old, faces = city_mesh(875, WALL)
    assert old.shape == (8, 3) and faces.shape == (12, 3)
    # Use the inset of the small mapped footprint. The City model is
    # almost two feet farther into the sidewalk. The pale edge visible
    # in the flights follows the footprint. Keep the tiny jog in the
    # source ring, but use the rectangle inscribed in it for the walls.
    X, Y, u, v = WALL
    norm = u*u + v*v
    east = (u*x + v*z)/norm + X + 761000
    north = (v*x - u*z)/norm + Y + 2963000
    sample = (echo == 1) & geo.contains_xy(footprint.buffer(-.5), east, north)
    # No building-class points on the roof. These are approximate heights
    # from the coherent first surface. Do not select points by residual.
    assert sample.sum() == 31 and set(cls[sample]) <= {3, 4}
    h = elevation - BASE
    held = (x % 6 < 2) & sample
    train = sample & ~held
    design = np.c_[x, z, np.ones_like(x)]
    plane = np.linalg.lstsq(design[train], h[train], rcond=None)[0]
    new = old.copy()
    new[:, 0] = np.where(old[:, 0] > 6, 13.859, 2.088)
    new[:, 1] = np.where(old[:, 1] < -4, -8.506, -.269)
    for i, (a, d, level) in enumerate(new):
        if level > 1:
            new[i, 2] = plane @ [a, d, 1]
    new = new.round(3)
    plan = geo.MultiPoint(np.c_[X+761000+(u*new[:, 0]+v*new[:, 1])/norm,
                               Y+2963000+(v*new[:, 0]-u*new[:, 1])/norm]).convex_hull
    assert plan.difference(footprint).area < .06
    assert plan.intersection(footprint).area > .99 * footprint.area
    # Changing horizontal coverage makes a single before/after statistic
    # misleading. Only the common portion has an old height to compare.
    a = surface(old, faces, x[held], z[held])
    b = surface(new, faces, x[held], z[held])
    common = np.isfinite(a)
    before, after = abs(a-h[held]), abs(b-h[held])
    assert np.isfinite(b).all() and common.sum() == 6
    print(f"875 first returns {train.sum()} fit, {held.sum()} withheld. Mean absolute "
          f"height difference {after.mean():.3f} ft, common {common.sum()} points "
          f"{before[common].mean():.3f} → {after[common].mean():.3f} ft", file=sys.stderr)
    assert after.mean() < .16 and after[common].mean() < before[common].mean()
    record = dict(wall=WALL, vertices=[[i, *p] for i, p in enumerate(new.tolist())], remove=[], add=[])
    if write:
        FILE.write_text(json.dumps(record) + "\n")
    assert json.loads(FILE.read_text()) == record
