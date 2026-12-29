"""Simulate a year of bike trips that match the estimated counts.

    python3 bikes/build.py          rebuild data.json.gz (needs requirements.txt, scipy, pyproj and fetch.py's downloads)
    python3 bikes/build.py --test   hide places in turn, compare with counts never used, write accuracy.json

Method and limits are in README.md.
"""
import argparse, datetime, gzip, json, math, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bluebikes, network, places, sanitize, trips  # noqa: E402

MONTHS = "January February March April May June July August September October November December".split()
DAYS = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split()


class Model:
    def __init__(self, cache):
        import numpy as np
        self.net = network.Network()
        self.counts = places.load()
        self.counted = trips.Counted(self.net, self.counts)
        self.router = bluebikes.Router(self.net)
        data = dict(np.load(cache / "bluebikes.npz"))
        self.shared, self.rides, self.about = trips.shared(self.net, data, self.counted, self.router)
        passes = self.counted.matrix(self.shared) @ self.rides
        self.passes = trips.smooth(np.asarray(passes.todense()))
        # Where Bluebikes alone exceed the estimate, raise the estimate and add no own bikes.
        self.total = np.where(self.counted.empty[:, None], 0, np.maximum(self.counted.target, self.passes))
        self.own = np.maximum(self.total - self.passes, 0)
        self.about["raised_percent"] = round(100 * float(self.total.sum() / self.counted.target.sum() - 1), 2)
        self.offered, self.first, self.gate = trips.offer(self.net, self.counted.turns)
        self.A = self.counted.matrix(self.offered)

    def at_place(self, rows):
        import numpy as np
        return np.array([rows[self.counted.rows == p].sum(0) for p in range(len(self.counts["places"]))])


def periods():
    """Average quarter hours of four parts of the week, as columns."""
    import numpy as np
    slot = np.arange(trips.SLOTS)
    quarter, weekday = slot % 96, slot // 96 % 7 < 5
    parts = {"weekday 7 to 10 AM": weekday & (quarter >= 28) & (quarter < 40), "weekday 4 to 7 PM": weekday & (quarter >= 64) & (quarter < 76),
             "weekday 10 AM to 4 PM": weekday & (quarter >= 40) & (quarter < 64), "weekend": ~weekday}
    return list(parts), np.stack([p / p.sum() for p in parts.values()], 1)


def scores(guess, real):
    import numpy as np
    miss = np.abs(guess / real - 1)
    return {"typical_miss_percent": round(100 * float(np.median(miss))), "within_30_percent": round(100 * float(np.mean(miss < 0.3))),
            "within_a_factor_of_2": round(100 * float(np.mean(np.abs(np.log(guess / real)) < math.log(2)))), "total_ratio": round(float(guess.sum() / real.sum()), 2)}


def hidden_test(m):
    """Predict each of the 45 places from the others. Scores compare all bikes, Bluebikes included."""
    import numpy as np
    names, P = periods()
    own, shared, total = m.own @ P, m.at_place(m.passes * ~m.counted.empty[:, None] @ P), m.at_place(m.total @ P)
    rows, n = m.counted.rows, len(m.counts["places"])
    base = m.at_place((m.A @ m.first)[:, None])[:, 0]
    rest = total - shared
    guess = {"fitted trips": [], "first guess only": [], "every place the same": []}
    for p in range(n):
        keep, others = rows != p, np.arange(n) != p
        w = trips.fit(m.A[keep], m.first, own[keep], m.counted.spread[keep], rows[keep])
        guess["fitted trips"].append((m.A[~keep] @ w).sum(0) + shared[p])
        guess["first guess only"].append(base[p] * np.median(np.maximum(rest[others], 0.01) / base[others, None], 0) + shared[p])
        guess["every place the same"].append(np.median(rest[others], 0) + shared[p])
    return {k: scores(np.array(v)[:, :2], total[:, :2]) for k, v in guess.items()} | {
        "by_place": {m.counts["places"][p]["name"]: dict(zip(names, (round(float(x), 2) for x in guess["fitted trips"][p] / total[p]))) for p in range(n)}}


