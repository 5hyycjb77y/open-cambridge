"""Check the narrow roof and two separate curved screens at Prison Point."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
import shapely as geo

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / "viewer/civic/prison-point-roof.json"
WALL = [11551.8, -2694.3, -.7671544267, .6414624585]


def check(x, z, elevation, cls, echo, footprint, base, write=False):
    X, Y, u, v = WALL
    norm = u*u + v*v
    east = (u*x + v*z)/norm + X + 761000
    north = (v*x - u*z)/norm + Y + 2963000
    h = elevation - base
    # Much of the roof was classified as vegetation. Use *all* first
    # returns inside the one-foot margin, without a height filter. This
    # excludes the narrow cap and echoes through the outside edge.
    sample = (echo == 1) & geo.contains_xy(footprint.buffer(-1), east, north)
    assert not (sample & (cls == 6)).any()
    held = x % 6 < 2
    train, test = sample & ~held, sample & held
    assert (train.sum(), test.sum()) == (97, 53)
    # The front falls to a channel, then rises slightly at the back.
    low, high = -3.75, -2
    slopes = np.c_[np.ones_like(z), np.maximum(low - z, 0), np.maximum(z - high, 0)]
    roof = np.linalg.lstsq(slopes[train], h[train], rcond=None)[0].round(4)
    result = dict(wall=WALL, base=round(float(base), 6), channel=[low, high], roof=roof.tolist())
    diff = abs(slopes @ roof - h)
    for label, mask in (("all", sample), ("held out", test)):
        before = abs(14.7 - h[mask])
        print(f"5866 {label}, {mask.sum()} first returns, mean absolute vertical difference "
              f"{before.mean():.3f} → {diff[mask].mean():.3f} ft", file=sys.stderr)
        assert diff[mask].mean() < .1

    with gzip.open(ROOT / "walk/ancillaries.json.gz") as f:
        paths = {i: p for i, kind, _, p, *_ in json.load(f)["walls"] if kind == "WALL"}
    # Elevated returns along the two City lines. The lower screen
    # descends toward the back. The taller one slopes at right angles.
    for i, key, along, threshold, count in ((6958, "end", z, 10, 10), (7139, "tower", x, 18, 7)):
        path = np.array(paths[i]).reshape(-1, 2) / 10 - [X, Y]
        line = geo.LineString(path @ np.array([[u, v], [v, -u]]))
        edge = (echo == 1) & geo.contains_xy(line.buffer(.6), x, z) & (h > threshold)
        train, test = edge & ~held, edge & held
        assert test.sum() == count
        fit = np.polyfit(along[train], h[train], 1).round(4)
        error = abs(np.polyval(fit, along[test]) - h[test]).mean()
        print(f"5866 wall {i}, {train.sum()} fit, {count} held out, mean absolute vertical "
              f"difference {error:.3f} ft", file=sys.stderr)
        assert error < .15
        result[key] = dict(path=paths[i], top=fit.tolist())

    if write:
        FILE.write_text(json.dumps(result, indent=2) + "\n")
    assert json.loads(FILE.read_text()) == result
