#!/usr/bin/env python3
"""Measure street trees in the public 2021 lidar. Pilot tool, one area at a time.

  python tree-models/measure.py 761800 2956600 762600 2957400 --out tree-models/pilot.json

Box is EPSG:2249 US survey feet. Needs laspy, lazrs, pyproj, scipy and scikit-image
in addition to requirements.txt. Laser tiles are cached in tree-models/work (Git ignored).

Each inventory trunk competes for the canopy with its neighbours and with unlisted
yard trees (treetops far from any trunk). See tree-models/README.md for the limits.
"""
import argparse, gzip, hashlib, io, json, math, os, threading, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import laspy, numpy as np
from pyproj import Transformer
from scipy import ndimage as nd
from skimage.segmentation import watershed

HERE = Path(__file__).resolve().parent
EPT = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/"
CELL, MARGIN, SECTORS = 1.5, 60, 8


def fetch(path):
    cache = HERE / "work"
    cache.mkdir(exist_ok=True)
    f = cache / hashlib.sha1(path.encode()).hexdigest()
    if not f.exists():
        for wait in (1, 4, 15, None):
            try:
                with urllib.request.urlopen(EPT + path, timeout=90) as r:
                    data = r.read()
                break
            except OSError:
                if wait is None:
                    raise
                time.sleep(wait)
        part = f.with_suffix(f".{os.getpid()}-{threading.get_ident()}.part")
        part.write_bytes(data)
        part.rename(f)
    return f.read_bytes()


def lidar(box):
    """Easting, northing, NAVD88 feet and class for every return in the box."""
    to = Transformer.from_crs(2249, 3857, always_xy=True)
    back = Transformer.from_crs(3857, 2249, always_xy=True)
    q = to.transform_bounds(*box)
    x0, y0, span = -8020239, 5144835, 165432
    tree, seen = json.loads(fetch("ept-hierarchy/0-0-0-0.json")), {"0-0-0-0"}
    todo, want = [(0, 0, 0, 0)], []
    while todo:
        d, x, y, z = todo.pop()
        k, w = f"{d}-{x}-{y}-{z}", span / 2**d
        if k not in tree or x0 + x * w > q[2] or x0 + (x + 1) * w < q[0] or y0 + y * w > q[3] or y0 + (y + 1) * w < q[1]:
            continue
        if tree[k] == -1 and k not in seen:
            seen.add(k)
            tree.update(json.loads(fetch(f"ept-hierarchy/{k}.json")))
        if tree[k] > 0:
            want.append(k)
        todo += [(d + 1, 2 * x + a, 2 * y + b, 2 * z + c) for a in (0, 1) for b in (0, 1) for c in (0, 1)]

    def one(k):
        las = laspy.read(io.BytesIO(fetch(f"ept-data/{k}.laz")))
        x, y = np.array(las.x), np.array(las.y)
        i = (x >= q[0]) & (x <= q[2]) & (y >= q[1]) & (y <= q[3])
        e, n = back.transform(x[i], y[i])
        return np.c_[e, n, np.array(las.z)[i] * 3937 / 1200, np.array(las.classification)[i]]

    with ThreadPoolExecutor(8) as pool:
        return np.vstack(list(pool.map(one, want)))


