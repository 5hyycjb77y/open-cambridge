#!/usr/bin/env python3
"""Build one town past the city line as scenery: python3 neighbors/build.py TOWN INPUTS

TOWN names a file in neighbors/, such as somerville. INPUTS holds the downloads from fetch.py. Writes
walk/neighbors/TOWN.json.gz and TOWN-ground.webp. Needs numpy, scipy, shapely 2.1 and Pillow.
Local feet, as in boston/build.py, whose roof and ground measuring this shares.
"""
import gzip
import json
import math
import sys
from pathlib import Path

import numpy as np
import shapely
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.spatial import cKDTree
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "boston"))
import build as boston  # noqa: E402  (boston/build.py)
from build import OX, OY, massing, polygons, shape  # noqa: E402

CELL, PIXEL = 50, 8         # feet between ground points, feet per pixel of the ground picture
FRINGE = 190                # Cambridge's own map carries on about this far past the city line
HILLS = [-13780, -10180, 13480, 10180]  # where data/terrain.json has measured ground


def outline(config, folder):
    """The town's land, less what Cambridge and Boston already draw."""
    towns = {f["attributes"]["TOWN"]: shape(f) for f in json.loads((folder / "towns.json").read_text())}
    cambridge = shapely.make_valid(towns["CAMBRIDGE"])
    if "town" in config:
        land = towns[config["town"]]
    else:
        hoods = {f["attributes"]["name"]: shape(f) for f in json.loads((folder / "hoods.json").read_text())}
        land = unary_union([hoods[n] for n in config["neighborhoods"]] +
                           [hoods[n].intersection(cambridge.buffer(d)) for n, d in config.get("within", {}).items()])
    return shapely.make_valid(land).buffer(0), cambridge


