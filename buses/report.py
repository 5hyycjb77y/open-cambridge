"""Turn the three data files into the summary, the basemap and the downloads. Uses only the standard library.

    python3 -m buses.report           # rewrite them
    python3 -m buses.report --check   # confirm they match, without the measured days
"""
import argparse
import csv
import gzip
import io
import json
import math
from pathlib import Path

from layers.shapes import local

HERE = Path(__file__).resolve().parent
MPH = 3600 / 1609.344
KINDS = ("weekday", "saturday", "sunday")
PERIODS = (("morning peak", 7, 9), ("midday", 10, 14), ("evening peak", 16, 18), ("evening", 19, 22))
ENOUGH, SOME = 100, 20                 # below 20 a share is left out; below 100 it is marked
FREQUENT = 1000                        # headways a route needs before it gets a bunching score
FREE_FLOW = 0.85                       # a block's own quick hours: its 85th-percentile hourly speed
KEEP_GOING, LONGEST_FT = 0.35, 4900.0  # a slow stretch grows while the next block is at least 35% as slow
SPOTS = 12


def read():
    return [json.loads((HERE / name).read_text(encoding="utf-8")) for name in ("network.json", "routes.json", "stops.json")]


def total(grid, days=None, hours=None, first=5):
    rows = grid if days is None else [grid[d] for d in days]
    return sum(sum(r if hours is None else r[hours[0] - first:hours[1] - first + 1]) for r in rows)


def share(part, whole, digits=1):
    return round(100 * part / whole, digits) if whole >= SOME else None


def measures(route, days, hours=None):
    """The scorecard figures for some days of the week and hours."""
    add = lambda group, key: total(route[group][key], days, hours) if key in (route.get(group) or {}) else 0
    m, s, n, early, late = add("travel", "m"), add("travel", "s"), add("on_time", "n"), add("on_time", "early"), add("on_time", "late")
    h, s1, p1 = add("headways", "n"), add("headways", "s1"), add("plan", "p1")
    wait, planned = (add("headways", "s2") / 2 / s1 if s1 else None), (add("plan", "p2") / 2 / p1 if p1 else None)
    return {"mph": round(m / s * MPH, 1) if s else None, "bus_hours": round(s / 3600),
            "on_time": share(n - early - late, n), "early": share(early, n), "late": share(late, n), "stop_passes": n,
            "bunched": share(add("headways", "bunched"), h), "gapped": share(add("headways", "gapped"), h), "headways": h,
            "wait": round(wait, 1) if h >= SOME and wait else None, "planned_wait": round(planned, 1) if h >= SOME and planned else None}


def together(routes):
    """Every route added up."""
    out = {}
    for group in ("travel", "on_time", "headways", "plan"):
        grids = [r[group] for r in routes if r.get(group)]
        out[group] = {k: [[sum(c) for c in zip(*rows)] for rows in zip(*(g[k] for g in grids))] for k in grids[0]}
    return out


def quantile(values, q):
    values = sorted(values)
    at = (len(values) - 1) * q
    low = math.floor(at)
    return values[low] + (values[min(low + 1, len(values) - 1)] - values[low]) * (at - low)


def lost_time(block, days):
    """Weekday bus-seconds beyond what the block's own quick hours would take, per day."""
    m, s, n = (block["travel"][k][0] for k in "msn")
    hourly = [a / b for a, b, c in zip(m, s, n) if c >= days and b and a]
    if len(hourly) < 3:
        return 0.0, 0.0
    free = quantile(hourly, FREE_FLOW)
    return sum(max(0.0, b - a / free) for a, b in zip(m, s)) / days, free


def compass(path):
    dx, dy = path[-2] - path[0], path[-1] - path[1]
    return ("eastbound", "northbound", "westbound", "southbound")[round(math.atan2(dy, dx) / (math.pi / 2)) % 4]


