"""The streets and paths that simulated bikes use.

Streets are the City's centerlines with the repairs in traffic/build.py and commute_graph.py.
Off-street paths and contraflow lanes come from the City's Bike Facilities file, saved by fetch.py.
Coordinates are the project's local feet. Method and limits are in README.md.
"""
import collections, json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path[:0] = [str(ROOT / "traffic"), str(ROOT)]  # traffic first: the root has a build.py too
import build as cars  # noqa: E402  traffic/build.py
import commute_graph  # noqa: E402

PATH = "Bike Path/Multi-Use Path"
MPH = 5280 / 3600
SPEED = 11 * MPH  # a comfortable pace, stops left out
CORNER = 5  # seconds lost at each corner
# How far a rider will go to use one kind of street instead of another. Less than 1 is preferred.
# Our judgment, loosely after published route studies. Trips are tested with other values.
# My commute chooses bike routes with the same numbers (FEEL in viewer/commute-route.mjs).
FEEL = {"path": 0.85, "separated": 0.85, "lane": 0.95, "quiet": 1.0, "main": 1.2, "highway": 2.5}
KIND = {"Separated Bike Lane": "separated", "Grade-Separated Bike Lane": "separated", "Separated Bike Lane with Contra-flow": "separated",
        "Buffered Bike Lane": "separated", "Bike Lane": "lane", "Contra-flow": "lane", "Bus/Bike Lane": "lane", "Shared Lane Pavement Marking": None, "Shared Street": None}
# Highway-class roads with few bike markings.
HIGHWAY = {"Alewife Brook Pkwy", "Alewife T Station Access Rd", "Fresh Pond Pkwy", "Gerrys Landing Rd", "Land Blvd", "Memorial Dr", "Monsignor OBrien Hwy"}
CARS_ONLY = {"Concord Tpk", "Memorial Dr overpass"}
# Streets where bikes ride both ways although cars go one way, and the City file does not say so.
# Garden St has a two-way bike lane from Huron Ave to Concord Ave. Its sensor counts riders both ways.
# The City counted riders both ways at the south end of Columbia St and on Bow St.
BOTH_WAYS = {"Garden St", "Bow St", "Columbia St"}
JOIN = [((-7902.7, 3268.9), (-7847.0, 3147.2))]  # the Concord Ave path to the crossing at New St
SNAP = 45  # ft. A path this close to a street at its end, or crossing it, joins it
# The river path runs along Memorial Dr, so riders get on and off at every corner within BESIDE feet.
# It passes under the Longfellow Bridge without joining it.
RIVER, BESIDE = "Dr. Paul Dudley White Path", 26


def facilities():
    rows = json.loads((HERE / "inputs/bike-facilities.json").read_text())["lines"]
    return [dict(street=street, type=kind, details=details, points=list(zip(line[::2], line[1::2]))) for street, kind, details, line in rows]


