#!/usr/bin/env python3
"""Measure trees missing from the City street tree inventory, listed in extra-trees.json.

Each entry gives a place, species, trunk and source. This adds the crown measured from
the same 2021 lidar, in the row format of walk/tree-shapes.json.gz. Run after editing:
  python tree-models/extra.py
Needs the packages listed in tree-models/README.md.
"""
import json
import math
from pathlib import Path

import numpy as np

from measure import SECTORS, below_gap, heights, lidar

FILE = Path(__file__).with_name("extra-trees.json")


def crown(t):
    """Crown of a tree that stands clear of others, out to t['within'] feet."""
    pad = t["within"] + 20
    x0, y0 = t["e"] - pad, t["n"] - pad
    p = lidar((x0, y0, t["e"] + pad, t["n"] + pad))
    h = heights(p, x0, y0, math.ceil(2 * pad / 1.5) + 1, math.ceil(2 * pad / 1.5) + 1)
    dx, dy = p[:, 0] - t["e"], p[:, 1] - t["n"]
    r = np.hypot(dx, dy)
    mine = (p[:, 3] >= 3) & (p[:, 3] <= 5) & (h > 6) & (r < t["within"])
    r, z, dx, dy = r[mine], h[mine], dx[mine], dy[mine]
    keep = below_gap(z)
    r, z, dx, dy = r[keep], z[keep], dx[keep], dy[keep]
    sector = ((np.arctan2(dy, dx) / (2 * math.pi) * SECTORS + 0.5) // 1 % SECTORS).astype(int)
    spread = [np.percentile(r[sector == s], 92) if (sector == s).sum() >= 4 else 0 for s in range(SECTORS)]
    top, base = np.percentile(z, 99.5), np.percentile(z, 8)
    bins = np.linspace(base, top, 7)
    slices = [r[(z >= a) & (z <= b)] for a, b in zip(bins, bins[1:])]
    wide = np.array([np.percentile(q, 85) if len(q) > 5 else 0 for q in slices])
    row = [t["dbh"] * 10, top, base, *(2 * v for v in spread), *(20 * wide / max(wide.max(), 1))]
    return [round(float(v)) for v in row], len(z)


if __name__ == "__main__":
    data = json.loads(FILE.read_text())
    for t in data["trees"]:
        t["row"], t["returns"] = crown(t)
        print(t["title"], t["returns"], "returns", t["row"])
    FILE.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
