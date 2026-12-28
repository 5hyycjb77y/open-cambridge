#!/usr/bin/env python3
"""Find trees outside the City inventory in the 2021 lidar, one reviewed area at a time.

  python tree-models/yard.py            # rebuilds every area in yard-trees.json

measure.py already separates these crowns so they do not swell the street trees beside
them. This keeps them. Each area in yard-trees.json has a box (EPSG:2249) and a list of
crowns that a reviewer left out after comparing City aerials. The rest are measured here.
Needs the packages listed in tree-models/README.md. See that file for the limits.
"""
import gzip, json, math, re
from pathlib import Path

import numpy as np
import shapefile, shapely, shapely.ops
from scipy import ndimage as nd
from skimage.segmentation import watershed

from measure import CELL, MARGIN, SECTORS, below_gap, heights, lidar

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FILE = HERE / "yard-trees.json"
# A smaller or lower crown is as likely to be a hedge, a wire or a pole.
HEIGHT, RADIUS, RETURNS = 15, 5, 40
# Closer than this to an inventory trunk, a crown is probably part of that tree.
APART = 10
# With known trunks hidden, crown middles fell a median of 4 to 5 ft from them.
NUDGE = 6
SOLID = {"BASEMAP_Buildings": 1.5, "BASEMAP_Porches": 1, "BASEMAP_Decks": 1, "BASEMAP_Stairs": 0.5}
PAVED = {"BASEMAP_Driveways": 0, "BASEMAP_ParkingLots": 0, "BASEMAP_Roads": 0, "BASEMAP_Sidewalks": 0}


def shapes(name, box):
    with shapefile.Reader(str(ROOT / "sources" / f"{name}.shp.zip")) as f:
        for i in range(len(f)):
            # Known empty physical row, as in lots/geometry.py.
            if (name, i + 1) == ("BASEMAP_Buildings", 18210):
                continue
            g = f.shape(i)
            if g.points and g.bbox[0] < box[2] and g.bbox[2] > box[0] and g.bbox[1] < box[3] and g.bbox[3] > box[1]:
                yield shapely.make_valid(shapely.geometry.shape(g.__geo_interface__))


def inventory(box):
    data = json.loads(gzip.decompress((ROOT / "walk/tree-inventory.json.gz").read_bytes()))
    at = ((761000 + x / 10, 2963000 + y / 10, dbh) for x, y, dbh, *_ in data["records"])
    return [t for t in at if box[0] - MARGIN <= t[0] <= box[2] + MARGIN and box[1] - MARGIN <= t[1] <= box[3] + MARGIN]


def crowns(box, trunks):
    """East, north and height of the returns in each crown that no inventory trunk explains.

    The split follows measure.measure(). It is repeated because the city cache is keyed
    to that file's exact contents, so editing it would discard every measurement.
    """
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
    marks, share = np.zeros((nx, ny), int), np.full((nx, ny), np.inf)
    u, v = np.ogrid[:nx, :ny]
    for n, (e, north, dbh) in enumerate(trunks, 1):
        far = np.hypot(u - (e - x0) / CELL + 0.5, v - (north - y0) / CELL + 0.5) / (max(2.2, 0.36 * dbh) / CELL)
        win = (far <= 1) & (far < share)
        marks[win], share[win] = n, far[win]
    peaks = (smooth == nd.maximum_filter(smooth, 9)) & (smooth > 12)
    far, near = nd.distance_transform_edt(marks == 0, return_indices=True)
    reach = np.array([0] + [max(9, 0.62 * t[2]) for t in trunks])[marks[tuple(near)]]
    for n, (a, b) in enumerate(np.argwhere(peaks & (far * CELL > reach)), len(trunks) + 1):
        marks[a, b] = n
    owner = watershed(-smooth, marks, mask=top > 5)[i, j]
    order = np.argsort(owner, kind="stable")
    for mine in np.split(order, np.flatnonzero(np.diff(owner[order])) + 1):
        if owner[mine[0]] > len(trunks) and len(mine) >= RETURNS:
            mine = mine[below_gap(h[mine])]
            yield p[mine, 0], p[mine, 1], h[mine]


def curve():
    c = json.loads((HERE / "city-fit.json").read_text())["curves"]["*"]
    return c["height"], c["radius"]


