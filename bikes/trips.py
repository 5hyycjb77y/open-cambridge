"""Give every simulated bike a whole trip.

Bluebikes trips are known, so each counts once and none is fitted. Own-bike trips are offered in
large numbers and then weighted, so that with the Bluebikes they add up to the estimated bikes at
45 places in every quarter hour of an average week in each month. Cars are done much the same way
in traffic/trips.py. Method and limits are in README.md.
"""
import collections, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bluebikes, demand, network, places  # noqa: E402

PATTERNS = 12  # time patterns shared by all trips
SAMPLE = 40000  # rides drawn from the first guess
KEEP = 11000  # own-bike trips kept, as for cars
TASTES, SPREAD = 6, 0.15  # sets of street preferences, and how much they differ, so riders do not all pick one route
TRUST = 10  # how closely to follow the counts rather than the first guess. Chosen with the hidden-place test
SLOTS = 12 * 7 * 96


def patterns(rows, count=PATTERNS, rounds=200):
    """Split rows of bikes by quarter hour into a few shared time patterns (non-negative factoring)."""
    import numpy as np
    rng = np.random.default_rng(1)
    use = rng.random((len(rows), count)) + 0.1
    mix = rng.random((count, rows.shape[1])) + 0.1
    use *= rows.mean() / (use @ mix).mean()
    for _ in range(rounds):
        use *= (rows / np.maximum(use @ mix, 1e-9)) @ mix.T / mix.sum(1)
        mix *= use.T @ (rows / np.maximum(use @ mix, 1e-9)) / use.sum(0)[:, None]
    size = mix.mean(1)
    return use * size, mix / size[:, None]


def project(rows, mix, rounds=100):
    """Weights that describe other rows with patterns already found."""
    import numpy as np
    use = np.outer(rows.sum(1), np.ones(len(mix))) / mix.sum()
    for _ in range(rounds):
        use *= (rows / np.maximum(use @ mix, 1e-9)) @ mix.T / mix.sum(1)
    return use


def smooth(rows):
    """Steady the Bluebikes averages, which rest on four or five real days each."""
    import numpy as np
    a = rows.reshape(len(rows), 12, 7, 96)
    out = np.empty_like(a)
    for group in (slice(0, 5), slice(5, 7)):
        shape = a[:, :, group].mean(2, keepdims=True)
        shape = (np.roll(shape, 1, 3) + 2 * shape + np.roll(shape, -1, 3)) / 4
        level = a[:, :, group].sum(3, keepdims=True) / np.maximum(shape.sum(3, keepdims=True), 1e-9)
        out[:, :, group] = shape * level
    return out.reshape(rows.shape)


class Counted:
    """The counted movements and which trips make them."""

    def __init__(self, net, counts):
        import numpy as np
        self.places = counts["places"]
        self.rows, self.turns, self.pairs = [], [], collections.defaultdict(list)
        targets, spread, found = [], [], {}
        listed = places.movements(net, counts)

        def add(p, pairs, bikes, sigma):
            for q in pairs:
                self.pairs[q].append(len(targets))
            targets.append(bikes)
            spread.append(sigma)
            self.rows.append(p)
            self.turns.append(pairs)

        for p, i, pairs in listed:
            m = self.places[p]["movements"][i]
            if not pairs:
                continue
            # Tiny turns are added together at each place, and so are turns the City listed under two names.
            key = (p, "tiny") if m["grade"] == "T" else (p, *pairs)
            if key in found:
                row = found[key]
                targets[row] = targets[row] + np.array(m["v"], float)
                for q in pairs if m["grade"] == "T" else ():
                    self.pairs[q].append(row)
                self.turns[row] = sorted(set(self.turns[row]) | set(pairs))
            else:
                found[key] = len(targets)
                add(p, pairs, np.array(m["v"], float), 0.6 if m["grade"] == "T" else m["sigma"])
        known = len(targets)
        for p, pairs in places.unseen(net, counts, listed):
            add(p, pairs, np.zeros(SLOTS), 0.6)
            self.turns[-1] = []  # no need to offer trips that make them
        self.empty = np.arange(len(targets)) >= known
        self.target = np.array(targets) / counts["unit"]
        self.spread, self.rows = np.array(spread), np.array(self.rows)
        self.junctions = [places.Junction(net, p) for p in self.places]
        self.into, self.out = collections.defaultdict(list), collections.defaultdict(list)
        for p, j in enumerate(self.junctions):
            for k in j.into:
                self.into[k].append(p)
            for k in j.out:
                self.out[k].append(p)

    def made(self, path):
        """Movements this route makes, in order."""
        came, rows = {}, []
        for k in path:
            for p in self.out.get(k, ()):
                if p in came:
                    # A pair can fit several of the City's turns, such as right and bear right. They share it by size.
                    rows += [r for r in self.pairs.get((came.pop(p), k), ()) if self.rows[r] == p]
            for p in self.into.get(k, ()):
                came[p] = k
        return rows

    def matrix(self, paths):
        import numpy as np, scipy.sparse as sp
        made = [self.made(p) for p in paths]
        size = self.target.mean(1) + 1e-6
        share = [size[q] / sum(size[r] for r in m if self.rows[r] == self.rows[q]) for m in made for q in m]
        return sp.csr_matrix((np.array(share), ([r for m in made for r in m], [j for j, m in enumerate(made) for _ in m])), (len(self.target), len(paths)))


