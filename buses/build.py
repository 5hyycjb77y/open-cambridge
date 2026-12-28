"""Add up the measured days and write the small files the page reads.

Everything here covers Cambridge only: street blocks inside the City line, and stops the
MBTA lists in Cambridge. report.py turns these files into the summary and the downloads.
"""
import argparse
import json
from pathlib import Path

import duckdb
import numpy as np

from buses import network, report
from buses.fetch import SOURCES
from buses.measure import schedule_folder
from buses.trace import Line
from layers.shapes import local

HERE = Path(__file__).resolve().parent
KINDS = ("weekday", "saturday", "sunday")
FIRST_HOUR, LAST_HOUR = 5, 25          # 5 a.m. to 1 a.m.; the few trips outside join the nearest hour
HOURS = LAST_HOUR - FIRST_HOUR + 1
EARLY_S, LATE_S = -60, 300             # on time: up to 1 minute early, less than 5 late
FREQUENT_S = 900                       # headways count where buses are due every 15 minutes or better
BUNCHED, GAPPED, WAIT_S = 0.25, 1.5, 180
ON_ROUTE = 0.5                         # a trip counts as observed when half its route was


def load(db, work, sources):
    """Every measured day, side by side."""
    rows = [(d, schedule_folder(work, digest).name) for d, digest in sources["days"].items()]
    missing = [d for d, _ in rows if not (work / "measured" / f"{d}-done").exists()]
    if missing:
        raise SystemExit("Not measured yet: " + ", ".join(missing))
    db.execute("CREATE TABLE day (d DATE, folder VARCHAR, dow INT, kind INT)")
    db.executemany("INSERT INTO day SELECT ?::DATE, ?, isodow(?::DATE) - 1, greatest(isodow(?::DATE) - 5, 0)",
                   [(d, f, d, d) for d, f in rows])
    for name in ("trips", "moves", "passes", "due", "scheduled"):
        files = ",".join(f"'{work}/measured/{d}-{name}.parquet'" for d, _ in rows)
        db.execute(f"CREATE VIEW {name} AS SELECT * EXCLUDE (filename), regexp_extract(filename, '(\\d{{4}}-\\d\\d-\\d\\d)-{name}', 1)::DATE AS d "
                   f"FROM read_parquet([{files}], filename = true)")
    db.execute(f"CREATE MACRO clock(t) AS greatest({FIRST_HOUR}, least({LAST_HOUR}, floor(t / 3600)::INT)) - {FIRST_HOUR}")
    folders = sorted({f for _, f in rows}, key=[f for _, f in rows].index)
    for name in ("stops", "routes", "trips", "shapes"):
        files = ",".join(f"'{work}/schedule/{f}/{name}.parquet'" for f in folders)
        db.execute(f"CREATE VIEW gtfs_{name} AS SELECT * FROM read_parquet([{files}], union_by_name = true, filename = 'source')")


def streets(db):
    """Merge the shapes that ran into street blocks."""
    weights = dict(db.execute("SELECT shape_id, count(*) FROM scheduled GROUP BY 1 ORDER BY 1").fetchall())
    shapes = {}
    for shape, n in weights.items():
        lat, lon = db.execute("""SELECT DISTINCT ON (shape_pt_sequence::INT) shape_pt_lat::DOUBLE, shape_pt_lon::DOUBLE
            FROM gtfs_shapes WHERE shape_id = ? ORDER BY shape_pt_sequence::INT""", [shape]).fetchnumpy().values()
        shapes[shape] = n, Line(np.asarray(lat), np.asarray(lon))
    changed = db.execute("""SELECT count(*) FROM (SELECT shape_id, shape_pt_sequence FROM gtfs_shapes SEMI JOIN scheduled USING (shape_id)
        GROUP BY ALL HAVING count(DISTINCT (shape_pt_lat, shape_pt_lon)) > 1)""").fetchone()[0]
    if changed:
        raise SystemExit("A route shape changed under the same ID. Give each version its own ID before continuing.")
    blocks, spans, following, _ = network.build(shapes)
    db.execute("CREATE TABLE span (shape_id VARCHAR, a DOUBLE, b DOUBLE, block INT)")
    db.executemany("INSERT INTO span VALUES (?, ?, ?, ?)", [(k, *r) for k, v in spans.items() for r in v])
    return blocks, following


