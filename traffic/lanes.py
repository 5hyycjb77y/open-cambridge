"""Where cars drive and park beside each street's center line, for the 3D view.

Measured from the road and island outlines Walk already draws. Positive is to the
right of travel, in feet. The lane itself is estimated: the City maps road edges,
not which part of the road a car uses.
"""
import gzip, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
REACH = 60
USUAL = 6.0, 14.0  # lane and parked car where no road edge is mapped, as on some bridges
# The Red Line runs down the middle of this bridge, with a roadway on each side.
KNOWN = {"Longfellow Bridge": (27.0, 33.0)}


def outlines():
    from shapely.geometry import Polygon
    from shapely.strtree import STRtree
    data = json.loads(gzip.decompress((ROOT / "walk/streets.json.gz").read_bytes()))
    ring = lambda r: [(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)]
    roads = [Polygon(ring(p[0]), [ring(h) for h in p[1:]]).buffer(0) for p in data["roads"]]
    islands = [Polygon(ring(p[0])).buffer(0) for p in data["islands"]]
    return roads, STRtree(roads), islands, STRtree(islands)


def beside(street, one_way, right, left, start):
    """Lane and parking offsets from the road's width right and left of the line.

    start is how far right the road begins, when the line itself is not on a road.
    """
    if street in KNOWN:
        return KNOWN[street]
    if start is not None and start[0]:
        near, wide = start
        return near + min(7, wide / 2), near + max(wide / 2, wide - 4)
    if right + left < 8:
        return USUAL
    if one_way:
        return max(-8.0, min(8.0, (right - left) / 2)), max(0.0, right - 4)
    middle, half = 0.0, right
    if min(right, left) < 10 and right + left >= 20:
        middle, half = (right - left) / 2, (right + left) / 2  # the line is off center here
    drive = half - 8 if half >= 17 else half
    return middle + max(4.5, min(7.0, drive / 2)), middle + max(5.0, half - 4)


def pair(one_way, right, left, start):
    """Outer and inner lane offsets, where the pavement on one side has room for two."""
    if start is not None and start[0]:
        near, wide = start
        wide = min(wide, 24)
        return (near + 0.75 * wide, near + 0.25 * wide) if wide >= 19 else None
    if one_way:
        apart = min(6, (right + left) / 4)
        return ((right - left) / 2 + apart, (right - left) / 2 - apart) if right + left >= 19 else None
    middle, half = (right - left) / 2, min(24, (right + left) / 2)
    return (middle + 0.75 * half, middle + 0.27 * half) if half >= 19 else None


def measure(rows, wide={}):
    """[lane, parked, inner lane or None] for every street row of data.json.

    Only the streets named in wide, with two lanes each way, get an inner lane.
    """
    from shapely.geometry import LineString, Point
    roads, road_tree, islands, island_tree = outlines()
    out = []
    for street, _, _, _, _, _, one_way, flat, *_ in rows:
        line = LineString([(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)])
        seen, both = [], []
        for share in (0.3, 0.5, 0.7):
            a, b = line.interpolate(share * line.length), line.interpolate(share * line.length + 2)
            size = a.distance(b) or 1
            ux, uy = (b.x - a.x) / size, (b.y - a.y) / size

            def road(by):
                p = Point(a.x + uy * by, a.y - ux * by)
                return any(roads[i].covers(p) for i in road_tree.query(p)) and not any(islands[i].covers(p) for i in island_tree.query(p))

            def run(first, step):
                by = first
                while abs(by - first) < REACH and road(by):
                    by += step
                return abs(by - first)

            begin = next((by for by in range(0, 40, 2) if road(by)), None)
            start = None if begin is None else (begin, run(begin, 2))
            if start and begin and start[1] < 9:
                start = None
            right, left = run(0, 2), run(0, -2)
            seen.append(beside(street, one_way, right, left, start))
            both.append(pair(one_way, right, left, start) if wide.get(street, 1) >= 2 else None)
        seen.sort()
        lane, parked = seen[1]
        inner = None
        if all(both):
            lane, inner = sorted(both)[1]
            parked = max(parked, lane)
        out.append([round(lane, 1), round(parked, 1), None if inner is None else round(inner, 1)])
    return out


def spaces(rows, ids, project):
    """Curb spaces for each street row, as [feet along, feet right of the center line, ...].

    Counts and curbs come from the parking study. Where each car goes along the
    face is estimated by spacing its count evenly. A two-way street's far side
    belongs to the row for the other direction. A one-way street has both sides.
    """
    from shapely.geometry import LineString, Point
    faces = {}
    for f in json.loads((ROOT / "parking/block-faces.geojson").read_text())["features"]:
        count = round(f["properties"].get("central") or 0)
        if count:
            shape = f["geometry"]
            parts = [shape["coordinates"]] if shape["type"] == "LineString" else shape["coordinates"]
            faces.setdefault(f["properties"]["face_id"].rsplit("-", 1)[0], []).append((count, [LineString([project(*p[:2]) for p in part]) for part in parts if len(part) > 1]))
    out = []
    for row, name in zip(rows, ids):
        flat, found = row[7], []
        line = LineString([(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)])
        for count, parts in faces.get(name, []):
            total = sum(p.length for p in parts)
            for n in range(count):
                left = (n + 0.5) * total / count
                for part in parts:
                    if left <= part.length:
                        break
                    left -= part.length
                at = part.interpolate(left)
                d = line.project(at)
                a, b = line.interpolate(max(0, d - 2)), line.interpolate(min(line.length, d + 2))
                size = a.distance(b) or 1
                side = ((at.x - a.x) * (b.y - a.y) - (at.y - a.y) * (b.x - a.x)) / size
                off = side - 4 if side > 0 else side + 4  # the middle of a car whose wheels are at the curb
                if 6 < abs(side) < 50 and (side > 0 or row[6]) and 12 < d < line.length - 12:
                    found.append((round(d), round(off)))
        out.append([v for spot in sorted(set(found)) for v in spot])
    return out
