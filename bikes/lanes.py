"""Where bikes ride beside each street's center line, for Walk.

Measured from the City's painted bike symbols, bike lane lines and parking lines, and from the
road outlines Walk already draws. Where there is no bike paint, a rider keeps right: beside the
curb spaces that the car simulation parks in, or near the curb. On a path, riders keep right of the
middle of the footpath that Walk draws, since the City's bike line can be yards beside it. Positive
is to the right of travel, in feet.

    python3 bikes/lanes.py          # writes lanes.json.gz
    python3 bikes/lanes.py --test   # hides each street piece's symbols and predicts them
"""
import bisect, collections, gzip, json, math, pathlib, statistics, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
OUT = HERE / "lanes.json.gz"
STEP = 25  # ft between measurements along a street
REACH = 48  # ft to look for paint and curbs on each side
WIDTH = 5.5  # a usual bike lane, where only its left line is painted
APART = 2.3  # each direction's distance from the middle of a two-way track or path
ASIDE = 24  # ft to look beside a path's line for the path itself
MOUTH, SWING = 90, 5  # ft from the end of a block where a side street can open, and a change that shows it
PARKED = 3.4  # half the width of a parked car, with its mirror
RAISED = 6.0  # behind the curb, for lanes at sidewalk level. Usual where symbols show them
LANES = {"separated", "lane"}
TWO_WAY = "two directions on one side"


def turned(p, a, b):
    """Feet right of the line from a to b."""
    return ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / (math.dist(a, b) or 1)


def paint():
    """Bike symbols as points, and bike lane lines."""
    import streets
    from shapely import LineString, STRtree
    source = streets.source(ROOT / "sources", "TRAFFIC_PavementMarkings", False)
    small, lines = [], []
    for row, shape in streets.read(source, ["TYPE"], collections.Counter()):
        if row.TYPE not in ("PM-BIKE", "PM-BUFFER"):
            continue
        for part in streets.lines(shape):
            p = [(x - streets.ORIGIN[0], y - streets.ORIGIN[1]) for x, y in (q[:2] for q in part)]
            size = math.hypot(*(max(c) - min(c) for c in zip(*p)))
            if size >= 9:
                lines.append(LineString(p))
            elif row.TYPE == "PM-BIKE":
                small.append(p)
    # A symbol is many short strokes. Two wheels, drawn as circles, tell a bike from an arrow.
    shapes, group = [LineString(p) for p in small], list(range(len(small)))

    def first(i):
        while group[i] != i:
            group[i] = group[group[i]]
            i = group[i]
        return i
    for i, j in zip(*STRtree(shapes).query(shapes, predicate="dwithin", distance=2.0)):
        group[first(i)] = first(j)
    parts = collections.defaultdict(list)
    for i in range(len(small)):
        parts[first(i)].append(i)
    symbols = []
    for members in parts.values():
        if sum(math.dist(small[i][0], small[i][-1]) < 0.1 and len(small[i]) > 12 for i in members) >= 2:
            xs, ys = zip(*(q for i in members for q in small[i]))
            symbols.append(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2))
    return symbols, lines


def parked_cars():
    """The middle of every curb space in the car simulation."""
    from shapely import LineString
    out = []
    for row in json.loads((ROOT / "traffic/data.json").read_text())["streets"]:
        flat, curb = row[7], row[11] if len(row) > 11 else []
        line = LineString([(flat[i] / 10, flat[i + 1] / 10) for i in range(0, len(flat), 2)])
        for d, off in zip(curb[::2], curb[1::2]):
            a, b, p = (line.interpolate(min(line.length, max(0, d + by))).coords[0] for by in (-2, 2, 0))
            size = math.dist(a, b) or 1
            out.append((p[0] + (b[1] - a[1]) / size * off, p[1] - (b[0] - a[0]) / size * off))
    return out


def roads():
    from shapely import Polygon, STRtree
    data = json.loads(gzip.decompress((ROOT / "walk/streets.json.gz").read_bytes()))
    ring = lambda r: [(r[i] / 10, r[i + 1] / 10) for i in range(0, len(r), 2)]
    shapes = [Polygon(ring(p[0]), [ring(h) for h in p[1:]]).buffer(0) for p in data["roads"]]
    islands = [Polygon(ring(p[0])).buffer(0) for p in data["islands"]]
    foot = [Polygon(ring(p[0]), [ring(h) for h in p[1:]]).buffer(0) for name in ("footpaths", "walks") for p in data[name]]
    return (shapes, STRtree(shapes), islands, STRtree(islands)), (foot, STRtree(foot), len(data["footpaths"]))


