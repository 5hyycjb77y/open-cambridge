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


def road_drains(data, lids):
    """Fit in-service street catch basins to the curb beside them.

    Each row keeps the City point and ID. The bearing follows the curb with the
    road on its left, and the last number moves the drawing that many tenths of
    a foot into the road. DPW details 2604.2 and 2604.6 set a 24 inch square
    grate against the curb. The inventory gives neither a size nor a bearing.
    """
    def shapes(keys):
        return sh.STRtree([sh.make_valid(sh.Polygon(flat(g[0]), [flat(r) for r in g[1:]]))
                           for k in keys for g in data[k]])

    def cover(tree, square):
        return sh.union_all(tree.geometries[tree.query(square)]).intersection(square).area

    roads = shapes(["roads"])
    blocked = shapes(["walks", "islands", "footpaths", "parking", "drives"])
    def edges(lines):
        return sh.STRtree(sh.linestrings([e for line in lines for p in [flat(line)]
                                          for e in zip(p, p[1:]) if e[0] != e[1]]))

    curbs, paths = edges(data["curbs"]), edges(r[1] for r in data["paths"])
    # Hampshire and Mass Ave draw their own grates from the same inventory.
    fixtures = json.loads((HERE / "furniture.json").read_bytes())
    fixtures += json.loads((HERE / "avenue-life.json").read_bytes())["fixtures"]
    drawn = sh.STRtree(sh.points([r[1:3] for r in fixtures if r[0] == "grate"]))
    covers = json.loads((HERE / "paving-covers.json").read_bytes()) + lids
    covers = sh.STRtree(sh.points([r[:2] for r in covers]))
    rows = json.loads(gzip.decompress((HERE.parent / "grid/core.json.gz").read_bytes()))["rows"]
    half, gap = 10, 13  # The grate, then its center to the curb line past the drawn stone.
    drains, spots, skipped = [], defaultdict(list), Counter()
    for row in rows:
        # Area drains, drywells and separators are mostly off the street.
        if (row[:2] != ["inlet", "wet_catch"] or not row[4].startswith("In service.")
                or not row[3].startswith(("Drainage catch basin", "Drainage drop inlet"))):
            continue
        x, y = row[8][0]
        pt = sh.Point(x, y)
        inside = roads.query(pt, predicate="intersects").size > 0
        # A point just behind the curb still belongs to the gutter.
        near = curbs.query_nearest(pt, max_distance=1000 if inside else 20, all_matches=False)
        if not near.size and not inside:
            skipped["off the street"] += 1
            continue
        if drawn.query(pt, predicate="dwithin", distance=30).size:
            skipped["already drawn"] += 1
            continue
        # Some small ways have no mapped curb. Follow the street there.
        edge = curbs.geometries[near[0]] if near.size else paths.geometries[paths.nearest(pt)]
        (a, b), (c, d) = edge.coords
        length = math.dist((a, b), (c, d))
        u, v = (c-a)/length, (d-b)/length
        off = (y-b)*u - (x-a)*v
        # Put the road on the left. A point on the curb line needs a probe.
        ahead = [roads.query(sh.Point(x - v*k, y + u*k), predicate="intersects").size > 0
                 for k in (gap-off, -gap-off)]
        if (off < 0) if inside and abs(off) > 1 else (ahead[1] and not ahead[0]):
            u, v, off = -u, -v, -off
        shift = max(0, math.ceil(gap-off)) if near.size else 0
        e, n = x - v*shift, y + u*shift
        square = sh.Polygon([(e + u*s - v*t, n + v*s + u*t)
                             for s, t in ((-half, -half), (half, -half), (half, half), (-half, half))])
        if cover(roads, square) < .98*square.area or cover(blocked, square) > .02*square.area:
            skipped["no room on the road"] += 1
        elif curbs.query(square.buffer(-1), predicate="intersects").size:
            skipped["crosses a curb"] += 1
        elif covers.query(sh.Point(e, n), predicate="dwithin", distance=24).size:
            skipped["under a cover"] += 1
        elif any((e-p)**2 + (n-q)**2 < (2*half)**2 for i in (-1, 0, 1) for j in (-1, 0, 1)
                 for p, q in spots.get((e//20+i, n//20+j), ())):
            skipped["overlaps another"] += 1
        else:
            spots[e//20, n//20].append((e, n))
            drains.append([x, y, row[2], round(math.atan2(v, u) * 100000), shift])
    print(len(drains), "street drains,", sum(r[4] > 0 for r in drains), "moved off the curb,", dict(skipped))
    return drains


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
    lids = road_lids(data)
    return dict(labels=labels, cuts=cuts, wells=wells, lids=lids, drains=road_drains(data, lids))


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
