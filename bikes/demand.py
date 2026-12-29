"""A first guess at where people ride their own bikes, before any count is used.

Commutes come from the Census. Other trips join homes and jobs by distance. Rides to and from
other towns enter and leave at the city line. trips.py changes these guesses to match the counts.
"""
import json, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bluebikes, network  # noqa: E402

MILE = 5280
NEARBY = 500  # ft. Homes and jobs are spread this far, because the Census puts some large employers at one address
OTHER = 0.5  # share of rides that are not commutes. A rough guess: no source here measures it
FAR = 2.5  # miles. How quickly people give up riding as trips get longer. A guess, checked against Bluebikes


def appeal(feet):
    """How likely a trip of this length is to be ridden: few very short ones, few long ones."""
    import numpy as np
    miles = np.asarray(feet, float) / MILE
    return (1 - np.exp(-miles / 0.4)) * np.exp(-miles / FAR)


def demand(net, router):
    """rides[a, b]: relative number of rides from corner a to corner b."""
    import numpy as np
    from shapely import LineString, Point, prepare
    ends = json.loads((HERE / "inputs/ends.json").read_text())
    n, xy = len(net.nodes), np.array(net.nodes)
    zones = np.array([z[1:3] for z in ends["zones"]], float)
    own = len(ends["cambridge_zones"]) if isinstance(ends["cambridge_zones"], list) else ends["cambridge_zones"]
    homes, jobs = np.zeros((own, n)), np.zeros((own, n))
    corners, usable = {}, np.zeros(n, bool)
    for l in net.links:
        corners.setdefault(l["id"], set()).update((l["start"], l["end"]))
        if l["kind"] != "highway":
            usable[[l["start"], l["end"]]] = True
    lines = {s["id"]: s["pts"][len(s["pts"]) // 2] for s in network.cars.load_streets()}
    for i, (h, j, z) in ends["segments"].items():
        at = list(corners.get(i, ())) or ([int(np.hypot(*(xy - lines[i]).T).argmin())] if i in lines else [])
        for c in at:
            homes[z, c] += h / len(at); jobs[z, c] += j / len(at)
    near = np.exp(-np.hypot(xy[:, None, 0] - xy[None, :, 0], xy[:, None, 1] - xy[None, :, 1]) / NEARBY) * usable
    near /= near.sum(1, keepdims=True)
    homes, jobs = homes @ near, jobs @ near
    H, J = (m / np.maximum(m.sum(1, keepdims=True), 1e-9) for m in (homes, jobs))
    feet = router.time * network.SPEED

    inside, home_out, work_out = np.zeros((own, own)), np.zeros((own, len(zones))), np.zeros((own, len(zones)))
    for h, w, people in ends["flows"]:
        if h < own and w < own:
            inside[h, w] += people
        elif h < own:
            home_out[h, w] += people
        elif w < own:
            work_out[w, h] += people
    commute = H.T @ inside @ J * appeal(feet)

    # Other towns: ride to the gate that makes the whole trip easiest, with some spread between close calls.
    town = bluebikes.city()
    inner = town.buffer(-300)
    prepare(inner)
    door = np.array(bluebikes.gates(net, town))

    def outside(places):
        t = np.full((len(places), len(door)), np.inf)
        for i, p in enumerate(places):
            for j, g in enumerate(door):
                if np.hypot(*(xy[g] - p)) < 12 * MILE and not inner.intersects(LineString([p, xy[g]])):
                    t[i, j] = np.hypot(*(xy[g] - p)) * bluebikes.WINDING / network.SPEED
        return t

    def split(t):
        """Shares between gates, by minutes lost against the best one."""
        best = t.min(0, keepdims=True)
        with np.errstate(invalid="ignore"):
            s = np.where(np.isfinite(t), np.exp(-(t - best) / 90), 0)
        return s / np.maximum(s.sum(0, keepdims=True), 1e-9), best[0]

    away = zones[own:]
    reach = outside(away)
    ways = H.T @ home_out[:, own:] + J.T @ work_out[:, own:]  # corner x town, one way each
    for i in range(len(away)):
        if not np.isfinite(reach[i]).any() or not ways[:, i].any():
            continue
        share, best = split(reach[i][:, None] + router.time[door])
        commute[door] += share * (ways[:, i] * appeal(best * network.SPEED))[None]

    # Commutes from one town to another that pass through Cambridge.
    for h, w, people in ends["flows"]:
        a, b = h - own, w - own
        if a < 0 or b < 0 or a == b:
            continue
        length = np.hypot(*(away[a] - away[b])) * bluebikes.WINDING
        if appeal(length) * people < 0.2 or not np.isfinite(reach[a]).any() or not np.isfinite(reach[b]).any():
            continue
        t = reach[a][:, None] + router.time[np.ix_(door, door)] + reach[b][None]
        around = length / network.SPEED
        s = np.where(np.isfinite(t), np.exp(-(t - t.min()) / 90), 0)
        s /= s.sum()
        # Some would rather go around the city than through it.
        s *= 1 / (1 + np.exp((t.min() - 1.25 * around) / 90))
        commute[np.ix_(door, door)] += s * people * appeal(t.min() * network.SPEED)
    commute = commute + commute.T  # there and back

    use = homes.sum(0) / homes.sum() + jobs.sum(0) / jobs.sum()
    other = np.outer(use, use) * appeal(feet) / np.maximum(feet / MILE, 0.3)
    np.fill_diagonal(commute, 0); np.fill_diagonal(other, 0)
    rides = (1 - OTHER) * commute / commute.sum() + OTHER * other / other.sum()
    kind = np.zeros(n, bool)
    kind[door] = True
    return rides, kind