def main(name, folder):
    config = json.loads((ROOT / "neighbors" / (name + ".json")).read_text())
    WEST, SOUTH, EAST, NORTH = boston.WEST, boston.SOUTH, boston.EAST, boston.NORTH = config["box"]
    load = lambda n: json.loads((folder / n).read_text())
    whole, cambridge = outline(config, folder)
    whole = whole.intersection(box(WEST, SOUTH, EAST, NORTH))
    done = json.loads(gzip.decompress((ROOT / "walk/boston.json.gz").read_bytes()))
    spots = np.array(done["points"]).reshape(-1, 3)[:, :2]
    drawn = shapely.union_all(shapely.polygons(spots[np.array(done["tris"]).reshape(-1, 3)])).buffer(1)
    land = whole.difference(cambridge.buffer(FRINGE)).difference(drawn).simplify(4)
    land = unary_union([p for p in polygons(land) if p.area > 40000])

    lidar = {k: np.load(folder / (k + ".npz")) for k in ("b6", "g2", "t5")}
    grid = boston.ground_heights(lidar["g2"])
    level = boston.sampler(grid)

    # Ground: runs of whole squares, then triangles for squares the edge cuts.
    cols, rows = (EAST - WEST) // CELL, (NORTH - SOUTH) // CELL
    i, j = np.meshgrid(np.arange(cols), np.arange(rows))
    squares = shapely.box(WEST + i * CELL, SOUTH + j * CELL, WEST + (i + 1) * CELL, SOUTH + (j + 1) * CELL)
    shapely.prepare(land)
    full = shapely.contains(land, squares) if not land.is_empty else np.zeros(i.shape, bool)
    part = shapely.intersects(land, squares) & ~full if not land.is_empty else full
    runs, cut = [], []
    for r in range(rows):
        edge = np.flatnonzero(np.diff(np.r_[0, full[r].astype(int), 0]))
        for a, b in zip(edge[::2], edge[1::2]):
            runs += [r, int(a), int(b) - 1]
    for s in squares[part]:
        for p in polygons(land.intersection(s)):
            for t in polygons(shapely.constrained_delaunay_triangles(p)):
                q = [(round(x), round(y)) for x, y in shapely.geometry.polygon.orient(t).exterior.coords[:3]]
                if len(set(q)) == 3:
                    cut += [v for c in q for v in c]

    # Buildings: measured roofs over mapped outlines, skipping what Cambridge's or Boston's data holds.
    here = whole.buffer(5)
    shapely.prepare(here)
    mine = [Polygon(np.array(p[0]).reshape(-1, 2) - (OX, OY)).buffer(0) for b in json.loads((ROOT / "buildings.json").read_text()) for p in b[3]]
    theirs = [Polygon(np.array(ring).reshape(-1, 2) / 2).buffer(0) for _, steps in done["buildings"] for ring in steps[0][1]]
    taken = mine + theirs
    known = shapely.STRtree(taken)
    tree = cKDTree(np.c_[lidar["b6"]["x"], lidar["b6"]["y"]])
    bx, by, bz = (lidar["b6"][k] for k in "xyz")
    out, walls, seen = [], [], []
    for p in sorted((shape(f) for f in load("b.json")), key=lambda p: -p.area):
        if p.is_empty or p.area < 350 or not here.contains(p.representative_point()):
            continue
        if any(p.distance(shapely.Point(m[:2])) < 5 for m in config.get("monuments", [])):
            continue  # drawn by hand
        if p.distance(cambridge) > 2500 and p.area < 600:
            continue  # garages and sheds, too far off to notice
        if any(taken[k].intersection(p).area > 0.3 * p.area for k in known.query(p)):
            continue
        if p.area > 9000:
            if any(q.intersection(p).area > 0.6 * p.area for q in seen if q.intersects(p)):
                continue
            seen.append(p)
        c = p.centroid
        k = np.array(tree.query_ball_point((c.x, c.y), max(math.hypot(x - c.x, y - c.y) for x, y in p.envelope.exterior.coords)), int)
        if not len(k):
            continue
        k = k[shapely.contains_xy(p, bx[k], by[k])]
        if len(k) < max(3, p.area / 900):
            continue  # torn down since the outline was drawn
        base = float(level(c.x, c.y))
        if float(np.percentile(bz[k], 95)) - base < 9:
            continue
        for q in polygons(p):
            m = shapely.contains_xy(q, bx[k], by[k])
            if m.sum() < 3 or q.area < 150:
                continue
            steps = [[round(h - base), [[round(2 * v) for v in np.array(s.exterior.coords[:-1]).ravel()] for s in polygons(g)]]
                     for h, g in massing(q, bx[k][m], by[k][m], bz[k][m]) if h - base > 6]
            if steps:
                out.append([round(base), steps])
                walls.append(q)

    # Trees: the highest leaf in each 34 ft square, clear of the walls. Farther off, only the taller ones.
    x, y, z = (lidar["t5"][k] for k in "xyz")
    z = z - level(x, y)
    ok = (z > 16) & (z < 95) & (x > WEST) & (x < EAST) & (y > SOUTH) & (y < NORTH)
    x, y, z = x[ok], y[ok], z[ok]
    cells = {}
    for n, key in enumerate(zip((x // 34).astype(int), (y // 34).astype(int))):
        if key not in cells or z[n] > z[cells[key]]:
            cells[key] = n
    top = [n for (a, b), n in cells.items()
           if not any(z[cells[q]] > z[n] for q in ((a + u, b + v) for u in (-1, 0, 1) for v in (-1, 0, 1)) if q in cells)]
    top = np.array(top)
    zone = whole.difference(cambridge.buffer(FRINGE))
    shapely.prepare(zone)
    top = top[shapely.contains_xy(zone, x[top], y[top])]
    away = shapely.distance(cambridge, shapely.points(x[top], y[top]))
    top = top[(away < 1800) | (z[top] > 42)]
    held = np.array(done["trees"]).reshape(-1, 3)[:, :2]
    if len(held):
        top = top[cKDTree(held).query(np.c_[x[top], y[top]])[0] > 25]
    index, trees = shapely.STRtree(walls + theirs), []
    for n in top:
        if not len(index.query(shapely.Point(x[n], y[n]), "dwithin", 9)):
            trees += [round(float(x[n])), round(float(y[n])), round(float(z[n]))]

    # The ground picture.
    W, H, S = (EAST - WEST) // PIXEL, (NORTH - SOUTH) // PIXEL, 2
    image = Image.new("RGB", (W * S, H * S), "#8f937c")
    canopy = np.zeros((H // 6 + 1, W // 6 + 1))
    np.add.at(canopy, (((NORTH - y) / PIXEL / 6).astype(int), ((x - WEST) / PIXEL / 6).astype(int)), 1)
    canopy = np.clip(ndimage.gaussian_filter(canopy, 1.2) / 26, 0, 1)
    image.paste(Image.new("RGB", image.size, "#708257"), (0, 0), Image.fromarray((canopy * 200).astype("uint8")).resize(image.size, Image.BICUBIC))
    draw = ImageDraw.Draw(image)
    def fill(g, color):
        for p in polygons(g):
            draw.polygon([((a - WEST) / PIXEL * S, (NORTH - b) / PIXEL * S) for a, b in p.exterior.coords], fill=color)
    for f in load("open.json"):
        fill(shape(f), "#6f8b4b")
    for f in load("water.json"):
        if f["attributes"]["POLY_CODE"] in (6, 8):  # open water, not marsh or mud flat
            fill(shape(f), "#5b8599")
    wide = {"1": 74, "2": 60, "3": 46, "4": 38, "5": 28}
    for f in load("roads.json"):
        for path in f["geometry"]["paths"]:
            line = [((a - OX - WEST) / PIXEL * S, (NORTH - b + OY) / PIXEL * S) for a, b in path]
            draw.line(line, fill="#696b6e", width=max(3, round(wide.get(f["attributes"]["ROAD_CLASS"], 26) / PIXEL * S)), joint="curve")
    folder_out = ROOT / "walk/neighbors"
    folder_out.mkdir(exist_ok=True)
    picture = folder_out / (name + "-ground.webp")
    image.resize((W, H), Image.LANCZOS).save(picture, quality=58, method=6)

    ring = max(polygons(whole.simplify(150)), key=lambda p: p.area).exterior.coords[:-1]
    data = {"about": f"{config['name']}, built by neighbors/build.py. Sources and limits: neighbors/README.md", "name": config["name"],
            "box": config["box"], "hills": HILLS, "near": [round(v) for p in ring for v in p], "wood": config["wood"], "runs": runs, "cut": cut,
            "grid": {"step": boston.STEP, "cols": grid.shape[1], "values": [round(float(v) * 10) for v in grid.ravel()]},
            "buildings": out, "trees": trees, "monuments": config.get("monuments", [])}
    raw = json.dumps(data, separators=(",", ":")).encode()
    packed = folder_out / (name + ".json.gz")
    packed.write_bytes(gzip.compress(raw, 9, mtime=0))
    print(name, len(out), "buildings,", len(trees) // 3, "trees,", int(full.sum()), "squares,", len(cut) // 6, "cut,",
          packed.stat().st_size // 1024, "KB,", picture.stat().st_size // 1024, "KB picture, ring", len(ring))


if __name__ == "__main__":
    main(sys.argv[1], Path(sys.argv[2]))