def shared(net, data, counted, router):
    """Bluebikes: routes in the city, and average rides on each by quarter hour."""
    import numpy as np, scipy.sparse as sp
    find, _ = bluebikes.routes(net, router, data["station_at"])
    pair = data["start"].astype(int) * len(data["station_at"]) + data["end"]
    pairs, which = np.unique(pair, return_inverse=True)
    index, of = {}, np.full(len(pairs), -1)
    for i, p in enumerate(pairs):
        e = find(*divmod(int(p), len(data["station_at"])))
        if e:
            of[i] = index.setdefault(e, len(index))
    paths = [router.path(*e) for e in index]
    route = of[which]
    slot = (data["month"].astype(int) * 7 + data["weekday"]) * 96 + data["quarter"]
    real = data["days"].astype(float).reshape(-1).repeat(96)
    ok = route >= 0
    rides = sp.csr_matrix((1 / real[slot[ok]], (route[ok], slot[ok])), (len(paths), SLOTS))
    return paths, rides, dict(trips=int(len(route)), in_city=int(ok.sum()))


def offer(net, turns=()):
    """Many possible own-bike trips, each with a starting weight from the first guess.
    turns: the link pairs of each counted movement, so that each has trips that make it."""
    import numpy as np
    rng = np.random.default_rng(1)
    plain = np.array([l["cost"] for l in net.links])
    base = bluebikes.Router(net)
    rides, gate = demand.demand(net, base)
    flat = np.cumsum(rides.ravel())
    n = len(net.nodes)
    found = collections.Counter()
    routers = [base] + [bluebikes.Router(net, plain * np.exp(rng.normal(0, SPREAD, len(plain)))) for _ in range(TASTES - 1)]
    for t, r in enumerate(routers):
        draws = np.searchsorted(flat, (np.arange(SAMPLE // TASTES) + rng.random(SAMPLE // TASTES)) / (SAMPLE // TASTES) * flat[-1])
        for d in np.minimum(draws, n * n - 1):
            path = r.path(*divmod(int(d), n))
            if path:
                found[tuple(path)] += 1
    begins, finishes = (v / v.sum() for v in (rides.sum(1), rides.sum(0)))

    def through(middle, wanted):
        """Add trips that ride these links in turn and go the least out of their way."""
        first, last = net.links[middle[0]], net.links[middle[-1]]
        a, b = rng.choice(n, 60, p=begins), rng.choice(n, 60, p=finishes)
        a[0], b[0] = first["start"], last["end"]
        a, b = np.repeat(a, 60), np.tile(b, 60)
        ride = base.time[a, first["start"]] + plain[list(middle)].sum() + base.time[last["end"], b]
        short = base.time[a, b]
        for q in np.argsort((ride - short) / (short + 60) + 0.1 * rng.random(len(a)) + 0.6 * np.exp(-ride / 200)):
            if not wanted:
                return
            path = (*base.path(int(a[q]), first["start"]), *middle, *base.path(last["end"], int(b[q])))
            seen = [net.links[path[0]]["start"], *(net.links[e]["end"] for e in path)]
            if len(set(seen)) == len(seen):  # no loops and no turning back
                found[path] += 0.1
                wanted -= 1

    # Every counted turn and every street gets a few trips, so quiet ones can carry bikes too.
    for pairs in turns:
        for x, y in pairs:
            inner = base.path(net.links[x]["end"], net.links[y]["start"])
            if x not in inner and y not in inner:
                through((x, *inner, y), max(1, 8 // len(pairs)))
    used = collections.Counter(k for p in found for k in p)
    for k in range(len(net.links)):
        if used[k] < 3:
            through((k,), 3 - used[k])
    return list(found), np.array(list(found.values()), float), gate


def overall(A, first, target, rows):
    """How many bikes one unit of the first guess stands for: the middle place's answer."""
    import numpy as np
    base = A @ first
    ratio = [target[rows == p].sum() / base[rows == p].sum() for p in np.unique(rows) if base[rows == p].sum() > 0]
    return float(np.median(ratio))


def fit(A, first, target, spread, rows, trust=TRUST, rounds=40):
    """Weights for each time pattern that match the counts and otherwise keep the first guess's pattern.

    Every counted movement gets one factor, and a trip is scaled by the factors of the movements it makes.
    So trips that pass the same counts change alike, and a trip that passes none keeps its first weight.
    A factor is held back more where the count is less sure. rows: the place of each movement.
    first: one starting weight for each trip, or one for each trip and pattern, already scaled.
    """
    import numpy as np
    back, out = A.T.tocsr(), np.empty((A.shape[1], target.shape[1]))
    for k, f in enumerate(target.T):
        start = first[:, k] if first.ndim == 2 else first * overall(A, first, f, rows)
        slack = spread**2 * np.maximum(f, 0.02 * f.mean()) / trust
        factor = np.zeros(len(f))  # logarithms
        weights = lambda x: start * np.exp(np.minimum(back @ x, 30))
        cost = lambda x: weights(x).sum() - f @ x + 0.5 * (slack * x * x).sum()
        for _ in range(rounds):  # Newton steps on a convex problem
            w = weights(factor)
            slope = A @ w - f + slack * factor
            if np.abs(slope).max() < 1e-4 * f.mean():
                break
            curve = (A.multiply(w) @ back).toarray()
            curve[np.diag_indices(len(f))] += slack
            step, size, now = np.linalg.solve(curve, slope), 1.0, cost(factor)
            while cost(factor - size * step) > now - 1e-4 * size * (slope @ step) and size > 1e-4:
                size /= 2
            factor -= size * step
        out[:, k] = weights(factor)
    return out
