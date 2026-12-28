"""Recover City surface types for the existing Walk triangles, with separate tree wells."""
import argparse
from collections import Counter, defaultdict
import gzip
import json
import math
from pathlib import Path
import sys

import numpy as np
import shapely as sh

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import streets

# Keep the spelling in the archive. Blank, bridge and OPWALK retain the generic finish.
MATERIAL = {"SW-CONCRETE": 1, "SW-BRICK": 2, "SW-BITMINOUS": 3}


def direction(poly):
    # Principal long edge direction modulo 180 degrees. Put the long side of
    # each brick across the walk. A fourth-angle mean alone can swap axes.
    a, b = 0., 0.
    for ring in streets.polys(poly):
        coords = list(ring.exterior.coords)
        for (x, y, *_), (u, v, *_) in zip(coords, coords[1:]):
            dx, dy = u-x, v-y
            a += dx*dx - dy*dy
            b += 2*dx*dy
    angle = math.atan2(b, a) / 2
    u, v = math.cos(angle), math.sin(angle)
    xy = sh.get_coordinates(poly)
    along = xy[:, 0]*u + xy[:, 1]*v
    across = xy[:, 1]*u - xy[:, 0]*v
    area = (along.max()-along.min()) * (across.max()-across.min())
    return round(angle * 100000) if poly.area > .55 * area else None


def flat(ring):
    return list(zip(ring[::2], ring[1::2]))


def curb_runs(curbs):
    """Group straight curb edges that share a bearing. Lengths are tenths of a foot.

    Short edges are corner returns, driveway flares and tapers. They would turn
    the paving on the diagonal, so only edges of 15 ft or more set a direction.
    """
    edges = []
    for line in curbs:
        p = list(sh.LineString(flat(line)).simplify(5).coords)
        for a, b in zip(p, p[1:]):
            if math.dist(a, b) >= 150:
                edges.append((a, b))
    edges.sort(key=lambda e: (-math.dist(*e), e))
    lines = sh.linestrings(edges)
    tree = sh.STRtree(lines)
    bearing = [math.atan2(b[1]-a[1], b[0]-a[0]) for a, b in edges]
    run = [None] * len(edges)
    for i, ((x, y), _) in enumerate(edges):
        if run[i] is not None:
            continue
        # The longest edge fixes the bearing. Driveways and bump-outs along the
        # same frontage join it, so the courses carry on past each gap.
        run[i] = i
        u, v = math.cos(bearing[i]), math.sin(bearing[i])
        todo = [i]
        while todo:
            for j in sorted(tree.query(lines[todo.pop()], predicate="dwithin", distance=600)):
                turn = (bearing[j]-bearing[i]+math.pi/2) % math.pi - math.pi/2
                if run[j] is None and abs(turn) <= math.radians(2) and all(
                        abs((q-y)*u - (p-x)*v) <= 150 for p, q in edges[j]):
                    run[j] = i
                    todo.append(j)
    # Sample every four feet, once for the whole city.
    at, owner = [], []
    for i, (a, b) in enumerate(edges):
        n = math.ceil(math.dist(a, b) / 40)
        at.append(np.linspace(a, b, n + 1))
        owner += [round(((bearing[run[i]]+math.pi/2) % math.pi - math.pi/2) * 100000)] * (n + 1)
    at, first = np.unique(np.concatenate(at), axis=0, return_index=True)
    return sh.STRtree(sh.points(at)), np.array(owner)[first]


def sections(poly, runs):
    """Divide one walk piece by its nearest curb run, or return None without a curb."""
    tree, bearing = runs
    # A line from any point of the piece to its nearest sample keeps that same
    # nearest sample all the way, including where it leaves the piece. So only
    # samples as close as the worst gap along the outline can own any of it.
    outline = sh.points(sh.get_coordinates(sh.segmentize(poly, 50)))
    (_, hit), gap = tree.query_nearest(outline, max_distance=400, all_matches=False, return_distance=True)
    if not len(hit):
        return None
    # Opposite curbs and successive blocks rarely agree exactly. Fold bearings
    # within 2.5 degrees into the more common one so they don't show a seam.
    values, count = np.unique(bearing[hit], return_counts=True)
    use = {}
    def fold(b):
        return next((c for c in use.values() if abs((b-c+157080) % 314159 - 157080) <= 4363), b)
    for k in np.lexsort((values, -count)):
        use[int(values[k])] = fold(int(values[k]))
    if len(set(use.values())) == 1:
        return [(use[int(values[0])], poly)]
    near = np.sort(tree.query(poly, predicate="dwithin", distance=min(400, gap.max() + 50)))
    for b in np.unique(bearing[near]):
        use.setdefault(int(b), fold(int(b)))
    points = tree.geometries[near]
    cells = sh.get_parts(sh.voronoi_polygons(sh.multipoints(points),
                                             extend_to=sh.box(*poly.bounds).buffer(400)))
    cells = cells[sh.intersects(cells, poly)]
    owner = sh.STRtree(cells).query(points, predicate="intersects")
    groups = defaultdict(list)
    for k, c in zip(*owner):
        groups[use[int(bearing[near[k]])]].append(cells[c])
    parts = [[a, p] for a in sorted(groups)
             for p in streets.polys(sh.intersection(poly, sh.coverage_union_all(groups[a])))]
    # A small wedge reads as a patch. Give it to the longest adjoining section.
    while len(parts) > 1:
        i = min(range(len(parts)), key=lambda k: parts[k][1].area)
        if parts[i][1].area >= 10000:
            break
        _, small = parts.pop(i)
        shared = [sh.intersection(small, p).length for _, p in parts]
        j = max(range(len(parts)), key=shared.__getitem__)
        if not shared[j]:
            raise ValueError("Detached paving section")
        parts[j][1] = sh.union(small, parts[j][1])
    joined = [(a, p) for a in sorted({a for a, _ in parts})
              for p in streets.polys(sh.union_all([q for b, q in parts if a == b]))]
    if len(joined) == 1:
        return [(joined[0][0], poly)]
    # Straighten the sampled mitres. The surveyed outline must not move.
    cut = sh.coverage_simplify([p for _, p in joined], 15, simplify_boundary=False)
    return [(a, p) for (a, _), p in zip(joined, cut)]