def outside_test(m):
    """Compare with six counted places that neither the estimates nor the fit ever used."""
    import numpy as np
    source = json.loads(gzip.decompress(sanitize.SOURCE.read_bytes()))
    use, mix = trips.patterns(m.own)
    w = trips.fit(m.A, m.first, use, m.counted.spread, m.counted.rows)
    base = m.at_place((m.A @ m.first)[:, None])[:, 0]
    real, guess, by = [], {"fitted trips": [], "first guess only": [], "every place the same": []}, {}
    for name, (_, when, _) in sanitize.TEST_ONLY.items():
        place = source["other_places"][name]
        j = places.Junction(m.net, dict(name=name, lat=place["at"][0], lng=place["at"][1]))
        into, out = set(j.into), set(j.out)
        passes = lambda paths: np.array([bool(into & set(p)) and bool(out & set(p)) for p in paths], float)
        date = datetime.date.fromisoformat(when)
        slots = [((date.month - 1) * 7 + date.weekday()) * 96 + q for q in place["slots"]]
        busy = sanitize.day_factor(source["days_alike"], when) * math.exp(sanitize.YEAR[date.year - 2021] - sanitize.YEAR[5])
        real.append(sum(sum(c[3]) for c in place["cells"]) / busy)
        # Bluebikes here, steadied over the month's weekdays
        days = [((date.month - 1) * 7 + d) * 96 + s % 96 for s in slots for d in range(5)]
        known = float((passes(m.shared) @ m.rides)[days].sum()) / 5
        here, mine = passes(m.offered), m.at_place(m.own)[:, slots].sum(1)
        guess["fitted trips"].append(known + float(here @ (w @ mix[:, slots].sum(1))))
        guess["first guess only"].append(known + float(here @ m.first) * float(np.median(mine / base)))
        guess["every place the same"].append(known + float(np.median(mine)))
        by[name] = [round(guess["fitted trips"][-1]), round(real[-1])]
    return {k: scores(np.array(v), np.array(real)) for k, v in guess.items()} | {"by_place_estimate_and_count": by}


