#!/usr/bin/env python3
"""Pack the trees outside the City inventory, from the City's 2024 tree canopy map.

  python tree-models/yard.py measure ENVIRONMENTAL_TreeCanopy2024.shp.zip 0 3   # part 0 of 3
  python tree-models/yard.py pack ENVIRONMENTAL_TreeCanopy2024.shp.zip          # writes walk/yard-trees.json.gz

The map outlines each crown and gives its height. The 2021 lidar adds how high the leaves
start and where the crown is widest, where it agrees on the height. Run every part of
measure first. Parts can run at the same time. See README.md for the rules and limits.
"""
import gzip, hashlib, json, math, subprocess, sys
from pathlib import Path

import numpy as np
import shapefile, shapely, shapely.ops

from measure import SECTORS, below_gap, heights, lidar

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
URL = "https://gis.cambridgema.gov/download/shp/ENVIRONMENTAL_TreeCanopy2024.shp.zip"
SHA256 = "2d68e102b99acd794d4cb5a285e85762b402e0dcb2945a878fc9001f4a3b3123"
# Below this a crown is as likely to be a hedge or a shrub.
HEIGHT, RADIUS = 15, 5
APART = 6  # feet from a trunk that Walk already draws
# In 9,848 crowns holding one recorded trunk, 74% stood within half a radius of the middle.
SHIFT = 0.5
# The size curves come from 2021 crowns. On those same 9,848 they read this much too thick.
THICK = 1.26
CELL, TILE = 1.5, 1200
SOLID = {"BASEMAP_Buildings": 1.5, "BASEMAP_Porches": 1, "BASEMAP_Decks": 1, "BASEMAP_Stairs": 0.5}
FLAT = ("BASEMAP_Driveways", "BASEMAP_ParkingLots", "BASEMAP_Roads", "BASEMAP_Sidewalks", "HYDRO_WaterBodies")


def shapes(name):
    with shapefile.Reader(str(ROOT / "sources" / f"{name}.shp.zip")) as f:
        for i in range(len(f)):
            # Known empty physical row, as in lots/geometry.py.
            if (name, i + 1) == ("BASEMAP_Buildings", 18210):
                continue
            g = f.shape(i)
            if g.points:
                yield shapely.make_valid(shapely.geometry.shape(g.__geo_interface__))


def pieces(shape):
    """Quarter a shape until each part is simple. A road polygon can span a whole neighborhood."""
    if shapely.get_num_coordinates(shape) <= 200:
        return [shape]
    a, b, c, d = shape.bounds
    x, y = (a + c) / 2, (b + d) / 2
    parts = (shapely.clip_by_rect(shape, *box) for box in ((a, b, x, y), (x, b, c, y), (a, y, x, d), (x, y, c, d)))
    return [q for part in parts if not part.is_empty for q in pieces(part)]


def canopy(path):
    """Every mapped crown, as polygons and heights, in the order of the file."""
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise SystemExit(f"Not the checked copy of {URL}. Compare it before updating the hash.")
    with shapefile.Reader(str(path)) as f:
        rows = [(shapely.make_valid(shapely.geometry.shape(r.shape.__geo_interface__)), r.record["Height_ft"])
                for r in f.iterShapeRecords() if r.shape.points]
    return np.array([g for g, _ in rows]), np.array([h for _, h in rows], float)


def drawn():
    """Trunks Walk draws already: the inventory, sourced extras and trees set by hand in a scene."""
    data = json.loads(gzip.decompress((ROOT / "walk/tree-inventory.json.gz").read_bytes()))
    at = [(761000 + r[0] / 10, 2963000 + r[1] / 10) for r in data["records"]]
    at += [(t["e"], t["n"]) for t in json.loads((HERE / "extra-trees.json").read_text())["trees"]]
    scenes = subprocess.run(["node", str(ROOT / "viewer/scene-trees.mjs")], check=True, capture_output=True, text=True).stdout
    return shapely.points(at + [(761000 + x, 2963000 + y) for x, y in json.loads(scenes)])


def hits(tree, points):
    return np.bincount(tree.query(points, predicate="intersects")[0], minlength=len(points)) > 0