def road_lids(data):
    # The corridor studies already draw the lids in paving-covers.json.
    # Use the same clearance, conservatively omitting split tile edges.
    def index(keys):
        def coords(ring):
            return list(zip(ring[::2], ring[1::2]))
        return sh.STRtree([sh.Polygon(coords(g[0]), [coords(r) for r in g[1:]])
                           for k in keys for g in data[k]])

    roads = index(["roads"])
    blocked = index(["walks", "islands", "footpaths", "parking", "drives"])
    occupied = defaultdict(list)
    for x, y, *_ in json.loads((HERE / "paving-covers.json").read_bytes()):
        occupied[x//28, y//28].append((x, y))
    lids = []
    rows = json.loads(gzip.decompress((HERE.parent / "grid/core.json.gz").read_bytes()))["rows"]
    for row in rows:
        if row[:2] != ["manhole", "wet_manholes"] or not row[4].startswith("In service."):
            continue
        x, y = row[8][0]
        pt = sh.Point(x, y)
        if not any(roads.geometries[i].boundary.distance(pt) >= 14
                   for i in roads.query(pt, predicate="within")):
            continue
        if blocked.query(pt, predicate="dwithin", distance=14).size:
            continue
        a, b = x//28, y//28
        if any((x-u)**2 + (y-v)**2 < 28**2 for i in range(a-1,a+2) for j in range(b-1,b+2)
               for u, v in occupied.get((i, j), ())):
            continue
        occupied[a, b].append((x, y))
        lids.append([x, y, row[2]])
    print(len(lids), "additional road covers")
    return lids


def extract():
    raw = streets.source(HERE.parent / "sources", "BASEMAP_Sidewalks", False)
    data = json.loads(gzip.decompress((HERE / "streets.json.gz").read_bytes()))
    stats, types = Counter(), Counter()
    walks, wells, labels, cuts, shapes = [], [], [], [], []
    for row, feature in streets.read(raw, ["TYPE"], stats):
        geom = sh.geometry.shape(feature.__geo_interface__)
        if row.TYPE == "TREE-WELL":
            # The well is a separate area, not a record of a tree or a grate.
            streets.add_surface(geom, .12, wells, stats)
            continue
        start = len(walks)
        streets.add_surface(geom, .35, walks, stats)
        # One City polygon can wrap a corner or a whole block. Follow the curb
        # beside each part. Away from any curb use the long axis of the walk.
        angle = direction(geom) if geom.is_valid else None
        for part in walks[start:]:
            types[row.TYPE] += 1
            kind = MATERIAL.get(row.TYPE, 0)
            labels.append([row.oid+1, kind, angle])
            # Bituminous walks have no joints to line up.
            shapes.append(None if kind == 3 else
                          sh.Polygon(flat(part[0]), [flat(r) for r in part[1:]]))
    if walks != data["walks"]:
        raise ValueError("Sidewalk geometry or order changed. Check streets.py and the snapshot first.")
    runs = curb_runs(data["curbs"])
    for i, poly in enumerate(shapes):
        found = poly and sections(poly, runs)
        if not found:
            continue
        labels[i][2] = max(found, key=lambda f: f[1].area)[0]
        if len(found) > 1:
            cuts.append([i, [[a, [[round(v, 1) for p in r.coords[:-1] for v in p]
                                  for r in (p.exterior, *p.interiors)]] for a, p in found]])
    print(len(walks), "matched walk pieces", types, len(wells), "tree well pieces")
    print(len(cuts), "pieces follow more than one curb,", sum(len(c) for _, c in cuts), "sections")
    return dict(labels=labels, cuts=cuts, wells=wells, lids=road_lids(data))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = extract()
    path = HERE / "sidewalks.json.gz"
    if args.check:
        if json.loads(gzip.decompress(path.read_bytes())) != result:
            raise SystemExit("Run python3 walk/sidewalks.py to update the Walk finishes")
    else:
        path.write_bytes(gzip.compress(json.dumps(result, separators=(",", ":")).encode(), mtime=0))