def slow_stretches(blocks, days):
    """Where buses lose the most time, joined along the street in the direction of travel."""
    lost, free = zip(*(lost_time(b, days) for b in blocks))
    before = {}
    for i, b in enumerate(blocks):
        for k in b["next"][:1]:
            before.setdefault(k, []).append(i)
    rate = [v / b["feet"] for v, b in zip(lost, blocks)]
    taken, spots = set(), []
    for seed in sorted(range(len(blocks)), key=lambda i: (-rate[i], i)):
        if seed in taken or not rate[seed]:
            continue
        chain, length = [seed], blocks[seed]["feet"]
        while length < LONGEST_FT:
            options = [(k, True) for k in blocks[chain[-1]]["next"][:1]] + [(k, False) for k in before.get(chain[0], [])]
            options = [(rate[k], -k, end) for k, end in options if k not in taken and k not in chain
                       and blocks[k]["street"] == blocks[seed]["street"] and rate[k] >= KEEP_GOING * rate[seed]]
            if not options:
                break
            _, k, end = max(options)
            chain = chain + [-k] if end else [-k] + chain
            length += blocks[-k]["feet"]
        taken.update(chain)
        add = lambda key, h: sum(blocks[i]["travel"][key][0][h] for i in chain)
        hourly = [(add("m", h) / add("s", h) * MPH, h + 5) for h in range(21) if add("s", h) and sum(blocks[i]["travel"]["n"][0][h] for i in chain) >= days * len(chain)]
        if len(hourly) < 3:
            continue
        slowest = min(hourly)
        feet = sum(blocks[i]["feet"] for i in chain)
        quick = feet / sum(blocks[i]["feet"] / (free[i] * MPH) for i in chain if free[i])
        path = blocks[chain[0]]["path"][:2] + blocks[chain[-1]]["path"][-2:]
        spots.append({"street": blocks[seed]["street"], "from": blocks[chain[0]]["ends"][0], "to": blocks[chain[-1]]["ends"][1],
                      "heading": compass(path), "feet": feet, "blocks": chain,
                      "routes": sorted({r for i in chain for r in blocks[i]["routes"]}, key=int),
                      "bus_hours_lost": round(sum(lost[i] for i in chain) / 3600, 1), "quick_mph": round(quick, 1),
                      "slowest_mph": round(slowest[0], 1), "slowest_hour": slowest[1]})
    spots.sort(key=lambda s: (-s["bus_hours_lost"], s["blocks"][0]))
    return spots[:SPOTS], round(sum(lost) / 3600, 1)


def derive(network, routes, stops):
    week = range(5)
    rows, city = [], together(routes["routes"])
    for r in routes["routes"]:
        rows.append({"route": r["id"], "name": r["name"], **measures(r, week),
                     "trips_scheduled": r["trips"][0][0], "trips_observed": r["trips"][0][1]})
    spots, lost = slow_stretches(network["blocks"], network["days"][0])
    by_hour = [measures(city, week, (h, h)) for h in range(5, 26)]
    steady = [h + 5 for h, v in enumerate(by_hour) if v["bus_hours"] >= sorted(x["bus_hours"] for x in by_hour)[10] / 2]
    check = routes["checkpoints"]
    summary = {
        "first": network["first"], "last": network["last"], "skipped": network["skipped"], "days": network["days"],
        "routes": len(rows), "stops": len(stops["stops"]), "blocks": len(network["blocks"]),
        "all_days": measures(city, range(7)),
        "weekday": measures(city, week), "saturday": measures(city, [5]), "sunday": measures(city, [6]),
        "periods": {name: measures(city, week, (a, b)) for name, a, b in PERIODS},
        "slowest_hour": min(steady, key=lambda h: by_hour[h - 5]["mph"]), "quickest_hour": max(steady, key=lambda h: by_hour[h - 5]["mph"]),
        "least_on_time_hour": min(steady, key=lambda h: by_hour[h - 5]["on_time"]),
        "checkpoint_on_time": share(check["n"] - check["early"] - check["late"], check["n"]),
        "trips_scheduled": sum(a for r in routes["routes"] for a, _ in r["trips"]), "trips_observed": sum(b for r in routes["routes"] for _, b in r["trips"]),
        "bus_hours_lost_per_weekday": lost, "slow_stretches": spots}
    return summary


