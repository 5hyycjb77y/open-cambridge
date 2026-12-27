#!/usr/bin/env python3
"""Measure branching in cylinder models of trees, scanned or generated.

  python -I tree-models/branching.py cylinders/ trees.csv   # writes tree-models/branching.json

cylinders/ holds one "optimised QSM" CSV per tree from TreeML-Data, and trees.csv is
its table of tree metadata (Yazdi and others 2024, doi 10.1038/s41597-023-02873-x, CC0).
The same traits() reads generated trees, so the generator can be tuned to real ones.
A tree is six arrays: start x, y, z, axis (n, 3), length, radius, order, parent.
Order 0 is the trunk. Lengths can use any unit because every result is a ratio or angle.
"""
import collections, csv, json, sys, warnings
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np

# name: what it means, in the order returned by traits()
TRAITS = {
    "limb_angle": "median angle from vertical where main limbs leave the trunk, degrees",
    "limb_chord": "median angle from vertical of the line from limb base to limb end, degrees",
    "limb_low": "limb_chord for limbs starting in the lowest third of the crown",
    "limb_high": "limb_chord for limbs starting in the highest third of the crown",
    "limb_count": "main limbs, at least a fifth as thick as the trunk at breast height",
    "limb_ratio": "median limb radius over trunk radius just below it",
    "straight": "median limb chord over limb length along the wood",
    "lead_low": "largest stem's share of wood cross-section, a quarter of the way up the crown",
    "lead_mid": "the same, halfway up the crown",
    "first_limb": "height of the lowest main limb over tree height",
    "taper": "trunk radius just below the first main limb over its radius at breast height",
    "limb_mid": "median height of main limb bases, from 0 at the first limb to 1 at the treetop",
    "droop": "median angle from vertical of wood thinner than a tenth of the trunk, degrees",
    "low_droop": "droop for wood in the lowest third of the crown",
    "fork_turn": "median angle between a side branch and the branch it leaves, second order and up",
}


def angle(v):
    return np.degrees(np.arccos(np.clip(v[..., 2] / np.maximum(np.linalg.norm(v, axis=-1), 1e-9), -1, 1)))


def traits(start, axis, length, radius, order, parent, branch):
    out = dict.fromkeys(TRAITS, np.nan)
    ground = start[:, 2].min()
    z = start[:, 2] - ground
    end = start + axis * length[:, None]
    height = (end[:, 2] - ground).max()
    trunk = order == 0
    chest = trunk & (z < 0.18 * height)
    if chest.sum() < 1 or height <= 0:
        return out
    dbh = np.median(radius[chest])
    first = np.flatnonzero(np.r_[True, branch[1:] != branch[:-1]])
    last = np.r_[first[1:], len(branch)]
    limbs = []
    for a, b in zip(first, last):
        if order[a] != 1 or parent[a] < 0:
            continue
        # Skip the first bit, where a fitted cylinder starts inside the trunk.
        run = np.cumsum(length[a:b])
        if run[-1] < 0.08 * height:
            continue
        thick = np.median(radius[a : min(b, a + 4)])
        if thick < 0.2 * dbh:
            continue
        near = a + min(np.searchsorted(run, 0.04 * height), b - a - 1)
        chord = end[b - 1] - start[a]
        limbs.append((z[a], angle(end[near] - start[a]), angle(chord), thick / max(radius[parent[a]], 1e-6), np.linalg.norm(chord) / run[-1]))
    crown = min((l[0] for l in limbs), default=0.3 * height)
    out["limb_count"] = len(limbs)
    if limbs:
        L = np.array(limbs)
        out["limb_angle"], out["limb_chord"] = np.median(L[:, 1]), np.median(L[:, 2])
        out["limb_ratio"], out["straight"] = min(1.5, np.median(L[:, 3])), np.median(L[:, 4])
        out["first_limb"] = crown / height
        below = trunk & (z <= crown) & (z > crown - 0.12 * height)
        if below.any():
            out["taper"] = np.median(radius[below]) / dbh
        t = (L[:, 0] - crown) / max(height - crown, 1e-6)
        out["limb_mid"] = np.median(t)
        if (t < 1 / 3).any():
            out["limb_low"] = np.median(L[t < 1 / 3, 2])
        if (t > 0.45).any():
            out["limb_high"] = np.median(L[t > 0.45, 2])
    for key, f in (("lead_low", 0.25), ("lead_mid", 0.5)):
        level = crown + f * (height - crown)
        cut = (np.minimum(z, end[:, 2] - ground) <= level) & (np.maximum(z, end[:, 2] - ground) > level) & (radius > 0.04 * dbh)
        if cut.any():
            area = radius[cut] ** 2
            out[key] = area.max() / area.sum()
    fine = (radius < 0.1 * dbh) & (length > 0)
    lean = angle(axis)

    def middle(mask):
        if mask.sum() < 8:
            return np.nan
        o = np.argsort(lean[mask])
        w = np.cumsum(length[mask][o])
        return lean[mask][o][np.searchsorted(w, w[-1] / 2)]

    out["droop"] = middle(fine)
    out["low_droop"] = middle(fine & (z < crown + (height - crown) / 3))
    side = np.array([a for a in first if order[a] >= 2 and parent[a] >= 0], int)
    if len(side) > 5:
        dot = (axis[side] * axis[parent[side]]).sum(1)
        out["fork_turn"] = np.median(np.degrees(np.arccos(np.clip(dot, -1, 1))))
    return out


def scanned(path):
    want = "branchID branchOrder cylinderID parentCylID start_x start_y start_z axis_x axis_y axis_z length radius".split()
    with open(path) as f:
        head = f.readline().strip().replace('"', "").split(",")
    d = dict(zip(want, np.genfromtxt(path, delimiter=",", skip_header=1, usecols=[head.index(w) for w in want]).T))
    order = np.argsort(d["branchID"], kind="stable")
    d = {k: v[order] for k, v in d.items()}
    at = {int(c): i for i, c in enumerate(d["cylinderID"])}
    parent = np.array([at.get(int(c), -1) if c == c else -1 for c in d["parentCylID"]])
    xyz = lambda k: np.stack([d[f"{k}_{a}"] for a in "xyz"], 1)
    warnings.simplefilter("ignore")
    return Path(path).stem, traits(xyz("start"), xyz("axis"), d["length"], d["radius"], d["branchOrder"], parent, d["branchID"])


def main(folder, table):
    csv.field_size_limit(10**9)
    names = {r["treeID"]: r["botanical_name"] for r in csv.DictReader(open(table, encoding="latin-1"))}
    groups = collections.defaultdict(list)
    with ProcessPoolExecutor(4) as pool:
        for key, t in pool.map(scanned, sorted(Path(folder).glob("*.csv")), chunksize=8):
            if names.get(key, "") not in ("", "unidentified"):
                groups[names[key]].append(list(t.values()))
    out = {}
    warnings.simplefilter("ignore")
    for name, rows in sorted(groups.items(), key=lambda g: (-len(g[1]), g[0])):
        middle = np.nanmedian(np.array(rows), axis=0)
        out[name] = dict(trees=len(rows), **{k: None if v != v else round(float(v), 2) for k, v in zip(TRAITS, middle)})
    source = "TreeML-Data, Munich street trees scanned without leaves. Yazdi and others 2024, doi 10.1038/s41597-023-02873-x, CC0"
    dest = Path(__file__).resolve().parent / "branching.json"
    dest.write_text(json.dumps(dict(source=source, traits=TRAITS, species=out), indent=1, ensure_ascii=False) + "\n")
    print(sum(v["trees"] for v in out.values()), "trees,", len(out), "species")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