def heights(p, x0, y0, nx, ny):
    """Height above ground. Ground is the median of class 2 returns on a 10 ft grid."""
    gx, gy = nx * CELL / 10, ny * CELL / 10
    gx, gy = math.ceil(gx) + 1, math.ceil(gy) + 1
    g = p[p[:, 3] == 2]
    key = ((g[:, 0] - x0) // 10).astype(int).clip(0, gx - 1) * gy + ((g[:, 1] - y0) // 10).astype(int).clip(0, gy - 1)
    order = np.lexsort((g[:, 2], key))
    ks, first, count = np.unique(key[order], return_index=True, return_counts=True)
    grid = np.full(gx * gy, np.nan)
    grid[ks] = g[order, 2][first + count // 2]
    grid = grid.reshape(gx, gy)
    near = nd.distance_transform_edt(np.isnan(grid), return_distances=False, return_indices=True)
    grid = grid[tuple(near)]
    at = [(p[:, 0] - x0) / 10 - 0.5, (p[:, 1] - y0) / 10 - 0.5]
    return p[:, 2] - nd.map_coordinates(grid, at, order=1, mode="nearest")


def measure(box, trees, points=None):
    x0, y0 = box[0] - MARGIN, box[1] - MARGIN
    nx, ny = int((box[2] + MARGIN - x0) / CELL), int((box[3] + MARGIN - y0) / CELL)
    p = lidar((x0, y0, box[2] + MARGIN, box[3] + MARGIN))
    h = heights(p, x0, y0, nx, ny)
    keep = np.isin(p[:, 3], (3, 4, 5)) & (h > 5) & (h < 130)
    p, h = p[keep], h[keep]
    i = ((p[:, 0] - x0) / CELL).astype(int).clip(0, nx - 1)
    j = ((p[:, 1] - y0) / CELL).astype(int).clip(0, ny - 1)
    top = np.zeros((nx, ny))
    np.maximum.at(top, (i, j), h)
    top = nd.grey_closing(top, 3)
    smooth = nd.gaussian_filter(top, 1.3)
    # Leafless crowns often dip at the trunk. Seed a disc scaled to the diameter,
    # so a neighbour's taller limbs cannot flood over the trunk first.
    marks, share = np.zeros((nx, ny), int), np.full((nx, ny), np.inf)
    for n, t in enumerate(trees, 1):
        a, b = (t["e"] - x0) / CELL - 0.5, (t["n"] - y0) / CELL - 0.5
        disc = max(2.2, 0.36 * t["dbh"]) / CELL
        i0, i1 = max(0, int(a - disc)), min(nx, int(a + disc) + 2)
        j0, j1 = max(0, int(b - disc)), min(ny, int(b + disc) + 2)
        if i0 >= i1 or j0 >= j1:
            continue
        u, v = np.ogrid[i0:i1, j0:j1]
        far = np.hypot(u - a, v - b) / disc
        win = (far <= 1) & (far < share[i0:i1, j0:j1])
        marks[i0:i1, j0:j1][win] = n
        share[i0:i1, j0:j1][win] = far[win]
    # Treetops well clear of every trunk belong to trees outside the inventory.
    peaks = (smooth == nd.maximum_filter(smooth, 9)) & (smooth > 12)
    # A big tree's highest point can sit well off its trunk, so scale by diameter.
    far, near = nd.distance_transform_edt(marks == 0, return_indices=True)
    reach = np.array([0] + [max(9, 0.62 * t["dbh"]) for t in trees])[marks[tuple(near)]]
    other = np.argwhere(peaks & (far * CELL > reach))
    for n, (a, b) in enumerate(other, len(trees) + 1):
        marks[a, b] = n
    label = watershed(-smooth, marks, mask=top > 5)
    owner = label[i, j]
    if points:
        # A third of the vegetation returns, for checking by eye: int16 east, north and
        # height in tenths of a foot from the box center, then the inventory row as uint16 (0 if none).
        inside = (p[:, 0] >= box[0]) & (p[:, 0] < box[2]) & (p[:, 1] >= box[1]) & (p[:, 1] < box[3])
        ids = np.where((owner > 0) & (owner <= len(trees)), owner - 1, -1)
        rows = np.array([t["row"] for t in trees] + [0], "<u2")[ids].view("<i2")
        xyz = np.c_[p[:, 0] - (box[0] + box[2]) / 2, p[:, 1] - (box[1] + box[3]) / 2, h] * 10
        cloud = np.c_[xyz.round().astype("<i2"), rows][inside][::3]
        points.write_bytes(cloud.astype("<i2").tobytes())
    order = np.argsort(owner, kind="stable")
    cut = np.searchsorted(owner[order], np.arange(1, len(trees) + 2))
    for n, t in enumerate(trees):
        mine = order[cut[n] : cut[n + 1]]
        t["returns"] = len(mine)
        if len(mine) < 25:
            continue
        mine = mine[below_gap(h[mine])]
        dx, dy, z = p[mine, 0] - t["e"], p[mine, 1] - t["n"], h[mine]
        r = np.hypot(dx, dy)
        sector = ((np.arctan2(dy, dx) / (2 * math.pi) * SECTORS + 0.5) // 1 % SECTORS).astype(int)
        spread = [float(np.percentile(r[sector == s], 92)) if (sector == s).sum() >= 4 else 0 for s in range(SECTORS)]
        t["height"] = round(float(np.percentile(z, 99.5)), 1)
        # Shrubs and signs under the crown pull a lower percentile down.
        t["base"] = round(float(np.percentile(z, 8)), 1)
        # Relative reach in six equal slices from the crown base to the top.
        bins = np.linspace(t["base"], t["height"], 7)
        slices = [r[(z >= a) & (z <= b)] for a, b in zip(bins, bins[1:])]
        wide = np.array([np.percentile(q, 85) if len(q) > 5 else 0 for q in slices])
        t["profile"] = [round(float(v), 2) for v in wide / max(wide.max(), 1)]
        t["spread"] = [round(v, 1) for v in spread]
        # How far the canopy's middle sits from the trunk.
        t["offset"] = round(float(np.hypot(np.median(dx), np.median(dy))), 1)
        t["radius"] = round(math.sqrt(sum(v * v for v in spread) / SECTORS), 1)
    return trees


def below_gap(z):
    """Keep returns under a clear vertical gap of 5 ft or more, when at most 15% lie
    above it. Those few are more likely a wire or a neighbour's branch than this
    tree's top. Smaller gaps are normal in a thinly sampled crown."""
    s = np.sort(z)
    for k in np.flatnonzero(np.diff(s) >= 5):
        if len(s) - k - 1 <= 0.15 * len(s):
            return z <= s[k]
    return np.ones(len(z), bool)


def fit(trees):
    """ln(size) = a + b ln(dbh), refitted without outliers. Outliers are flagged."""
    out = {}
    usable = [t for t in trees if t["dbh"] >= 3 and "height" in t]
    if len(usable) < 12:
        raise SystemExit("Too few measured trees in this box to fit size curves.")
    x = np.log([t["dbh"] for t in usable])
    bad = np.zeros(len(usable), bool)
    for key in ("height", "radius"):
        y, ok = np.log([t[key] for t in usable]), np.ones(len(usable), bool)
        for _ in range(8):
            b, a = np.polyfit(x[ok], y[ok], 1)
            e = y - a - b * x
            s = 1.4826 * np.median(np.abs(e[ok] - np.median(e[ok])))
            ok = np.abs(e) < 2.5 * s
        out[key] = dict(a=round(float(a), 4), b=round(float(b), 4), scatter=round(float(s), 3), trees=int(ok.sum()))
        bad |= ~ok
    flagged = {id(t) for t, k in zip(usable, bad) if k}
    for t in trees:
        t["source"] = "estimate" if "height" not in t or t["dbh"] < 3 or id(t) in flagged else "lidar"
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("box", nargs=4, type=float)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--points", type=Path, help="also write a sample of returns for the pilot page")
    a = ap.parse_args()
    inv = json.load(gzip.open(HERE.parent / "walk/tree-inventory.json.gz"))
    e0, n0, e1, n1 = a.box
    trees = []
    for x, y, dbh, name, _id, row in inv["records"]:
        e, n = 761000 + x / 10, 2963000 + y / 10
        if e0 - MARGIN <= e <= e1 + MARGIN and n0 - MARGIN <= n <= n1 + MARGIN:
            trees.append(dict(row=row, e=e, n=n, dbh=dbh, name=inv["names"][name]))
    measure(a.box, trees, a.points)
    trees = [t for t in trees if e0 <= t["e"] < e1 and n0 <= t["n"] < n1]
    curves = fit(trees)
    # Neighbours, with unmeasured trees at the size the page will estimate for them.
    from neighbors import crowding
    size = lambda t, k: math.exp(curves[k]["a"] + curves[k]["b"] * math.log(t["dbh"] if t["dbh"] > 0 else 2))
    crowns = []
    for t in trees:
        seen = t["source"] == "lidar"
        height = t["height"] if seen else size(t, "height")
        crowns.append(dict(e=t["e"], n=t["n"], height=height, base=t["base"] if seen else min(height * 0.32, 14), measured=seen,
                           reach=[max(v, 0.3 * t["radius"]) for v in t["spread"]] if seen else [max(1.2, size(t, "radius"))] * SECTORS))
    for i, (caps, tops) in crowding(crowns).items():
        trees[i]["near"] = [*(round(float(v) * 2) for v in caps), *(round(float(v)) for v in tops)]
    a.out.write_text(json.dumps(dict(
        box=a.box, inventory=dict(date=inv["date"], sha256=inv["sha256"]),
        lidar="USGS Central Eastern Massachusetts 2021, flown March 20 to April 24, 2021",
        curves=curves, trees=trees), indent=1) + "\n")
    print(curves)
    print(len(trees), "trees,", sum(t["source"] == "lidar" for t in trees), "measured")


if __name__ == "__main__":
    main()