def speeds(db):
    """Metres and seconds in each block, by route, day of the week and hour.

    Buses can pull out of a busway and wait up the street. Time before a trip is due to
    start is that wait, not traffic, so it does not count."""
    db.execute("""
        CREATE TABLE flow AS
        SELECT trips.route_id, block, dow, kind, clock((t0 + t1) / 2) AS h, d, trip,
               round((CASE WHEN s1 > s0 THEN least(s1, b) - greatest(s0, a) ELSE 0 END) * 1000)::BIGINT AS mm,
               round((t1 - t0) * (CASE WHEN s1 > s0 THEN (least(s1, b) - greatest(s0, a)) / (s1 - s0) ELSE 1 END) * 1000)::BIGINT AS ms
        FROM moves JOIN trips USING (d, trip) JOIN day USING (d) JOIN scheduled due USING (d, trip_id)
        JOIN span ON span.shape_id = trips.shape_id
             AND CASE WHEN s1 > s0 THEN a < s1 AND b > s0 ELSE a <= s0 AND s0 < b END
        WHERE t0 >= due.start""")


def stop_times(db):
    """On-time passes at every stop, and headways where service is frequent.

    A bus waiting inside a terminal can look as if it has left, so the first stop is never
    judged itself. Its report uses the same trips at the next stop, and says so."""
    db.execute(f"""
        CREATE TABLE started AS SELECT d, trip_id, stops[1] AS stop_id, stops[2] AS via FROM scheduled;
        CREATE TABLE seen AS
        SELECT d, dow, kind, route_id, dir, trip_id, vehicle_id, stop_id, place, passed, due, departure, checkpoint, here,
               round(passed - due) AS late, clock(due) AS h
        FROM passes JOIN trips USING (d, trip) JOIN day USING (d) WHERE active AND place > 0;
        CREATE TABLE planned AS
        SELECT *, max(depart) OVER (PARTITION BY d, route_id, dir, stop_id ORDER BY depart
                                    RANGE BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS before
        FROM due WHERE place > 0;
        CREATE TABLE headway AS
        SELECT s.* EXCLUDE (h), clock(passed) AS h, passed - ahead AS gap, depart - before AS plan
        FROM (SELECT *, lag(passed) OVER w AS ahead, lag(vehicle_id) OVER w AS leader FROM seen WHERE departure
              WINDOW w AS (PARTITION BY d, route_id, dir, stop_id ORDER BY passed, trip_id)) s
        JOIN planned p ON p.d = s.d AND p.route_id = s.route_id AND p.dir = s.dir AND p.stop_id = s.stop_id
             AND p.trip_id = s.trip_id AND p.depart = s.due
        WHERE leader <> vehicle_id AND depart - before <= {FREQUENT_S} AND passed - ahead <= greatest(3600, 4 * (depart - before));
        CREATE TABLE plan AS
        SELECT DISTINCT d, dow, kind, route_id, dir, stop_id, here, depart, clock(depart) AS h, depart - before AS plan
        FROM planned JOIN day USING (d) WHERE depart - before <= {FREQUENT_S};
        -- Every report, under the stop riders know it by.
        CREATE TABLE at_stop AS
        SELECT *, NULL AS via FROM seen WHERE here
        UNION ALL BY NAME
        SELECT s.* EXCLUDE (stop_id), t.stop_id, t.via FROM seen s JOIN started t ON t.d = s.d AND t.trip_id = s.trip_id AND t.via = s.stop_id AND s.place = 1;
        CREATE TABLE headway_at_stop AS
        SELECT *, NULL AS via FROM headway WHERE here
        UNION ALL BY NAME
        SELECT s.* EXCLUDE (stop_id), t.stop_id, t.via FROM headway s JOIN started t ON t.d = s.d AND t.trip_id = s.trip_id AND t.via = s.stop_id AND s.place = 1;
    """)


ON_TIME = f"""count(*) AS n, count(*) FILTER (late < {EARLY_S} AND departure) AS early, count(*) FILTER (late >= {LATE_S}) AS late"""
HEADWAYS = f"""count(*) AS n, count(*) FILTER (gap < {BUNCHED} * plan) AS bunched, count(*) FILTER (gap > {GAPPED} * plan) AS gapped,
    count(*) FILTER (gap <= plan + {WAIT_S}) AS good, sum(round(gap)::BIGINT) AS s1, sum(round(gap)::BIGINT ** 2)::DOUBLE AS s2"""
