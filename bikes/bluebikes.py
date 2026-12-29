"""Route Bluebikes trips through Cambridge and average them over the year.

Each trip counts once. Bluebikes publishes where a trip starts and ends, not its path, so this
takes the easiest route. Trips from other towns enter and leave at the city line.
Reads the trips fetch.py keeps outside the repository. Single trips are never saved here.
"""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import network  # noqa: E402

CACHE = pathlib.Path.home() / ".cache/open-cambridge-bikes"
WINDING = 1.3  # riding distance over straight-line distance, outside the city
CLOSE = 500  # ft. A dock this near the city line counts as inside


def city():
    from shapely import Polygon
    xy = (network.ROOT / "parking/inputs/boundary.csv").read_text().splitlines()[1].split()
    return Polygon([(float(x) - network.cars.OX, float(y) - network.cars.OY) for x, y in zip(xy[::2], xy[1::2])])


def gates(net, town):
    """Corners on the city line, where trips enter and leave."""
    from shapely import Point
    return [n for n, p in enumerate(net.nodes) if town.boundary.distance(q := Point(p)) < 90 or not town.contains(q)]


class Router:
    """Easiest routes between corners of the network."""

    def __init__(self, net, cost=None):
        import numpy as np, scipy.sparse as sp
        from scipy.sparse.csgraph import dijkstra
        self.net, self.cost = net, np.array([l["cost"] for l in net.links]) if cost is None else cost
        self.link = {}
        for k in np.argsort(-self.cost):  # the easier of two parallel links wins
            self.link[net.links[k]["start"], net.links[k]["end"]] = int(k)
        ends = np.array(list(self.link))
        g = sp.csr_matrix((self.cost[list(self.link.values())], (ends[:, 0], ends[:, 1])), (len(net.nodes),) * 2)
        self.time, self.before = dijkstra(g, return_predecessors=True)

    def path(self, a, b):
        out = []
        while a != b:
            p = int(self.before[a, b])
            out.append(self.link[p, b])
            b = p
        return out[::-1]


def routes(net, router, stations):
    """For each pair of docks: the corners where the ride on this network starts and ends, or None if it stays outside."""
    import numpy as np
    from shapely import LineString, Point, prepare
    town = city()
    inner = town.buffer(-300)
    prepare(inner)
    xy, spots = np.array(net.nodes), np.array([network.cars.project(lng, lat) for lat, lng in stations])
    inside = np.array([town.distance(Point(p)) < CLOSE for p in spots])
    door = gates(net, town)
    pace = 1 / network.SPEED
    # Seconds from each dock to each gate without crossing the city, or endless
    reach = np.full((len(spots), len(door)), np.inf)
    near = np.zeros(len(spots), int)
    for i, p in enumerate(spots):
        if inside[i]:
            near[i] = int(np.hypot(*(xy - p).T).argmin())
            continue
        for j, g in enumerate(door):
            if not inner.intersects(LineString([p, xy[g]])):
                reach[i, j] = np.hypot(*(xy[g] - p)) * WINDING * pace
    T = router.time
    D = np.array(door)
    into = {}  # dock -> best gate for each corner, and the time
    for i in np.flatnonzero(~inside):
        t = reach[i][:, None] + T[D]
        into[i] = D[t.argmin(0)], t.min(0)
    back = {}
    for i in np.flatnonzero(~inside):
        t = T[:, D] + reach[i][None]
        back[i] = D[t.argmin(1)], t.min(1)

    def find(a, b):
        if inside[a] and inside[b]:
            return (near[a], near[b]) if near[a] != near[b] else None
        if inside[b]:
            return (int(into[a][0][near[b]]), near[b]) if np.isfinite(into[a][1][near[b]]) else None
        if inside[a]:
            return (near[a], int(back[b][0][near[a]])) if np.isfinite(back[b][1][near[a]]) else None
        if not inner.intersects(LineString([spots[a], spots[b]])):
            return None  # the direct way stays out of the city
        t = into[a][1][D] + reach[b]
        j = int(t.argmin())
        return (int(into[a][0][D[j]]), int(D[j])) if np.isfinite(t[j]) and into[a][0][D[j]] != D[j] else None

    return find, inside
