"""Give every simulated car a whole trip, so none appears or vanishes mid-street.

A trip starts at the edge of the map or at a parking place, follows real one-way
rules, and ends at a parking place or the edge of the map. Trip numbers are fitted
so that together they add up to the estimated traffic on each street.
Census commuting totals decide which ways in and out make sense together.
"""
import collections, csv, json, math, pathlib

HERE = pathlib.Path(__file__).resolve().parent
SPEED = {"1": 25, "2": 22, "0": 16}  # miles per hour with nothing in the way
PERIODS = {  # name: (day, hours the trips are fitted to)
    "morning": ("weekday", [7, 8, 9]), "midday": ("weekday", [10, 11, 12, 13, 14]), "evening": ("weekday", [15, 16, 17, 18]),
    "night": ("weekday", [19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6]), "weekend": ("saturday", list(range(8, 22)))}
KEEP = 11000
ENDS, PAIRS = 100, 5000  # places of each kind tried, and pairs of them, for every street
SHORT = 1  # short trips offered for each street
# Trips offered for each street, by whether they start and end parked. A few gates carry most
# through traffic, so without a share for each kind most streets would be offered the same trips.
OFFER = {(0, 0): 4, (0, 1): 7, (1, 0): 7, (1, 1): 4}
PARKED = 0.03  # starting weight of each parked end, before fitting


def curb_spaces():
    spaces = collections.Counter()
    for r in csv.DictReader(open(HERE.parent / "parking/block-faces.csv", encoding="utf-8")):
        spaces[r["face_id"].rsplit("-", 1)[0]] += float(r["central"] or 0)
    return spaces


class Sense:
    """How well a trip suits where people live and work.

    For each pair of towns: how many people commute between them, and how far out of
    the way this route would take them. Trips that suit nobody are dropped.
    """

    def __init__(self):
        import numpy as np
        self.np = np
        data = json.loads((HERE / "inputs/commutes.json").read_text())
        flows = np.array(data["flows"], float)
        both = np.concatenate([flows, flows[:, [1, 0, 2]]])
        at = np.array([z[1:] for z in data["zones"]] + [[0, 0]], float)
        self.groups = {}
        for start in (0, 1):
            for end in (0, 1):
                f = both[((both[:, 0] < 0) == bool(start)) & ((both[:, 1] < 0) == bool(end))]
                self.groups[start, end] = at[f[:, 0].astype(int)], at[f[:, 1].astype(int)], f[:, 2]

    def __call__(self, start, end, a, b, driven):
        """People-weighted fit, and the smallest detour in feet."""
        np = self.np
        if start and end:
            return 1.0, 0.0
        o, d, n = self.groups[start, end]
        o, d = (np.array([a]) if start else o), (np.array([b]) if end else d)
        gap = lambda p, q: np.hypot(*(p - q).T)
        direct = gap(o, d)
        extra = gap(o, np.array([a])) + driven + gap(d, np.array([b])) - direct
        return float((n * np.exp(-np.maximum(extra, 0) / (min(2500, 300 + 0.35 * driven) + 0.002 * direct))).sum()), float(extra.min())


