#!/usr/bin/env python3
"""Measure every inventoried street tree, then pack the shapes that Walk loads.

  python tree-models/city.py measure     # resumable, about 1.6 GB of public lidar
  python tree-models/city.py pack        # writes walk/tree-shapes.json.gz

Records stay in the order of walk/tree-inventory.json.gz. See README.md for the limits.
"""
import collections, gzip, hashlib, json, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
TILE = 1200
INVENTORY = json.loads(gzip.decompress((ROOT / "walk/tree-inventory.json.gz").read_bytes()))


def cache_for(inventory):
    # A tile depends on nearby trunks too. A reordered inventory, changed
    # margin or different crown algorithm must invalidate the measurements.
    # The viewer checks site dates after matching. They do not affect the laser
    # returns or trunk geometry, so adding them need not invalidate every tile.
    inputs = {k: v for k, v in inventory.items() if k != "sites"}
    key = hashlib.sha256(json.dumps(inputs, separators=(",", ":")).encode())
    key.update(str(TILE).encode())
    key.update((HERE / "measure.py").read_bytes())
    return HERE / "work/city" / key.hexdigest()


OUT = cache_for(INVENTORY)


def tiles():
    keys = collections.Counter()
    for x, y, *_ in INVENTORY["records"]:
        keys[(x // (TILE * 10), y // (TILE * 10))] += 1
    return [k for k, _ in keys.most_common()]


def one(key):
    from measure import MARGIN, measure

    dest = OUT / f"{key[0]}_{key[1]}.json"
    if dest.exists():
        return key, None
    e0, n0 = 761000 + key[0] * TILE, 2963000 + key[1] * TILE
    box = (e0, n0, e0 + TILE, n0 + TILE)
    trees = []
    for i, (x, y, dbh, *_rest) in enumerate(INVENTORY["records"]):
        e, n = 761000 + x / 10, 2963000 + y / 10
        if box[0] - MARGIN <= e < box[2] + MARGIN and box[1] - MARGIN <= n < box[3] + MARGIN:
            trees.append(dict(i=i, e=e, n=n, dbh=dbh, own=(x // (TILE * 10), y // (TILE * 10)) == key))
    try:
        measure(box, trees)
    except Exception as error:
        return key, repr(error)
    part = dest.with_suffix(".part")
    part.write_text(json.dumps([t for t in trees if t["own"]]))
    part.rename(dest)
    return key, None


def robust(x, y):
    """Straight line in logs, refitted without outliers. Returns a, b, scatter."""
    ok = np.ones(len(x), bool)
    for _ in range(8):
        b, a = np.polyfit(x[ok], y[ok], 1)
        e = y - a - b * x
        s = max(0.08, 1.4826 * np.median(np.abs(e[ok] - np.median(e[ok]))))
        ok = np.abs(e) < 2.5 * s
    return float(a), float(b), float(s)


def measurements(out, inventory):
    trees = sorted((t for f in out.glob("*.json") for t in json.loads(f.read_text())), key=lambda t: t["i"])
    records = inventory["records"]
    if [t["i"] for t in trees] != list(range(len(records))):
        raise SystemExit(f"Expected one measurement per tree, got {len(trees)} for {len(records)}. Run measure again.")
    for t, (x, y, dbh, *_) in zip(trees, records):
        if (t["e"], t["n"], t["dbh"]) != (761000 + x / 10, 2963000 + y / 10, dbh):
            raise SystemExit(f"Stale measurement for tree index {t['i']}. Remove {out} and run measure again.")
    return trees


def pack():
    from neighbors import crowding

    trees = measurements(OUT, INVENTORY)
    for t in trees:
        name = INVENTORY["names"][INVENTORY["records"][t["i"]][3]][2]
        t["species"], t["genus"] = name, name.split(" ")[0]
        # A crown well off its trunk, or a sliver of one, is likely someone else's.
        t["sound"] = "height" in t and sum(v > 0 for v in t["spread"]) >= 5 and t["height"] > 7 and t["offset"] < max(4, 0.65 * t["radius"]) and t["height"] < 9 * max(t["radius"], 0.5)
    groups = collections.defaultdict(list)
    for t in trees:
        if t["dbh"] >= 3 and t["sound"]:
            for key in ("*", t["genus"], t["species"]):
                if key:
                    groups[key].append(t)
    curves = {}
    for key, g in groups.items():
        x = np.log([t["dbh"] for t in g])
        # A curve needs enough trees over a wide enough range of trunks.
        if key != "*" and (len(g) < 60 or np.percentile(x, 90) - np.percentile(x, 10) < 0.7):
            continue
        h, r = (robust(x, np.log([t[k] for t in g])) for k in ("height", "radius"))
        if key == "*" or (0.35 < h[1] < 1.2 and 0.2 < r[1] < 1.5):
            curves[key] = (h, r, len(g))
    rows, tally, crowns = [], collections.Counter(), []
    for t in trees:
        h, r, _ = curves.get(t["species"]) or curves.get(t["genus"]) or curves["*"]
        dbh, use = t["dbh"], False
        if t["sound"] and dbh >= 3:
            use = all(abs(np.log(t[k]) - c[0] - c[1] * np.log(dbh)) < 2.7 * c[2] for k, c in (("height", h), ("radius", r)))
        elif t["sound"] and dbh <= 0 and t["returns"] >= 40 and t["offset"] < 0.4 * t["radius"]:
            # No recorded trunk. Infer one from the crown if height and spread agree.
            a, b = (np.log(t["height"]) - h[0]) / h[1], (np.log(t["radius"]) - r[0]) / r[1]
            use = abs(a - b) < 0.8 and 1 < (a + b) / 2 < 3.9
            dbh = round(float(np.exp((a + b) / 2)), 1) if use else dbh
        if use:
            tally["lidar, trunk inferred" if t["dbh"] <= 0 else "lidar"] += 1
            # One long arm means the canopy split leaked along a neighbour's limbs.
            cap = min(55, 1.6 * float(np.median([v for v in t["spread"] if v > 0])))
            rows.append([round(dbh * 10), round(t["height"]), round(t["base"]),
                         *(round(min(v, cap) * 2) for v in t["spread"]), *(round(v * 20) for v in t["profile"])])
        else:
            tally["estimate, no trunk size" if dbh <= 0 else "estimate"] += 1
            size = min(max(dbh, 1), 45) if dbh > 0 else 2.5
            rows.append([round(size * 10), round(float(np.exp(h[0] + h[1] * np.log(size)))),
                         max(2, round(2 * float(np.exp(r[0] + r[1] * np.log(size)))))])
    for t, row in zip(trees, rows):
        measured = len(row) > 3
        crowns.append(dict(e=t["e"], n=t["n"], height=row[1], base=row[2] if measured else min(row[1] * 0.3, 14),
                           reach=[v / 2 for v in row[3:11]] if measured else [row[2] / 2] * 8, measured=measured))
    # Kept apart from the rows, so a measured crown stays as the lidar saw it.
    near = {i: [*(round(v * 2) for v in caps), *(round(v) for v in tops)] for i, (caps, tops) in crowding(crowns).items()}
    data = dict(date=INVENTORY["date"], sha256=INVENTORY["sha256"],
                lidar="USGS Central Eastern Massachusetts 2021, flown March 20 to April 24, 2021", rows=rows, near=near)
    raw = gzip.compress(json.dumps(data, separators=(",", ":")).encode(), compresslevel=9, mtime=0)
    (ROOT / "walk/tree-shapes.json.gz").write_bytes(raw)
    summary = dict(trees=len(rows), sources=dict(tally), crowded=len(near), bytes=len(raw), curves={
        k: dict(height=[round(v, 3) for v in h], radius=[round(v, 3) for v in r], trees=n) for k, (h, r, n) in sorted(curves.items())})
    (HERE / "city-fit.json").write_text(json.dumps(summary, indent=1) + "\n")
    print(json.dumps({k: v for k, v in summary.items() if k != "curves"}), len(curves), "curves")


if __name__ == "__main__":
    if sys.argv[1:] == ["measure"]:
        OUT.mkdir(parents=True, exist_ok=True)
        todo = tiles()
        failed = 0
        with Pool(4) as pool:
            for n, (key, error) in enumerate(pool.imap_unordered(one, todo), 1):
                failed += bool(error)
                print(n, "of", len(todo), key, error or "ok", flush=True)
        sys.exit(bool(failed))
    elif sys.argv[1:] == ["pack"]:
        pack()
    else:
        sys.exit(__doc__)