class Streets:
    def __init__(self):
        from shapely import LineString, Point, STRtree
        data = json.loads(gzip.decompress((HERE / "data.json.gz").read_bytes()))
        self.links = data["links"]
        self.names = [data["streets"][street] for street, _, _ in data["lines"]]
        self.kinds = [kind for _, kind, _ in data["lines"]]
        self.shapes = [LineString([(f[i] / 10, f[i + 1] / 10) for i in range(0, len(f), 2)]) for _, _, f in data["lines"]]
        self.ways = collections.defaultdict(set)
        for line, way, _, _ in self.links:
            self.ways[line].add(way)
        self.tree = STRtree(self.shapes)
        self.symbols, bike = paint()
        self.bike = bike, STRtree(bike)
        self.cars = parked_cars()
        self.car_tree = STRtree([Point(p) for p in self.cars])
        self.roads, self.foot = roads()
        # Give each symbol to the nearest street piece. In an intersection, that is the nearest with a bike lane.
        self.seen = collections.defaultdict(list)
        for p in self.symbols:
            at = Point(p)
            pieces = [(self.shapes[j].distance(at), int(j)) for j in self.tree.query(at.buffer(60))]
            laned = [(far, j) for far, j in pieces if self.kinds[j] in LANES and far < 45 and 2 < self.shapes[j].project(at) < self.shapes[j].length - 2]
            near = min(pieces, default=None)
            if near and self.kinds[near[1]] not in LANES:
                near = min(laned, default=near)
            if near:
                d = self.shapes[near[1]].project(at)
                self.seen[near[1]].append((d, turned(p, *self.axis(near[1], d))))
        # Two-way tracks on one side of the street, by the City's facilities file.
        facilities = json.loads((HERE / "inputs/bike-facilities.json").read_text())["lines"]
        tracks = [(street, LineString(list(zip(f[::2], f[1::2])))) for street, _, details, f in facilities if TWO_WAY in details]
        raised = [(street, LineString(list(zip(f[::2], f[1::2])))) for street, kind, _, f in facilities if kind == "Grade-Separated Bike Lane"]
        self.track, self.raised = {}, set()
        for j, line in enumerate(self.shapes):
            middle = line.interpolate(0.5, normalized=True)
            if any(street == self.names[j] and f.distance(middle) < 45 for street, f in raised):
                self.raised.add(j)
            for street, t in tracks:
                if street == self.names[j] and t.distance(middle) < 45:
                    self.track[j] = turned(t.interpolate(t.project(middle)).coords[0], *self.axis(j, line.project(middle)))

    def axis(self, j, d):
        line = self.shapes[j]
        return line.interpolate(max(0, d - 3)).coords[0], line.interpolate(min(line.length, d + 3)).coords[0]

    def across(self, j, d, way, kept, far=REACH):
        """Where lines cross a street at one spot, as feet right of the direction of travel."""
        from shapely import LineString
        line, (a, b) = self.shapes[j], self.axis(j, d)
        size, found = math.dist(a, b) or 1, []
        ux, uy = way * (b[0] - a[0]) / size, way * (b[1] - a[1]) / size
        for shift in (-5, 0, 5):
            p = line.interpolate(min(line.length, max(0, d + shift))).coords[0]
            probe = LineString([p, (p[0] + uy * far, p[1] - ux * far)])
            for i in kept[1].query(probe, predicate="intersects"):
                hit = kept[0][i].intersection(probe)
                for g in getattr(hit, "geoms", [hit]):
                    q = g.coords[0]
                    found.append((q[0] - p[0]) * uy - (q[1] - p[1]) * ux)
        merged = []
        for o in sorted(found):
            if not merged or o - merged[-1] > 0.9:
                merged.append(o)
        return merged

    def parking(self, j, d, way, edge):
        """Feet from the center line to the near side of cars parked on the right, or None."""
        from shapely import Point
        line, (a, b) = self.shapes[j], self.axis(j, d)
        a, b = (a, b) if way > 0 else (b, a)
        found = []
        for i in self.car_tree.query(Point(line.interpolate(d)).buffer(REACH)):
            q = self.cars[i]
            o = turned(q, a, b)
            if abs(line.project(Point(q)) - d) < 22 and 6 < o < edge + 2:
                found.append(o - PARKED)
        return statistics.median(found) if found else None

    def on_road(self, x, y):
        from shapely import Point
        shapes, tree, islands, holes = self.roads
        p = Point(x, y)
        return any(shapes[i].covers(p) for i in tree.query(p)) and not any(islands[i].covers(p) for i in holes.query(p))

    def curb(self, j, d, way):
        """Feet from the center line to the right edge of the road, or None where no road is drawn."""
        a, b = self.axis(j, d)
        size = math.dist(a, b) or 1
        ux, uy = way * (b[0] - a[0]) / size, way * (b[1] - a[1]) / size
        x, y = self.shapes[j].interpolate(d).coords[0]
        road = lambda o: self.on_road(x + uy * o, y - ux * o)
        o = next((o for o in range(0, 30, 2) if road(o)), None)
        if o is None:
            return None
        while o < REACH and road(o):
            o += 1
        return o

    def plain(self, j, d, way):
        """Where a bike belongs at one spot, without looking at the symbols."""
        edge, kind = self.curb(j, d, way), self.kinds[j]
        stalls = self.parking(j, d, way, edge) if edge else None
        if kind in LANES:
            lines = [o for o in self.across(j, d, way, self.bike) if o > 3.5 and (edge is None or o < edge + 12)]
            pairs = [(abs(q - p - WIDTH), (p + q) / 2) for p in lines for q in lines if 3.4 <= q - p <= 8.5]
            if pairs:
                return min(pairs)[1], "two lines"
            if lines:
                # The lane is right of its line, or left of it when the curb or parking is there.
                last = lines[-1]
                beyond = min([o for o in (stalls, edge) if o and o > last + 2.5], default=last + WIDTH)
                return (last + min(WIDTH, beyond - last) / 2 if beyond - last >= 3.2 else last - WIDTH / 2), "one line"
        if edge is None:  # mostly bridges and footbridges
            return (3.0 if kind == "quiet" else 8.0), "nothing"
        if edge < 7:  # a narrow street, or a center line drawn off center
            return max(0.0, edge - 3.0), "curb"
        if j in self.raised:
            return edge + RAISED, "sidewalk level"
        # Most separated lanes run at the curb, with any parking on their left.
        if stalls and kind != "separated":
            return max(3.0, stalls - (WIDTH / 2 if kind in LANES else 2.0)), "parking"
        return max(3.0, edge - (WIDTH / 2 + 0.5 if kind in LANES else 3.5)), "curb"

    def stations(self, j):
        length = self.shapes[j].length
        # Corners widen the road, so measure between them.
        ends = min(35, 0.3 * length)
        n = max(1, round((length - 2 * ends) / STEP))
        return [ends + (length - 2 * ends) * i / n for i in range(n + 1)] if length > 40 else [length / 2]

    def profile(self, j, way, hide=None):
        """[(feet along the line, feet right of travel, basis)] for one direction."""
        at = self.stations(j)
        if self.kinds[j] == "path":
            return [(d, way * middle + (min(APART, wide / 4) if len(self.ways[j]) == 2 else 0.0), why) for d, middle, wide, why in self.path(j, at)]
        symbols = sorted((d, o * way) for d, o in self.seen[j] if hide is None or (hide >= 0 and d != hide))
        if j in self.track:
            side = math.copysign(1, self.track[j])
            mine = [o * way * side for _, o in symbols if o * way * side > 4]
            middle = (min(mine) + max(mine)) / 2 if mine else abs(self.track[j])
            if not mine and middle < 7:  # drawn on the center line, so this only says it is there
                edge = self.curb(j, at[len(at) // 2], int(side)) or 14
                middle = edge - 5.5
            return [(d, side * way * middle + APART, "track") for d in at]
        # On a one-way street the lane can be on the left.
        left = len(self.ways[j]) == 1 and symbols and sum(o < -3 for _, o in symbols) > sum(o > 3 for _, o in symbols)
        face = -way if left else way
        base = [(d, *self.plain(j, d, face)) for d in at]
        # One odd reading should not swerve a rider.
        spots = [statistics.median(o for _, o, _ in base[max(0, min(i - 1, len(base) - 3)):][:3]) for i in range(len(base))]
        # At the mouth of a side street the curb swings away. Ride straight on instead of following it.
        middle = len(at) // 2
        for i, inner in [(i, i - 1) for i in range(middle + 1, len(at))] + [(i, i + 1) for i in range(middle - 1, -1, -1)]:
            if base[i][2] in ("curb", "parking") and min(at[i], self.shapes[j].length - at[i]) < MOUTH and abs(spots[i] - spots[inner]) > SWING:
                spots[i] = spots[inner]
        turn = -1 if left else 1
        near = lambda d: spots[min(range(len(at)), key=lambda i: abs(at[i] - d))]
        # Symbols on the other side are for the other direction, and none belong far past the curb.
        found = [(d, o * turn - near(d)) for d, o in symbols if o * turn > (1.5 if len(self.ways[j]) == 2 else -3) and abs(o * turn - near(d)) < 14]
        out = []
        for d, o, basis in zip(at, spots, (b for _, _, b in base)):
            if found:
                k = bisect.bisect([f[0] for f in found], d)
                before, after = found[max(0, k - 1)], found[min(len(found) - 1, k)]
                part = 0 if before[0] == after[0] else min(1, max(0, (d - before[0]) / (after[0] - before[0])))
                o, basis = o + before[1] + (after[1] - before[1]) * part, "symbol"
            out.append((d, self.clear(j, d, way, o * turn, basis), basis))
        return out

    def path(self, j, at):
        """The middle and width of the footpath that Walk draws along a path's line: [(feet along, feet right, width, basis)]."""
        from shapely import LineString
        shapes, tree, paths = self.foot
        found = []
        for d in at:
            a, b = self.axis(j, d)
            size, p = math.dist(a, b) or 1, self.shapes[j].interpolate(d).coords[0]
            ux, uy = (b[0] - a[0]) / size, (b[1] - a[1]) / size
            probe = LineString([(p[0] - uy * ASIDE, p[1] + ux * ASIDE), (p[0] + uy * ASIDE, p[1] - ux * ASIDE)])
            best = None
            for i in tree.query(probe, predicate="intersects"):
                hit = shapes[i].intersection(probe)
                for g in getattr(hit, "geoms", [hit]):
                    if g.length < 5:
                        continue
                    sides = sorted((q[0] - p[0]) * uy - (q[1] - p[1]) * ux for q in g.coords)
                    low, high = sides[0], sides[-1]
                    # In a plaza or on a wide walk, stay by the line.
                    middle = min(high - 5, max(low + 5, 0)) if high - low > 14 else (low + high) / 2
                    # A footpath is a likelier place to ride than a sidewalk.
                    cost = max(0, low, -high) + 0.2 * abs(middle) + (6 if i >= paths else 0)
                    if best is None or cost < best[0]:
                        best = cost, middle, min(14, high - low)
            found.append(best and best[1:])
        known = [i for i, f in enumerate(found) if f]
        if not known:
            return [(d, 0.0, 4 * APART, "path line") for d in at]
        out = []
        for i, d in enumerate(at):
            # Across a road there is no path to see, so go straight between the two ends.
            k = bisect.bisect_left(known, i)
            a, b = known[max(0, k - 1)] if k == len(known) or known[k] != i else i, known[min(len(known) - 1, k)]
            part = 0 if a == b else min(1, max(0, (i - a) / (b - a)))
            out.append((d, *(u + (v - u) * part for u, v in zip(found[a], found[b])), "drawn path" if found[i] else "path line"))
        middles = [statistics.median([m for _, m, *_ in out[max(0, min(i - 1, len(out) - 3)):][:3]]) for i in range(len(out))]
        return [(d, m, wide, why) for (d, _, wide, why), m in zip(out, middles)]

    def sidewalk(self, j, d):
        """Whether the City shows the bike lane at sidewalk level here."""
        if j in self.raised or j in self.track:
            return True
        for at, o in self.seen[j]:
            if abs(at - d) < 40:
                (a, b), p = self.axis(j, at), self.shapes[j].interpolate(at).coords[0]
                size = math.dist(a, b) or 1
                if not self.on_road(p[0] + (b[1] - a[1]) / size * o, p[1] - (b[0] - a[0]) / size * o):
                    return True
        return False

    def clear(self, j, d, way, o, basis):
        """Move a spot that falls on an island or a sidewalk to the nearest road beside it, the right side first."""
        from shapely import Point
        a, b = self.axis(j, d)
        size, p = math.dist(a, b) or 1, self.shapes[j].interpolate(d).coords[0]
        at = lambda by: (p[0] + way * (b[1] - a[1]) / size * by, p[1] - way * (b[0] - a[0]) / size * by)
        _, _, islands, holes = self.roads
        spot = Point(at(o))
        island = any(islands[i].distance(spot) < 1.5 for i in holes.query(spot.buffer(1.5)))
        if not island and (basis == "nothing" or self.on_road(*at(o)) or self.sidewalk(j, d)):
            return o
        for by in range(1, 16):
            for side in (by, -by):
                if all(self.on_road(*at(o + side + edge)) for edge in (-1.5, 0, 1.5)):
                    return o + side
        return o

    def write(self):
        rows, basis = [], collections.Counter()
        for line, way, _, _ in self.links:
            found = self.profile(line, way)
            length = self.shapes[line].length
            for *_, why in found:
                basis[self.kinds[line], why] += length / len(found) / 5280
            if way < 0:
                found = [(length - d, o, why) for d, o, why in reversed(found)]
            spots = []
            for d, o, _ in found:
                p, (a, b) = self.shapes[line].interpolate(d if way > 0 else length - d).coords[0], self.axis(line, d if way > 0 else length - d)
                size = math.dist(a, b) or 1
                road = self.on_road(p[0] + way * (b[1] - a[1]) / size * o, p[1] - way * (b[0] - a[0]) / size * o)
                spots.append([round(d), round(10 * o), int(not road)])
            # Keep a spot only where a straight line between its neighbors would miss it.
            kept = [spots[0]]
            for i in range(1, len(spots) - 1):
                a, b, c = kept[-1], spots[i], spots[i + 1]
                if b[2] != a[2] or b[2] != c[2] or abs(a[1] + (c[1] - a[1]) * (b[0] - a[0]) / max(1, c[0] - a[0]) - b[1]) > 4:
                    kept.append(b)
            if len(spots) > 1 and spots[-1][1:] != kept[-1][1:]:
                kept.append(spots[-1])
            rows.append([v for s in kept for v in s])
        text = json.dumps({"about": "For each link of data.json.gz: feet along it, tenths of a foot right of its line, and 1 where that is off the road. Made by lanes.py.", "links": rows}, separators=(",", ":"))
        OUT.write_bytes(gzip.compress(text.encode(), 9, mtime=0))
        return basis

    def test(self):
        """Hide each symbol, and see how near the other symbols on its street piece come to it. Then hide them all."""
        miss = collections.defaultdict(list)
        for j, seen in self.seen.items():
            if self.kinds[j] not in LANES or j in self.track:
                continue
            for way in self.ways[j]:
                bare = self.profile(j, way, hide=-1)
                for d, o in seen:
                    if o * way > 3 and 20 < d < self.shapes[j].length - 20:
                        _, by, _ = min(self.profile(j, way, hide=d), key=lambda g: abs(g[0] - d))
                        miss["one hidden"].append(by - o * way)
                        _, by, why = min(bare, key=lambda g: abs(g[0] - d))
                        miss["all hidden, from " + why].append(by - o * way)
                        miss["all hidden"].append(by - o * way)
        return miss


def main():
    city = Streets()
    if "--test" in sys.argv:
        miss = city.test()
        for why, rows in sorted(miss.items()):
            size = sorted(map(abs, rows))
            print(f"{why}: {len(rows)} symbols, typical miss {statistics.median(size):.1f} ft, nine in ten within {size[int(0.9 * len(size))]:.1f} ft, usual lean {statistics.median(rows):+.1f} ft")
        return
    basis = city.write()
    print(OUT.name, OUT.stat().st_size, "bytes. Miles in each direction by kind and basis:")
    for (kind, why), miles in sorted(basis.items()):
        print(f"  {kind:10} {why:10} {miles:6.1f}")


if __name__ == "__main__":
    main()