def make(rows, ids, lengths, city_gate, flows):
    """rows: data.json street rows. city_gate: nodes where a street leaves the map.
    flows: period -> vehicles per hour on each row. Returns trips and how well they fit."""
    import numpy as np, scipy.sparse as sp
    from scipy.sparse.csgraph import dijkstra
    rng = np.random.default_rng(1)
    n = len(rows)
    node = {v: i for i, v in enumerate(sorted({r[4] for r in rows} | {r[5] for r in rows}))}
    U, V = np.array([node[r[4]] for r in rows]), np.array([node[r[5]] for r in rows])
    cost = np.array([L / (SPEED[r[1]] * 1.467) + 6 for r, L in zip(rows, lengths)])
    edge = {}
    for k in np.argsort(-cost):  # the quicker of two parallel links wins
        edge[U[k], V[k]] = k
    G = sp.csr_matrix(([cost[k] for k in edge.values()], ([a for a, _ in edge], [b for _, b in edge])), (len(node), len(node)))
    D, before = dijkstra(G, return_predecessors=True)

    def between(a, b):
        out = []
        while a != b:
            p = before[a, b]
            if p < 0:
                return None
            out.append(edge[p, b])
            b = p
        return out[::-1]

    gates = {node[g] for g in city_gate if g in node}
    average = sum(flows.values()) / len(flows)
    spaces = curb_spaces()
    # On-street spaces, plus a little for driveways, lots and garages on each named block.
    park = np.array([(spaces.get(i, 0) + 3 * (r[1] != "1")) * bool(r[0]) for r, i in zip(rows, ids)])
    # The most cars an hour that can start or end parked on a block: its curb, driveways, lots and
    # garages. A highway without curb parking has next to none. This is our rough limit.
    room = np.array([4 if r[1] == "1" and not spaces.get(i, 0) else 20 + 1.5 * spaces.get(i, 0) + L / 8 for r, i, L in zip(rows, ids, lengths)])
    enter = np.array([average[k] if U[k] in gates else 0 for k in range(n)])
    leave = np.array([average[k] if V[k] in gates else 0 for k in range(n)])
    pick = lambda w, m: rng.choice(n, m, p=w / w.sum())
    trips = {}

    def add(first, last, start, end):
        if first == last:
            path = [first]
        else:
            middle = between(V[first], U[last])
            if middle is None:
                return
            path = [first, *middle, last]
        seen = [U[path[0]], *(V[k] for k in path)]
        if len(set(seen)) == len(seen):  # no loops and no turning back
            trips[(start, end, *map(int, path))] = 1

    def ends(m):
        a, b = pick(enter, m), pick(park, m)
        return np.concatenate([a, b]), np.array([0] * m + [1] * m)

    for k in range(n):
        first, start = ends(ENDS)
        b, c = pick(leave, ENDS), pick(park, ENDS)
        last, end = np.concatenate([b, c]), np.array([0] * ENDS + [1] * ENDS)
        if U[k] in gates or room[k] > 4:
            first[0], start[0] = k, int(U[k] not in gates)
        if V[k] in gates or room[k] > 4:
            last[0], end[0] = k, int(V[k] not in gates)
        m = 2 * ENDS
        i, j = np.divmod(rng.choice(m * m, PAIRS, replace=False), m)
        i[:m], j[m : 2 * m] = 0, 0
        j[:m], i[m : 2 * m] = np.arange(m), np.arange(m)
        f, l = first[i], last[j]
        a = np.where(f == k, 0, D[V[f], U[k]] + cost[k])
        z = np.where(l == k, 0, D[V[k], U[l]])
        direct = np.where((f == k) | (l == k), a + z, D[V[f], U[l]])
        # Unreachable pairs have infinite costs. Skip them before subtracting.
        extra = np.full_like(direct, np.inf)
        ok = np.isfinite(direct)
        extra[ok] = (a[ok] + z[ok] - direct[ok]) / (direct[ok] + 60)
        plain = np.where(np.isfinite(extra), extra, 9) + rng.random(len(f)) * 0.08
        # Mostly longer trips, then a few short ones that let quiet side streets fit too.
        longer = plain + 0.6 * np.exp(-(a + z) / 90)
        kinds = [(np.where((start[i] == s) & (end[j] == e), longer, 9), wanted) for (s, e), wanted in OFFER.items()]
        for order, wanted in (*kinds, (plain, SHORT)):
            made = 0
            for q in np.argsort(order)[:60]:
                if made >= wanted or order[q] >= 9 or not np.isfinite(extra[q]) or extra[q] > 0.5:
                    break
                f1, l1 = int(f[q]), int(l[q])
                left = [f1] if f1 == k else (lambda m: None if m is None else [f1, *m, k])(between(V[f1], U[k]))
                if left is None:
                    continue
                right = [] if l1 == k else (lambda m: None if m is None else [*m, l1])(between(V[k], U[l1]))
                if right is None:
                    continue
                path = left + right
                seen = [U[path[0]], *(V[e] for e in path)]
                if len(set(seen)) == len(seen):
                    trips[(int(start[i[q]]), int(end[j[q]]), *map(int, path))] = 1
                    made += 1
    for f, l in zip(pick(enter, 6000), pick(leave, 6000)):
        add(int(f), int(l), 0, 0)
    sense, trips, suits = Sense(), list(trips), {}
    begin = lambda k: (rows[k][7][0] / 10, rows[k][7][1] / 10)
    finish = lambda k: (rows[k][7][-2] / 10, rows[k][7][-1] / 10)
    for t in trips:
        driven = sum(lengths[k] for k in t[2:])
        if t[0] and t[1]:
            suits[t] = (1.0, 0.0) if len(t) > 3 and driven > 800 else (0.0, 9e9)
        else:
            suits[t] = sense(t[0], t[1], begin(t[2]), finish(t[-1]), driven)
    # Going backwards wastes twice the distance driven, going sideways about the same.
    good = [t for t in trips if suits[t][1] < min(3000, 0.6 * sum(lengths[k] for k in t[2:]))]
    # A street that no sensible trip uses keeps the least odd one it has.
    left = {k for t in trips for k in t[2:]} - {k for t in good for k in t[2:]}
    for t in sorted(trips, key=lambda t: suits[t][1]):
        if left & set(t[2:]):
            good.append(t)
            left -= set(t[2:])
    trips = good
    middle = {e: float(np.median([suits[t][0] for t in trips if t[:2] == e] or [1])) for e in ((0, 0), (0, 1), (1, 0), (1, 1))}
    liked = {t: min(5, max(0.02, suits[t][0] / max(middle[t[:2]], 1e-9))) for t in trips}

    def fit(trips, rounds):
        J = np.concatenate([np.full(len(t) - 2, j) for j, t in enumerate(trips)])
        I = np.concatenate([t[2:] for t in trips])
        A = sp.csr_matrix((np.ones(len(I)), (I, J)), (n, len(trips)))
        size, out = np.asarray(A.sum(0)).ravel(), {}
        begins, ends_at = np.array([t[2] for t in trips]), np.array([t[-1] for t in trips])
        # Many different trips could explain the same traffic. Start from a guess that favors
        # longer trips and passing through over parking, and let the counts change it.
        length = np.array([sum(lengths[k] for k in t[2:]) for t in trips])
        first = np.array([PARKED ** (t[0] + t[1]) for t in trips]) * (length / 5280) ** 1.5 * np.array([liked[t] for t in trips])
        for p, f in flows.items():
            w = first * f.sum() / (first * size).sum()
            for _ in range(rounds):
                w *= (A.T @ (f / np.maximum(A @ w, 1e-9))) / size
                for at, parked in ((begins, [t[0] for t in trips]), (ends_at, [t[1] for t in trips])):
                    parked = np.array(parked, bool)
                    used = np.bincount(at[parked], w[parked], n)
                    w[parked] *= np.minimum(1, room / np.maximum(used, 1e-9))[at[parked]]
            out[p] = w
        return A, out

    _, w = fit(trips, 60)
    total = sum(v / v.sum() for v in w.values())
    keep = set(np.argsort(-total)[:KEEP].tolist())
    # Never drop the last trip that uses a street.
    best = {}
    for j in np.argsort(-total):
        for k in trips[j][2:]:
            best.setdefault(k, int(j))
    trips = [trips[j] for j in sorted(keep | set(best.values()))]
    A, w = fit(trips, 80)
    check = {}
    for p, f in flows.items():
        got = A @ w[p]
        busy = f > 50
        check[p] = {"typical_miss_percent": round(100 * float(np.median(np.abs(got - f)[busy] / f[busy])), 1),
                    "within_20_percent": round(100 * float(np.mean(np.abs(got - f)[busy] / f[busy] < 0.2))), "total": round(float(got.sum() / f.sum()), 3)}
    unused = [k for k in range(n) if k not in best]
    everyone = sum(w.values())
    check["parked_ends_percent"] = round(100 * float(sum(v * (t[0] + t[1]) / 2 for v, t in zip(everyone, trips)) / everyone.sum()))
    check["average_miles"] = round(float(sum(v * sum(lengths[k] for k in t[2:]) for v, t in zip(everyone, trips)) / everyone.sum() / 5280), 2)
    return [[t[0], t[1], [round(float(w[p][j]), 2) for p in flows], list(t[2:])] for j, t in enumerate(trips)], check, unused