PLAN = "sum(plan) AS p1, sum(plan ** 2)::DOUBLE AS p2"


def grid(db, table, columns, keys, first, where="true", scale=None):
    """{key: {column: [day][hour]}} from one grouped query, with zeros where nothing ran."""
    names = [c.split(" AS ")[-1].strip() for c in columns.replace("\n", " ").split(",") if " AS " in c]
    size = 7 if first == "dow" else 3
    out = {}
    for row in db.execute(f"SELECT {keys}, {first}, h, {columns} FROM {table} WHERE {where} GROUP BY ALL").fetchall():
        k = len(keys.split(","))
        entry = out.setdefault(row[:k], {n: [[0] * HOURS for _ in range(size)] for n in names})
        for n, v in zip(names, row[k + 2:]):
            entry[n][row[k]][row[k + 1]] = round(v / (scale or {}).get(n, 1))
    return out


def routes_file(db, blocks_of):
    travel = grid(db, "flow", "sum(mm) AS m, sum(ms) AS s", "route_id", "dow", scale={"m": 1000, "s": 1000})
    timed = grid(db, "seen", ON_TIME, "route_id", "dow", "here")
    heads = grid(db, "headway", HEADWAYS, "route_id", "dow", "here", scale={"s1": 60, "s2": 3600})
    plans = grid(db, "plan", PLAN, "route_id", "dow", "here", scale={"p1": 60, "p2": 3600})
    trips = db.execute(f"""
        SELECT route_id, kind, count(*) AS scheduled, count(o.trip_id) AS observed FROM scheduled JOIN day USING (d)
        LEFT JOIN (SELECT DISTINCT d, trip_id FROM trips WHERE covered >= {ON_ROUTE}) o USING (d, trip_id) GROUP BY ALL""").fetchall()
    names = dict(db.execute("SELECT route_id, arg_max(route_long_name, source) FROM gtfs_routes GROUP BY 1").fetchall())
    kinds = dict(db.execute("SELECT route_id, arg_max(route_desc, source) FROM gtfs_routes GROUP BY 1").fetchall())
    toward = {}
    for route, direction, sign, _ in db.execute("""SELECT s.route_id, s.dir, trip_headsign, count(*) AS n FROM scheduled s
            JOIN day USING (d) JOIN gtfs_trips g ON g.trip_id = s.trip_id AND g.source LIKE '%' || folder || '%' GROUP BY ALL ORDER BY n DESC, 3""").fetchall():
        toward.setdefault(route, ["", ""])
        toward[route][direction] = toward[route][direction] or sign
    out = []
    for route in sorted(names, key=lambda r: (int(r) if r.isdigit() else 999, r)):
        if (route,) not in travel:
            continue
        counts = {k: (n, seen) for r, k, n, seen in trips if r == route}
        out.append({"id": route, "name": names[route], "kind": kinds[route], "toward": toward[route], "blocks": blocks_of[route],
                    "trips": [list(counts.get(k, (0, 0))) for k in range(3)], "travel": travel[route,],
                    "on_time": timed.get((route,)), "headways": heads.get((route,)), "plan": plans.get((route,))})
    return out


def stops_file(db):
    keys = "stop_id, route_id, dir"
    timed = grid(db, "at_stop", ON_TIME, keys, "kind")
    heads = grid(db, "headway_at_stop", HEADWAYS.split(", sum(")[0], keys, "kind")
    waits = {r[:3]: r[3:] for r in db.execute(f"SELECT {keys}, sum(gap ** 2) / 2 / sum(gap) FROM headway_at_stop WHERE kind = 0 GROUP BY ALL").fetchall()}
    planned = {r[:3]: r[3:] for r in db.execute(f"SELECT {keys}, sum(plan ** 2) / 2 / sum(plan) FROM headway_at_stop WHERE kind = 0 GROUP BY ALL").fetchall()}
    via = dict(((s, r, d), v) for s, r, d, v in db.execute(
        "SELECT stop_id, route_id, dir, arg_max(via, n) FROM (SELECT stop_id, route_id, dir, via, count(*) AS n FROM at_stop GROUP BY ALL) GROUP BY ALL").fetchall())
    places = {r[0]: r[1:] for r in db.execute("""SELECT stop_id, arg_max(stop_name, source), arg_max(stop_lon::DOUBLE, source),
        arg_max(stop_lat::DOUBLE, source), arg_max(municipality, source) FROM gtfs_stops GROUP BY 1""").fetchall()}
    out = {}
    for key in sorted(timed):
        stop, route, direction = key
        name, lon, lat, town = places[stop]
        if town != "Cambridge" or sum(map(sum, timed[key]["n"])) < 20:
            continue
        east, north = local(lon, lat)
        entry = out.setdefault(stop, {"id": stop, "name": name.replace(" @ ", " at ").replace(" opp ", " opposite "),
                                      "at": [round(east), round(north)], "rows": []})
        row = {"route": route, "dir": direction, "on_time": timed[key], "headways": heads.get(key)}
        if via[key]:
            row["via"] = places[via[key]][0].replace(" @ ", " at ").replace(" opp ", " opposite ")
        if key in waits:
            row["wait"] = [round(waits[key][0] / 60, 2), round(planned[key][0] / 60, 2)]
        entry["rows"].append(row)
    for entry in out.values():
        entry["rows"].sort(key=lambda r: (int(r["route"]), r["dir"]))
    return list(out.values())