def choose(crowns, tall):
    """Trunk places for the crowns to draw, with a count of what each rule removed."""
    tally = {"mapped crowns": len(crowns)}
    radius, middle = np.sqrt(shapely.area(crowns) / math.pi), shapely.centroid(crowns)
    keep = (tall >= HEIGHT) & (radius >= RADIUS)
    tally["under 15 ft tall or 5 ft in radius"] = int((~keep).sum())

    def drop(name, out):
        tally[name] = int((keep & out).sum())
        keep[out] = False

    known = drawn()
    held = np.zeros(len(crowns), bool)
    held[np.unique(shapely.STRtree(crowns).query(known, predicate="intersects")[1])] = True
    drop("holds a tree Walk already draws", held)
    lots = shapely.STRtree(list(shapes("ASSESSING_ParcelsFY2027")))
    drop("middle outside every parcel", ~hits(lots, middle))
    gone = json.loads((HERE / "yard-gone.json").read_text())["trees"]
    away = shapely.distance(middle[:, None], shapely.points([t["at"] for t in gone])[None, :])
    drop("gone in the 2026 aerial", (away < radius[:, None] * SHIFT).any(axis=1))
    solid = [g for name, d in SOLID.items() for g in shapely.buffer(list(shapes(name)), d)]
    solid = np.array([q for g in solid + [g for name in FLAT for g in shapes(name)] for q in pieces(g)])
    ground, trunks = shapely.STRtree(solid), shapely.STRtree(known)
    spots, stuck, near, moved = {}, 0, 0, 0
    for i in np.flatnonzero(keep):
        # Look for open ground near the middle, still under the crown.
        c, at = crowns[i], middle[i]
        room = c & at.buffer(max(1, SHIFT * radius[i]))
        room = room - shapely.union_all(solid[ground.query(room, predicate="intersects")])
        room = room - shapely.union_all(shapely.buffer(known[trunks.query(room, predicate="dwithin", distance=APART)], APART))
        if room.is_empty:
            stuck += 1
            continue
        spots[int(i)] = shapely.ops.nearest_points(room, at)[0]
        moved += spots[int(i)].distance(at) > 0.1
    tally["no open ground for a trunk"] = stuck
    tally["drawn"] = len(spots)
    tally["of those, trunk moved off the middle"] = moved
    return spots, radius, tally


# Three rays a sector, so one notch in the outline does not decide it.
TURNS = (np.arange(SECTORS)[:, None] + (-0.25, 0, 0.25)).ravel() * 2 * math.pi / SECTORS


def reach(crown, at):
    """Distance from the trunk to the crown's edge in eight directions, in feet."""
    start = np.tile((at.x, at.y), (len(TURNS), 1))
    rays = shapely.linestrings(np.stack([start, start + 150 * np.c_[np.cos(TURNS), np.sin(TURNS)]], axis=1))
    xy, ray = shapely.get_coordinates(shapely.intersection(rays, crown), return_index=True)
    far = np.zeros(len(TURNS))
    np.maximum.at(far, ray, np.hypot(*(xy - start[0]).T))
    return np.median(far.reshape(SECTORS, 3), axis=1)


def work(part=None):
    folder = HERE / "work/yard"
    folder.mkdir(parents=True, exist_ok=True)
    return folder if part is None else folder / f"{part}.json"


