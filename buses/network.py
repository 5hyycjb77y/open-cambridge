"""Draw one clean line per street and direction from hundreds of overlapping bus shapes.

The timetable gives every route variant its own line. Drawn as they are, a dozen nearly
identical lines pile up on Mass Ave. This merges the ones that run along the same street in
the same direction, cuts them into short blocks and rounds the corners. It also records
which blocks each variant uses, so measurements follow the merged line. Smoothing only
changes the drawing. Distances and speeds come from the original shapes.

Coordinates are feet east and north of 761000, 2963000 in EPSG:2249, as in the other layers.
"""
from collections import Counter, defaultdict
import gzip
import json
import math
from pathlib import Path

import numpy as np
from shapely import contains_xy, points as points_of
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

from layers.shapes import local

ROOT = Path(__file__).resolve().parent.parent
STEP = 5.0           # metres between samples along a shape
NEAR_FT = 50.0       # lines this close, heading the same way, are one street
TURN = math.radians(40)
BLOCK_FT = 420.0     # about 130 m
SMOOTH_FT = 34.0     # how softly corners are rounded


def base_map():
    """The City's outline, water and named centerlines, already in the repository."""
    with gzip.open(ROOT / "trees/map.json.gz") as stream:
        data = json.load(stream)
    pairs = lambda flat: [(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)]
    streets = [(name, pairs(p)) for name, paths in data["streets"] for p in paths if len(p) >= 4]
    return Polygon(pairs(data["outline"][0])), streets


def angle(a, b):
    return abs((a - b + math.pi) % (2 * math.pi) - math.pi)


def fill(ids, positions, longest):
    """Ignore short breaks where a shape briefly leaves a line it returns to."""
    i = 0
    while i < len(ids):
        if ids[i] >= 0:
            i += 1
            continue
        j = i
        while j < len(ids) and ids[j] < 0:
            j += 1
        if 0 < i and j < len(ids) and ids[i - 1] == ids[j] and j - i <= longest and abs(positions[j] - positions[i - 1]) < 3 * longest * STEP * 3.281:
            ids[i:j] = ids[j]
            positions[i:j] = np.linspace(positions[i - 1], positions[j], j - i + 2)[1:-1]
        i = j


def drop_short(ids, shortest):
    """Ignore shared stretches too short to be a street, such as two routes crossing."""
    i = 0
    while i < len(ids):
        j = i
        while j < len(ids) and ids[j] == ids[i]:
            j += 1
        if ids[i] >= 0 and j - i < shortest:
            ids[i:j] = -1
        i = j