class Network:
    """Directed links. link k runs from node start[k] to node end[k]."""

    def __init__(self):
        from shapely import LineString, Point, STRtree
        from shapely.ops import substring
        streets = cars.load_streets()
        rows = commute_graph.network()
        base = []
        for i, (name, a, b, way, major, foot, pts) in enumerate(rows):
            if name not in CARS_ONLY:
                base.append(dict(id=streets[i]["id"] if i < len(streets) else f"footbridge{i - len(streets)}", street=name, way=way, major=major,
                                 kind="highway" if name in HIGHWAY else "main" if major else "quiet", pts=[tuple(p) for p in pts]))
        lines = facilities()
        self.mark(base, [f for f in lines if f["type"] != PATH])
        for i, f in enumerate(f for f in lines if f["type"] == PATH):
            base.append(dict(id=f"path{i}", street=f["street"] or "Path", way=0, major=0, kind="path", pts=[tuple(p) for p in f["points"]]))
        base = [s for s in base if len(s["pts"]) > 1 and LineString(s["pts"]).length > 1]

        # Cut every line where a path ends beside it or crosses it.
        shapes = [LineString(s["pts"]) for s in base]
        tree = STRtree(shapes)
        cuts = collections.defaultdict(set)
        ties = []  # short links that join a path to the line beside it
        corners = sorted({p for s in base if s["street"] == "Memorial Dr" for p in (s["pts"][0], s["pts"][-1])})
        for i, s in enumerate(base):
            if s["kind"] != "path":
                continue
            for j in map(int, tree.query(shapes[i], predicate="intersects")):
                if j != i and (s["street"], base[j]["street"]) != (RIVER, "Longfellow Bridge"):
                    for p in getattr(shapes[i].intersection(shapes[j]), "geoms", [shapes[i].intersection(shapes[j])]):
                        if p.geom_type == "Point":
                            cuts[i].add(shapes[i].project(p)); cuts[j].add(shapes[j].project(p))
            for end in (s["pts"][0], s["pts"][-1]):
                p = Point(end)
                near = sorted((shapes[int(j)].distance(p), int(j)) for j in tree.query(p.buffer(SNAP)) if int(j) != i)
                for gap, j in near[:3]:
                    if gap <= SNAP:
                        at = shapes[j].project(p)
                        cuts[j].add(at)
                        ties.append((end, shapes[j].interpolate(at).coords[0]))
            for p in corners if s["street"] == RIVER else ():
                if shapes[i].distance(Point(p)) < BESIDE:
                    at = shapes[i].project(Point(p))
                    cuts[i].add(at)
                    ties.append((p, shapes[i].interpolate(at).coords[0]))
        self.nodes, self.where = [], {}
        self.links = []
        for i, s in enumerate(base):
            stops = [0.0]
            for c in sorted(cuts.get(i, ())):
                if c - stops[-1] > 12 and shapes[i].length - c > 12:
                    stops.append(c)
            stops.append(shapes[i].length)
            for n, (u, v) in enumerate(zip(stops, stops[1:])):
                piece = [tuple(p) for p in substring(shapes[i], u, v).coords] if len(stops) > 2 else s["pts"]
                self.add(s, piece, n)
        for a, b in ties:
            if self.node(a) != self.node(b):
                self.add(dict(id="tie", street="Path", way=0, major=0, kind="path"), [a, b], 0)
        for a, b in JOIN:
            self.add(dict(id="tie", street="Path", way=0, major=0, kind="path"), [a, b], 0)
        self.trim()

    def mark(self, base, lanes):
        """Give each street the best bike facility that runs along it, and open contraflow lanes both ways."""
        from shapely import LineString, STRtree
        shapes = [LineString(f["points"]) for f in lanes]
        tree = STRtree(shapes)
        for s in base:
            line = LineString(s["pts"])
            if s["street"] in BOTH_WAYS:
                s["way"] = 0
            for q in (0.3, 0.5, 0.7):
                p = line.interpolate(q, normalized=True)
                for j in map(int, tree.query(p.buffer(30))):
                    f = lanes[j]
                    if shapes[j].distance(p) > 30 or cars.plain(f["street"] or "") != cars.plain(s["street"]):
                        continue
                    kind = KIND[f["type"]]
                    if kind and FEEL[kind] < FEEL[s["kind"]]:
                        s["kind"] = kind
                    if "ontra-flow" in f["type"] or "ontra-flow" in f["details"]:
                        s["way"] = 0

    def node(self, p):
        """One number for each spot, within 15 feet."""
        cell = (round(p[0] / 15), round(p[1] / 15))
        best = (15.0, None)
        for x in (-1, 0, 1):
            for y in (-1, 0, 1):
                for n in self.where.get((cell[0] + x, cell[1] + y), ()):
                    gap = math.dist(self.nodes[n], p)
                    if gap < best[0]:
                        best = gap, n
        if best[1] is None:
            self.nodes.append(p)
            self.where.setdefault(cell, []).append(len(self.nodes) - 1)
            return len(self.nodes) - 1
        return best[1]

    def add(self, s, pts, piece):
        a, b = self.node(pts[0]), self.node(pts[-1])
        length = sum(map(math.dist, pts, pts[1:]))
        if a == b and length < 60:
            return
        for d in (1, -1):
            if s["way"] != -d:
                self.links.append(dict(id=s["id"], piece=piece, street=s["street"], kind=s["kind"], major=s["major"], start=a if d == 1 else b, end=b if d == 1 else a,
                                       pts=pts[::d], length=length, cost=length * FEEL[s["kind"]] / SPEED + CORNER))

    def trim(self):
        """Keep the part of the network where every place can reach every other."""
        import numpy as np, scipy.sparse as sp
        from scipy.sparse.csgraph import connected_components
        n = len(self.nodes)
        g = sp.csr_matrix((np.ones(len(self.links)), ([l["start"] for l in self.links], [l["end"] for l in self.links])), (n, n))
        _, group = connected_components(g, connection="strong")
        main = np.bincount(group).argmax()
        self.dropped = [l for l in self.links if group[l["start"]] != main or group[l["end"]] != main]
        self.links = [l for l in self.links if group[l["start"]] == main and group[l["end"]] == main]
        keep = {m: i for i, m in enumerate(sorted({l[e] for l in self.links for e in ("start", "end")}))}
        self.nodes = [self.nodes[m] for m in keep]
        for l in self.links:
            l["start"], l["end"] = keep[l["start"]], keep[l["end"]]


if __name__ == "__main__":
    net = Network()
    miles = collections.Counter()
    for l in net.links:
        miles[l["kind"]] += l["length"] / 5280 / 2
    print(len(net.nodes), "corners", len(net.links), "one-direction links; miles by kind", {k: round(v, 1) for k, v in miles.items()})
    lost = collections.Counter(l["street"] for l in net.dropped)
    print("left out because nothing connects", len(net.dropped), lost.most_common(25))