def measure(path, part, parts):
    """Base and outline of each large crown in the 2021 lidar, one strip of tiles at a time."""
    crowns, tall = canopy(path)
    middle = shapely.get_coordinates(shapely.centroid(crowns))
    big = np.flatnonzero(tall >= HEIGHT)
    tile = np.floor((middle - (761000, 2963000)) / TILE).astype(int)
    keys = sorted({tuple(t) for t in tile[big].tolist()})[part::parts]
    out = {}
    for n, key in enumerate(keys, 1):
        mine = big[(tile[big] == key).all(axis=1)]
        x0, y0, x1, y1 = shapely.total_bounds(crowns[mine])
        x0, y0 = x0 - 20, y0 - 20
        p = lidar((x0, y0, x1 + 20, y1 + 20))
        if not (p[:, 3] == 2).any():
            continue
        h = heights(p, x0, y0, math.ceil((x1 + 20 - x0) / CELL), math.ceil((y1 + 20 - y0) / CELL))
        green = np.isin(p[:, 3], (3, 4, 5)) & (h > 5) & (h < 130)
        p, h = p[green], h[green]
        at, crown = shapely.STRtree(crowns[mine]).query(shapely.points(p[:, :2]), predicate="intersects")
        order = np.argsort(crown, kind="stable")
        at, crown = at[order], crown[order]
        for got in np.split(np.arange(len(at)), np.flatnonzero(np.diff(crown)) + 1):
            if len(got) < 40:
                continue
            i, q = mine[crown[got[0]]], at[got]
            z, r = h[q], np.hypot(*(p[q, :2] - middle[i]).T)
            fine = below_gap(z)
            z, r = z[fine], r[fine]
            top, base = np.percentile(z, 98), np.percentile(z, 8)
            bins = np.linspace(base, np.percentile(z, 99.5), 7)
            slices = [r[(z >= a) & (z <= b)] for a, b in zip(bins, bins[1:])]
            wide = np.array([np.percentile(s, 85) if len(s) > 5 else 0 for s in slices])
            out[int(i)] = [round(float(top), 1), round(float(base), 1), *(round(float(v), 2) for v in wide / max(wide.max(), 1))]
        print(part, n, "of", len(keys), flush=True)
    work(f"{part}-{parts}").write_text(json.dumps(out))


def pack(path):
    crowns, tall = canopy(path)
    spots, radius, tally = choose(crowns, tall)
    files = sorted(work().glob("*-*.json"))
    parts = {int(f.stem.split("-")[1]) for f in files}
    if len(parts) != 1 or len(files) != parts.pop():
        raise SystemExit("Run every part of measure first, all with the same number of parts.")
    seen = {int(k): v for f in files for k, v in json.loads(f.read_text()).items()}
    curve = json.loads((HERE / "city-fit.json").read_text())["curves"]["*"]
    (ha, hb, _), (ra, rb, _) = curve["height"], curve["radius"]
    # The 2021 crown is only trusted for shape where its height agrees with 2024.
    good = {i: seen[i] for i in spots if i in seen and abs(seen[i][0] - tall[i]) < 0.35 * tall[i]}
    usual = np.median([[v[1] / v[0], *v[2:]] for v in good.values()], axis=0)
    rows = []
    for i, at in spots.items():
        spread = reach(crowns[i], at)
        # As in city.py, one long arm means the split followed a neighbour's limb.
        spread = np.minimum(spread, min(55, 1.6 * np.median(spread)))
        dbh = math.exp(((math.log(tall[i]) - ha) / hb + (math.log(radius[i]) - ra) / rb) / 2) / THICK
        base, wide = (good[i][1] / good[i][0], good[i][2:]) if i in good else (usual[0], None)
        rows.append([round((at.x - 761000) * 10), round((at.y - 2963000) * 10), round(min(max(dbh, 2), 45) * 10), round(tall[i]),
                     round(min(base, 0.8) * tall[i]), *(round(2 * v) for v in spread), *([0] * 6 if wide is None else (round(20 * v) for v in wide))])
    rows.sort(key=lambda r: (r[0] // 3000, r[1]))
    tally["crown shape refined with 2021 lidar"] = len(good)
    # Columns pack smaller than rows. A crown without a lidar outline has zeros there and takes the usual one.
    data = dict(source=URL, sha256=SHA256, usual=[round(20 * v) for v in usual[1:]], columns=[list(c) for c in zip(*rows)])
    raw = gzip.compress(json.dumps(data, separators=(",", ":")).encode(), compresslevel=9, mtime=0)
    (ROOT / "walk/yard-trees.json.gz").write_bytes(raw)
    (HERE / "yard-fit.json").write_text(json.dumps(dict(source=URL, sha256=SHA256, bytes=len(raw), counts=tally), indent=1) + "\n")
    print(json.dumps(tally, indent=1), len(raw), "bytes")


if __name__ == "__main__":
    if sys.argv[1:2] == ["measure"] and len(sys.argv) == 5:
        measure(Path(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]))
    elif sys.argv[1:2] == ["pack"] and len(sys.argv) == 3:
        pack(Path(sys.argv[2]))
    else:
        sys.exit(__doc__)