def table(rows):
    out = io.StringIO()
    writer = csv.DictWriter(out, rows[0].keys(), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return out.getvalue()


def degrees(east, north):
    """Undo local() by stepping toward the point. Good to about an inch."""
    lon, lat = -71.11, 42.375
    for _ in range(4):
        e, n = local(lon, lat)
        lon, lat = lon + (east - e) / 269500, lat + (north - n) / 364500
    return round(lon, 6), round(lat, 6)


def downloads(network, routes, stops):
    spans = [("all day", None)] + [(name, (a, b)) for name, a, b in PERIODS]
    days = [("weekday", range(5)), ("saturday", [5]), ("sunday", [6])]
    route_rows = [{"route": r["id"], "name": r["name"], "days": kind, "hours": name, **measures(r, d, span)}
                  for r in routes["routes"] for kind, d in days if total(r["travel"]["s"], d) for name, span in spans]
    stop_rows = []
    for stop in stops["stops"]:
        for row in stop["rows"]:
            for k, kind in enumerate(KINDS):
                got = measures(row, [k])
                if got["stop_passes"] >= SOME:
                    stop_rows.append({"stop_id": stop["id"], "stop": stop["name"], "route": row["route"], "direction": row["dir"], "days": kind,
                                      "measured_at": row.get("via", stop["name"]), **{c: got[c] for c in ("on_time", "early", "late", "stop_passes", "bunched", "gapped", "headways")}})
    features = []
    for i, b in enumerate(network["blocks"]):
        m, s, n = (b["travel"][k] for k in "msn")
        speed = lambda k, span: (lambda a, t, c: round(a / t * MPH, 1) if t and c >= network["days"][k] else None)(*(total([g[k]], None, span) for g in (m, s, n)))
        points = zip(b["path"][::2], b["path"][1::2])
        features.append(json.dumps({"type": "Feature", "properties": {
            "block": i, "street": b["street"], "from": b["ends"][0], "to": b["ends"][1], "routes": " ".join(b["routes"]), "feet": b["feet"],
            **{f"mph_{kind}": speed(k, None) for k, kind in enumerate(KINDS)},
            **{f"mph_weekday_{name.replace(' ', '_')}": speed(0, (a, z)) for name, a, z in PERIODS}},
            "geometry": {"type": "LineString", "coordinates": [degrees(x / 10, y / 10) for x, y in points]}}, separators=(",", ":"), ensure_ascii=False))
    shapes = '{"type":"FeatureCollection","features":[\n' + ",\n".join(features) + "\n]}\n"
    return {"routes.csv": table(route_rows), "stops.csv": table(stop_rows), "streets.geojson": shapes}


def base_map():
    """The outline, water and streets under the bus lines, in whole feet, from the street tree map."""
    with gzip.open(HERE.parent / "trees/map.json.gz") as stream:
        city = json.load(stream)
    whole = lambda path: [round(v / 10) for v in path]
    streets = {}
    for name, paths in city["streets"]:
        streets.setdefault(name or "", []).extend(whole(p) for p in paths)
    rows = [json.dumps([name, paths], separators=(",", ":"), ensure_ascii=False) for name, paths in sorted(streets.items())]
    head = json.dumps({"outline": [whole(p) for p in city["outline"]], "water": [[whole(p) for p in shape] for shape in city["water"]]}, separators=(",", ":"))
    return head[:-1] + ',"streets":[\n' + ",\n".join(rows) + "\n]}\n"


def outputs():
    data = read()
    return {"summary.json": json.dumps(derive(*data), indent=1, ensure_ascii=False) + "\n", "base.json": base_map(), **downloads(*data)}


def write():
    for name, text in outputs().items():
        (HERE / name).write_text(text, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with the files here instead of writing them")
    if parser.parse_args().check:
        stale = [name for name, text in outputs().items() if (HERE / name).read_text(encoding="utf-8") != text]
        if stale:
            raise SystemExit("Out of date: " + ", ".join(stale) + ". Run python3 -m buses.report")
        print("Bus summary and downloads match the data.")
    else:
        write()


if __name__ == "__main__":
    main()