def shape(e, n, x, y, z):
    """The 17 numbers of walk/tree-shapes.json.gz, about a trunk at e, n."""
    dx, dy = x - e, y - n
    r = np.hypot(dx, dy)
    sector = ((np.arctan2(dy, dx) / (2 * math.pi) * SECTORS + 0.5) // 1 % SECTORS).astype(int)
    spread = np.array([np.percentile(r[sector == s], 92) if (sector == s).sum() >= 4 else 0 for s in range(SECTORS)])
    if (spread > 0).sum() < 5:
        return None
    # As in city.py, one long arm means the split leaked into a neighbour.
    spread = np.minimum(spread, min(55, 1.6 * np.median(spread[spread > 0])))
    top, base = np.percentile(z, 99.5), np.percentile(z, 8)
    bins = np.linspace(base, top, 7)
    slices = [r[(z >= a) & (z <= b)] for a, b in zip(bins, bins[1:])]
    wide = np.array([np.percentile(q, 85) if len(q) > 5 else 0 for q in slices])
    # Nobody measured the trunk. Read it back from the city's size curves.
    (ha, hb, _), (ra, rb, _) = curve()
    radius = math.sqrt((spread**2).mean())
    dbh = math.exp(((math.log(top) - ha) / hb + (math.log(radius) - ra) / rb) / 2)
    row = [min(max(dbh, 2), 40) * 10, top, base, *(2 * spread), *(20 * wide / max(wide.max(), 1))]
    return [round(float(v)) for v in row]


def find(box):
    """Every candidate crown in the box, with a reason where the rules leave it out."""
    trunks = inventory(box)
    parcels = shapely.union_all(list(shapes("ASSESSING_ParcelsFY2027", box)))
    solid = [g.buffer(d) for name, d in SOLID.items() for g in shapes(name, box)]
    taken = shapely.union_all(solid + [g for name in PAVED for g in shapes(name, box)])
    for x, y, z in crowns(box, trunks):
        e, n = float(np.median(x)), float(np.median(y))
        if not (box[0] <= e < box[2] and box[1] <= n < box[3]):
            continue
        at = shapely.Point(e, n)
        t = dict(e=round(e), n=round(n), returns=len(z))
        height, radius = np.percentile(z, 99.5), np.percentile(np.hypot(x - e, y - n), 85)
        t["radius"] = float(radius)
        if height < HEIGHT or radius < RADIUS:
            t["out"] = "too small"
        elif min((math.hypot(a - e, b - n) for a, b, _ in trunks), default=99) < APART:
            t["out"] = "beside an inventory trunk"
        elif not parcels.contains(at):
            t["out"] = "outside every parcel"
        else:
            if taken.contains(at):
                room = (at.buffer(NUDGE) & parcels) - taken
                if room.is_empty:
                    t["out"] = "no open ground for a trunk"
                else:
                    spot = shapely.ops.nearest_points(room, at)[0]
                    t["moved"] = round(spot.distance(at), 1)
                    t["e"], t["n"] = round(spot.x, 1), round(spot.y, 1)
            if "out" not in t:
                t["row"] = shape(t["e"], t["n"], x, y, z)
                if not t["row"]:
                    t["out"] = "crown is one-sided"
        yield t


def main():
    data = json.loads(FILE.read_text())
    for area in data["areas"]:
        out = {tuple(o["at"]) for o in area["left_out"]}
        kept = [t for t in find(area["box"]) if "out" not in t]
        gone = out - {(round(t["e"]), round(t["n"])) for t in kept}
        if gone:
            raise SystemExit(f"{area['name']}: no crown now stands at {sorted(gone)}. Review the area again.")
        area["trees"] = [[t["e"], t["n"], t["row"]] for t in kept if (round(t["e"]), round(t["n"])) not in out]
        print(area["name"], len(area["trees"]), "trees,", len(out), "left out by review")
    text = json.dumps(data, indent=1, ensure_ascii=False)
    FILE.write_text(re.sub(r"\[\s+([^\[\]{}\"]*?)\s+\]", lambda m: "[" + " ".join(m[1].split()) + "]", text) + "\n")


if __name__ == "__main__":
    main()