def smooth(points, sigma=SMOOTH_FT):
    """Round corners evenly by averaging along the line. The ends stay where they are."""
    line = LineString(points)
    count = max(int(line.length / 8), 2)
    even = np.array([line.interpolate(k / count, normalized=True).coords[0] for k in range(count + 1)])
    sigma = min(sigma, line.length / 6)
    width = int(3 * sigma / (line.length / count))
    if width < 1:
        return even
    kernel = np.exp(-0.5 * (np.arange(-width, width + 1) * (line.length / count) / sigma) ** 2)
    kernel /= kernel.sum()
    width = min(width, count)
    kernel = kernel[len(kernel) // 2 - width: len(kernel) // 2 + width + 1]
    kernel /= kernel.sum()
    padded = np.vstack((2 * even[0] - even[width:0:-1], even, 2 * even[-1] - even[-2:-width - 2:-1]))
    return np.column_stack([np.convolve(padded[:, k], kernel, "valid") for k in (0, 1)])


def build(shapes):
    """shapes: {shape_id: (weight, Line)}. Returns blocks and, per shape, the blocks it covers."""
    city, streets = base_map()
    margin = city.buffer(60)
    chains = []                                       # each: point array
    owner, where, px, heading = [], [], [], []        # one row per sample on a chain
    walks, joins = {}, defaultdict(set)
    for shape, (_, line) in sorted(shapes.items(), key=lambda kv: (-kv[1][0], kv[0])):
        lat0, lon0, cos = line.frame
        s = np.arange(0, line.length, STEP)
        xy = np.column_stack([np.interp(s, line.cum, line.xy[:, k]) for k in (0, 1)])
        feet = np.array([local(lon0 + x / (cos * 111320), lat0 + y / 111320) for x, y in xy])
        ahead, behind = np.minimum(np.arange(len(s)) + 3, len(s) - 1), np.maximum(np.arange(len(s)) - 3, 0)
        d = feet[ahead] - feet[behind]
        way = np.arctan2(d[:, 1], d[:, 0])
        here = contains_xy(margin, feet[:, 0], feet[:, 1])
        ids, pos = np.full(len(s), -1), np.zeros(len(s))
        if px:
            tree, last = STRtree(points_of(np.array(px))), -1
            wanted = np.flatnonzero(here)
            near = defaultdict(list)
            for i, k in tree.query(points_of(feet[wanted]), predicate="dwithin", distance=NEAR_FT).T.tolist():
                near[wanted[i]].append(k)
            for i in wanted:
                options = [(math.dist(px[k], feet[i]) - 18 * (owner[k] == last), k) for k in near[i] if angle(heading[k], way[i]) <= TURN]
                if options:
                    last = owner[min(options)[1]]
                    ids[i], pos[i] = last, where[min(options)[1]]
            drop_short(ids, 10)
            fill(ids, pos, 14)
            drop_short(ids, 14)
        # Whatever is left inside the city becomes a new line, tied to the lines around it.
        i = 0
        while i < len(s):
            if ids[i] >= 0 or not here[i]:
                i += 1
                continue
            j = i
            while j < len(s) and ids[j] < 0 and here[j]:
                j += 1
            if j - i >= 6:
                points = list(map(tuple, feet[i:j]))
                n = len(chains)
                if i and ids[i - 1] >= 0:
                    joins[ids[i - 1]].add(round(float(pos[i - 1]), 1))
                    points.insert(0, at(chains[ids[i - 1]], pos[i - 1]))
                if j < len(s) and ids[j] >= 0:
                    joins[ids[j]].add(round(float(pos[j]), 1))
                    points.append(at(chains[ids[j]], pos[j]))
                chain = np.array([p for k, p in enumerate(points) if not k or math.dist(p, points[k - 1]) > 0.5])
                chains.append(chain)
                curve = LineString(chain)
                for k in range(i, j):
                    ids[k], pos[k] = n, curve.project(Point(feet[k]))
                    owner.append(n)
                    where.append(float(pos[k]))
                    px.append((float(feet[k][0]), float(feet[k][1])))
                    heading.append(float(way[k]))
            i = j
        walks[shape] = (s, ids, pos, here, contains_xy(city, feet[:, 0], feet[:, 1]))
    return cut(chains, joins, walks, shapes, city, streets)


def at(chain, position):
    return LineString(chain).interpolate(position).coords[0]


def cut(chains, joins, walks, shapes, city, streets):
    """Cut every line at its junctions and then into blocks of similar length."""
    blocks, edges = [], []
    for n, chain in enumerate(chains):
        length = LineString(chain).length
        marks = [0.0]
        for m in sorted(joins[n]):
            if m - marks[-1] > 110 and length - m > 110:
                marks.append(m)
        marks.append(length)
        cuts = [0.0]
        for a, b in zip(marks, marks[1:]):
            parts = max(1, round((b - a) / BLOCK_FT))
            cuts.extend(a + (b - a) * k / parts for k in range(1, parts + 1))
        drawn = LineString(smooth(chain))
        edges.append((np.array(cuts), len(blocks)))
        for a, b in zip(cuts, cuts[1:]):
            # Smoothing shortens a line slightly, so cut by share of length.
            coords = piece(drawn, a / length, b / length)
            blocks.append({"chain": n, "feet": b - a, "path": coords})
    spans, following = {}, defaultdict(Counter)
    for shape, (s, ids, pos, here, within) in walks.items():
        cell = np.full(len(s), -1)
        for n in set(ids[ids >= 0].tolist()):
            cuts, base = edges[n]
            on = ids == n
            cell[on] = base + np.clip(np.searchsorted(cuts, pos[on], "right") - 1, 0, len(cuts) - 2)
        cell[~within] = -1        # measurements stop at the city line
        runs, i = [], 0
        while i < len(s):
            j = i
            while j < len(s) and cell[j] == cell[i]:
                j += 1
            runs.append([float(s[i]), float(s[j]) if j < len(s) else float(shapes[shape][1].length), int(cell[i])])
            i = j
        spans[shape] = [r for r in runs if r[2] >= 0]
        used = [r[2] for r in spans[shape]]
        for a, b in zip(used, used[1:]):
            if a != b:
                following[a][b] += shapes[shape][0]
    name_blocks(blocks, streets)
    inside = {c for runs in spans.values() for *_, c in runs}
    order = {old: new for new, old in enumerate(sorted(inside))}
    spans = {k: [[a, b, order[c]] for a, b, c in v] for k, v in spans.items()}
    following = {order[a]: {order[b]: n for b, n in c.items()} for a, c in following.items()}
    return [blocks[i] for i in sorted(inside)], spans, following, city


def piece(line, a, b):
    """Part of a line, kept to within half a foot of the smooth curve."""
    size = line.length
    inner = [c for c in line.coords]
    run = np.concatenate(([0], np.cumsum(np.hypot(*np.diff(np.array(inner), axis=0).T))))
    points = [line.interpolate(a * size).coords[0]]
    points += [inner[i] for i in range(len(inner)) if a * size + 1 < run[i] < b * size - 1]
    points.append(line.interpolate(b * size).coords[0])
    return [(round(x, 1), round(y, 1)) for x, y in LineString(points).simplify(0.5).coords]


def name_blocks(blocks, streets):
    """The City's street name along each block, and the cross streets at its ends."""
    lines = [LineString(p) for _, p in streets]
    tree = STRtree(lines)
    for b in blocks:
        line, votes = LineString(b["path"]), Counter()
        for k in range(9):
            p, q = line.interpolate((k + 0.4) / 9, normalized=True), line.interpolate((k + 0.6) / 9, normalized=True)
            way = math.atan2(q.y - p.y, q.x - p.x)
            for i in tree.query(p.buffer(70)):
                near = lines[i].project(p)
                a, c = lines[i].interpolate(max(near - 15, 0)), lines[i].interpolate(near + 15)
                turn = angle(math.atan2(c.y - a.y, c.x - a.x), way)
                if min(turn, math.pi - turn) < 0.45 and streets[i][0]:
                    votes[streets[i][0]] += 1 / (12 + lines[i].distance(p))
        b["street"] = max(votes, key=lambda n: (votes[n], n)) if votes else ""
        ends = []
        for p in (line.interpolate(0), line.interpolate(line.length)):
            cross = [(lines[i].distance(p), streets[i][0]) for i in tree.query(p.buffer(260))
                     if streets[i][0] and streets[i][0] != b["street"]
                     and any(streets[j][0] == b["street"] and lines[j].distance(lines[i]) < 2 for j in tree.query(lines[i].buffer(3)))]
            ends.append(min(cross)[1] if cross else "")
        b["ends"] = ends