def network_file(db, blocks, following):
    travel = grid(db, "flow", "sum(mm) AS m, sum(ms) AS s, count(DISTINCT (d, trip)) AS n", "block", "kind", scale={"m": 1000, "s": 1000})
    routes = {}
    for block, route in db.execute("""SELECT block, route_id FROM flow GROUP BY block, route_id
            HAVING count(DISTINCT (d, trip)) >= 20 ORDER BY block, route_id::INT""").fetchall():
        routes.setdefault(block, []).append(route)
    out = []
    for i, b in enumerate(blocks):
        out.append({"street": b["street"], "ends": b["ends"], "feet": round(b["feet"]), "path": [round(v * 10) for p in b["path"] for v in p],
                    "next": [k for k, _ in sorted(following.get(i, {}).items(), key=lambda kv: (-kv[1], kv[0]))],
                    "routes": routes.get(i, []), "travel": travel.get((i,))})
    return out


def write(name, value):
    text = json.dumps(value, separators=(",", ":"), ensure_ascii=False)
    # One street, stop or route per line keeps future changes readable.
    for key in ("blocks", "stops", "routes"):
        if isinstance(value.get(key), list) and value[key] and isinstance(value[key][0], dict):
            head = {k: v for k, v in value.items() if k != key}
            rows = ",\n".join(json.dumps(v, separators=(",", ":"), ensure_ascii=False) for v in value[key])
            text = json.dumps(head, separators=(",", ":"), ensure_ascii=False)[:-1] + f',"{key}":[\n{rows}\n]}}'
    (HERE / name).write_text(text + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, required=True, help="The folder fetch.py and measure.py filled")
    work = parser.parse_args().work.resolve()
    sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    db = duckdb.connect()
    load(db, work, sources)
    blocks, following = streets(db)
    speeds(db)
    stop_times(db)
    blocks = network_file(db, blocks, following)
    # A handful of detour trips are not a bus street.
    keep = {i: n for n, i in enumerate(i for i, b in enumerate(blocks) if b["routes"])}
    blocks = [dict(blocks[i], next=[keep[k] for k in blocks[i]["next"] if k in keep]) for i in keep]
    blocks_of = {}
    for i, b in enumerate(blocks):
        for r in b["routes"]:
            blocks_of.setdefault(r, []).append(i)
    routes = routes_file(db, blocks_of)
    days = [n for _, n in db.execute("SELECT kind, count(*) FROM day GROUP BY 1 ORDER BY 1").fetchall()]
    week = [n for _, n in db.execute("SELECT dow, count(*) FROM day GROUP BY 1 ORDER BY 1").fetchall()]
    head = {"first": sources["first"], "last": sources["last"], "skipped": sources["skipped"], "days": days, "week": week, "hours": [FIRST_HOUR, LAST_HOUR]}
    write("network.json", {**head, "blocks": blocks})
    # The same rule at only the stops the MBTA writes its timetable around, as a check.
    checkpoints = db.execute(f"SELECT {ON_TIME} FROM seen WHERE here AND checkpoint").fetchone()
    write("routes.json", {**head, "checkpoints": dict(zip(("n", "early", "late"), checkpoints)), "routes": routes})
    write("stops.json", {**head, "stops": stops_file(db)})
    report.write()


if __name__ == "__main__":
    main()