def write(m):
    """Fit the own-bike trips to every quarter hour and save what the page needs."""
    import collections
    import numpy as np
    own, mix = trips.patterns(np.concatenate([m.own, m.passes]))
    own = own[: len(m.own)]
    w = trips.fit(m.A, m.first, own, m.counted.spread, m.counted.rows)
    # Keep fewer trips. Busy ones always stay. Others are drawn by weight and then stand in for those dropped,
    # so quiet streets do not lose bikes. The last trip on any street or counted turn stays too. Then fit again.
    size = w.sum(1)
    low, high = 0.0, size.sum()
    for _ in range(60):  # the weight above which a trip always stays
        cut = (low + high) / 2
        low, high = (cut, high) if np.minimum(size / cut, 1).sum() > trips.KEEP else (low, cut)
    chance = np.minimum(size / cut, 1)
    steps = np.cumsum(chance) + np.random.default_rng(1).random()
    drawn = np.floor(steps) > np.floor(steps - chance)
    seen, turns, keep = set(), set(), []
    made = m.A.tocsc()
    for j in sorted(range(len(size)), key=lambda j: (not drawn[j], -size[j])):
        links, rows = set(m.offered[j]), set(made.indices[made.indptr[j]: made.indptr[j + 1]].tolist())
        if drawn[j] or links - seen or rows - turns:
            keep.append(j)
            seen |= links
            turns |= rows
    keep = np.array(sorted(keep))
    A, offered = m.A[:, keep], [m.offered[j] for j in keep]
    stands = np.where(drawn[keep], 1 / chance[keep], 1)
    w = trips.fit(A, w[keep] * stands[:, None], own, m.counted.spread, m.counted.rows)
    shared = trips.project(np.asarray(m.rides.todense()), mix)

    simulated, wanted = (A @ w) @ mix, m.own
    hours = lambda x: x.reshape(len(x), -1, 4).sum(2)
    a, b = hours(m.at_place(simulated)), hours(m.at_place(wanted))
    busy = b > 20
    miss = np.abs(a - b)[busy] / b[busy]
    m.about["fit"] = {"own_bikes_against_estimate": round(float(a.sum() / b.sum()), 3), "typical_hourly_miss_percent": round(100 * float(np.median(miss)), 1),
                      "hours_within_20_percent": round(100 * float(np.mean(miss < 0.2)))}
    feet = np.array([l["length"] for l in m.net.links])
    average = lambda paths, x: round(float(sum(feet[list(p)].sum() * v for p, v in zip(paths, x.sum(1))) / x.sum() / 5280), 2)
    m.about["average_miles_in_city"] = {"own": average(offered, w), "bluebikes": average(m.shared, shared)}
    m.about["rides_an_average_day"] = {"own": round(float(w.sum() * 96)), "bluebikes": round(float(shared.sum() * 96))}

    # One line for each street piece. A link rides it forward (1) or back (-1).
    names, lines, links, at = {}, [], [], {}
    for k, l in enumerate(m.net.links):
        back = at.get((l["end"], l["start"], l["id"], l["piece"]))
        if back is None:
            at[l["start"], l["end"], l["id"], l["piece"]] = len(lines)
            lines.append([names.setdefault(l["street"], len(names)), l["kind"], [round(10 * c) for p in l["pts"] for c in p]])
            links.append([len(lines) - 1, 1, l["start"], l["end"]])
        else:
            links.append([back, -1, l["start"], l["end"]])
    top = mix.max(1)
    pack = lambda paths, x: [[[round(float(v), 4) for v in row], list(map(int, p))] for p, row in zip(paths, x) if row.sum() * 96 * 365 >= 1]
    total = trips.project(m.at_place(m.total), mix)
    x0, y0 = network.cars.project(*network.cars.VIEW[:2])
    x1, y1 = network.cars.project(*network.cars.VIEW[2:])
    where = [network.cars.project(p["lng"], p["lat"]) for p in m.counts["places"]]
    out = {"about": "Simulated bike trips for an average week in each month of 2026. Lines are tenths of a foot east and north of (761000, 2963000) in EPSG:2249.",
           "view": [round(v) for v in (x0, y0, x1, y1)], "months": MONTHS, "days": DAYS, "sunrise_sunset": m.counts["sunrise_sunset"],
           "streets": list(names), "lines": lines, "links": links,
           "patterns": {"top": [round(float(t), 4) for t in top], "share": [[round(9999 * float(v / t)) for v in row] for row, t in zip(mix, top)]},
           "own": pack(offered, w), "bluebikes": pack(m.shared, shared),
           "places": [[p["name"], round(x), round(y), p["grade"], int(p["sensor"]), [round(float(v), 3) for v in t], sorted(set(j.into))]
                      for p, (x, y), t, j in zip(m.counts["places"], where, total, m.counted.junctions)],
           "water": json.loads((HERE.parent / "traffic/data.json").read_text())["water"],
           "result": m.about, "accuracy": json.loads((HERE / "accuracy.json").read_text())}
    raw = json.dumps(out, separators=(",", ":"), ensure_ascii=False).encode()
    (HERE / "data.json.gz").write_bytes(gzip.compress(raw, 9, mtime=0))
    print(len(out["own"]), "own-bike trips,", len(out["bluebikes"]), "Bluebikes routes,", len(raw) // 1024, "KB,", (HERE / "data.json.gz").stat().st_size // 1024, "KB packed", m.about)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--test", action="store_true")
    parser.add_argument("--cache", type=pathlib.Path, default=bluebikes.CACHE, help="where fetch.py saved bluebikes.npz")
    args = parser.parse_args()
    m = Model(args.cache)
    if args.test:
        result = {"hidden_places": hidden_test(m), "places_never_used": outside_test(m)}
        (HERE / "accuracy.json").write_text(json.dumps(result, indent=1, ensure_ascii=False) + "\n")
        return print(json.dumps(result, indent=1, ensure_ascii=False))
    write(m)


if __name__ == "__main__":
    main()
