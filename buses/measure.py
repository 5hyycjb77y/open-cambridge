"""Measure one service day: match every bus to its route, then record speeds and stop times.

DuckDB prepares the runs and the timetable. trace.py follows each run. The results go back
to Parquet for build.py to add up. No position is kept past this step.
"""
import argparse
from datetime import date
from functools import lru_cache
from multiprocessing import Pool
import json
from pathlib import Path

import duckdb
import numpy as np

from buses.fetch import SOURCES, SERVICE_HOURS, origin
from buses.trace import Line, STOP_ZONE_M, crossing, match, service, to_xy

RUN_BREAK_S = 3 * 3600           # a silence this long starts a new run
FROM_WINDOW_S = 4 * 3600         # a run this far from its timetable is not that trip
SECONDS = "split_part({0}, ':', 1)::INT * 3600 + split_part({0}, ':', 2)::INT * 60 + split_part({0}, ':', 3)::INT"
WEEKDAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")


def schedule_folder(work, digest):
    return work / "schedule" / digest.removeprefix("v1:")[:16]


def timetable(db, folder, day):
    """Load the trips that run on one day into DuckDB as `trip` and `call`."""
    compact = day.strftime("%Y%m%d")
    db.execute(f"""
        CREATE TABLE active AS
        (SELECT service_id FROM '{folder}/calendar.parquet'
         WHERE {WEEKDAYS[day.weekday()]} = '1' AND '{compact}' BETWEEN start_date AND end_date
         UNION SELECT service_id FROM '{folder}/calendar_dates.parquet' WHERE date = '{compact}' AND exception_type = '1')
        EXCEPT SELECT service_id FROM '{folder}/calendar_dates.parquet' WHERE date = '{compact}' AND exception_type = '2';
        CREATE TABLE call AS
        SELECT s.trip_id, s.stop_id, s.stop_sequence::INT AS seq, {SECONDS.format('arrival_time')} AS arrive,
               {SECONDS.format('departure_time')} AS depart, coalesce(checkpoint_id, '') <> '' AS checkpoint,
               coalesce(pickup_type, '0') <> '1' AS pickup, coalesce(drop_off_type, '0') <> '1' AS dropoff,
               stop_lat::DOUBLE AS lat, stop_lon::DOUBLE AS lon, municipality = 'Cambridge' AS here
        FROM '{folder}/stop_times.parquet' s JOIN '{folder}/stops.parquet' USING (stop_id);
        CREATE TABLE trip AS
        SELECT t.trip_id, t.route_id, t.direction_id::INT AS dir, t.shape_id, service_id IN (FROM active) AS active,
               c.* EXCLUDE (trip_id), hash(t.shape_id, c.stops, c.pickup, c.dropoff)::VARCHAR AS pattern
        FROM '{folder}/trips.parquet' t JOIN (
            SELECT trip_id, list(stop_id ORDER BY seq) AS stops, list(arrive ORDER BY seq) AS arrive,
                   list(depart ORDER BY seq) AS depart, list(checkpoint ORDER BY seq) AS checkpoint,
                   list(pickup ORDER BY seq) AS pickup, list(dropoff ORDER BY seq) AS dropoff,
                   list(lat ORDER BY seq) AS stop_lat, list(lon ORDER BY seq) AS stop_lon, list(here ORDER BY seq) AS here
            FROM call GROUP BY trip_id) c USING (trip_id);
        -- The passenger part of a trip runs from its first pickup to its last drop-off.
        CREATE TABLE served AS
        SELECT *, list_position(pickup, true) - 1 AS first,
               len(dropoff) - list_position(list_reverse(dropoff), true) AS last
        FROM trip;
        -- Scheduled departures at every stop on the day, for headways.
        CREATE TABLE due AS
        SELECT route_id, dir, trip_id, unnest(stops) AS stop_id, unnest(depart) AS depart, unnest(pickup) AS pickup,
               unnest(here) AS here, generate_subscripts(stops, 1) - 1 AS i, first, last
        FROM served WHERE active AND first < last;
        DELETE FROM due WHERE i < first OR i >= last OR NOT pickup;
    """)


class Pattern:
    """A route line with its stops placed on it."""

    def __init__(self, line, lat, lon, first, last):
        self.line, self.first, self.last = line, first, last
        self.stop_s = line.place_stops(to_xy(lat, lon, line.frame))
        s = self.stop_s
        self.radius = np.array([self.zone(i) for i in range(len(s))])
        quarter = (s[last] - s[first]) / 4
        self.start = s[first] + min(self.radius[first], quarter)
        self.end = s[last] - min(self.radius[last], quarter)

    def zone(self, i):
        before = self.stop_s[i] - self.stop_s[i - 1] if i > self.first else 1e9
        after = self.stop_s[i + 1] - self.stop_s[i] if i < self.last else 1e9
        return max(min(STOP_ZONE_M, before / 2, after / 2), 1.0)


def lines(db, folder):
    @lru_cache(None)
    def get(shape):
        rows = db.execute(f"SELECT shape_pt_lat::DOUBLE, shape_pt_lon::DOUBLE FROM '{folder}/shapes.parquet' "
                          "WHERE shape_id = ? ORDER BY shape_pt_sequence::INT", [shape]).fetchnumpy()
        lat, lon = rows.values()
        return Line(np.asarray(lat), np.asarray(lon))
    return get


def runs(db, work, day):
    """Reports for one service day, split into runs of one bus on one trip."""
    start = origin(day)
    names = ",".join(f"'{p}'" for p in sorted((work / "positions").glob("*.parquet"))
                     if abs((date.fromisoformat(p.stem) - day).days) <= 1)
    return db.execute(f"""
        WITH fix AS (
            SELECT trip_id, vehicle_id, start_date, t, any_value(lat) AS lat, any_value(lon) AS lon
            FROM read_parquet([{names}]) WHERE t BETWEEN {start} AND {start + SERVICE_HOURS * 3600}
            GROUP BY ALL),
        broken AS (
            SELECT *, sum(CASE WHEN t - before > {RUN_BREAK_S} THEN 1 ELSE 0 END)
                      OVER (PARTITION BY trip_id, vehicle_id, start_date ORDER BY t) AS run
            FROM (SELECT *, lag(t) OVER (PARTITION BY trip_id, vehicle_id, start_date ORDER BY t) AS before FROM fix)),
        run AS (
            SELECT trip_id, vehicle_id, start_date, run, list(t ORDER BY t) AS t, list(lat ORDER BY t) AS lat, list(lon ORDER BY t) AS lon
            FROM broken GROUP BY ALL)
        SELECT r.vehicle_id, r.t, r.lat, r.lon, s.*
        FROM run r JOIN served s USING (trip_id)
        WHERE first < last
          AND r.start_date = '{day:%Y%m%d}'  -- the MBTA always reports the service date
          AND greatest(depart[1] - (r.t[len(r.t) // 2 + 1] - {start}), (r.t[len(r.t) // 2 + 1] - {start}) - arrive[-1]) <= {FROM_WINDOW_S}
        ORDER BY s.trip_id, r.vehicle_id, r.run""")


def measure(job):
    work, day, digest = job
    out = work / "measured"
    if (out / f"{day}-done").exists():
        return day, None
    out.mkdir(exist_ok=True)
    db, folder, start = duckdb.connect(), schedule_folder(work, digest), origin(day)
    timetable(db, folder, day)
    line_for, patterns = lines(db.cursor(), folder), {}
    moves, passes, trips = [], [], []
    cursor = runs(db.cursor(), work, day)
    names = [c[0] for c in cursor.description]
    for values in cursor.fetchall():
        r = dict(zip(names, values))
        key = r["shape_id"], r["pattern"]
        if key not in patterns:
            patterns[key] = Pattern(line_for(r["shape_id"]), r["stop_lat"], r["stop_lon"], r["first"], r["last"])
        p = patterns[key]
        if p.start >= p.end:
            continue
        t, xy = np.array(r["t"], dtype=float) - start, to_xy(r["lat"], r["lon"], p.line.frame)
        depart = r["depart"]
        points = match(p.line, t, xy, (p.stop_s[p.first], p.stop_s[p.last]), (p.start, p.end),
                       lambda now: float(np.interp(now, depart, p.stop_s)))
        if points is None or len(points) < 2:
            continue
        kept, section, covered = service(points, xy, p.start, p.end)
        trip = len(trips)
        trips.append((trip, r["trip_id"], r["route_id"], r["dir"], r["shape_id"], r["vehicle_id"], bool(r["active"]), covered))
        moves.extend((trip, *row) for row in kept.tolist())
        for i in range(p.first, p.last + 1):
            departure = i != p.last and r["pickup"][i]
            if not departure and not r["dropoff"][i]:
                continue
            # Leaving a stop counts at its far edge. The last stop counts on arrival.
            if departure:
                target = p.start if i == p.first else p.stop_s[i] + p.radius[i]
            else:
                target = p.end if i == p.last else p.stop_s[i] - p.radius[i]
            at = crossing(points, section, target, departure and i == p.first)
            if at is not None:
                passes.append((trip, r["stops"][i], i - p.first, float(at), r["depart"][i] if departure else r["arrive"][i],
                               departure, r["checkpoint"][i], r["here"][i]))
    save(db, out / f"{day}-trips", "trip INT, trip_id VARCHAR, route_id VARCHAR, dir INT, shape_id VARCHAR, vehicle_id VARCHAR, active BOOL, covered DOUBLE", trips)
    save(db, out / f"{day}-moves", "trip INT, t0 DOUBLE, t1 DOUBLE, s0 DOUBLE, s1 DOUBLE", moves)
    save(db, out / f"{day}-passes", "trip INT, stop_id VARCHAR, place INT, passed DOUBLE, due INT, departure BOOL, checkpoint BOOL, here BOOL", passes)
    db.execute(f"COPY (SELECT route_id, dir, trip_id, stop_id, i - first AS place, depart, here FROM due) TO '{out}/{day}-due.parquet' (FORMAT parquet)")
    db.execute(f"COPY (SELECT trip_id, route_id, dir, shape_id, stops[first+1:last+1] AS stops, depart[first+1] AS start "
               f"FROM served WHERE active AND first < last) TO '{out}/{day}-scheduled.parquet' (FORMAT parquet)")
    (out / f"{day}-done").touch()
    return day, (len(trips), len(moves), len(passes))


def save(db, path, columns, rows):
    """Write Python rows to Parquet through DuckDB, one column at a time."""
    names = [c.split() for c in columns.split(", ")]
    kinds = {"INT": np.int32, "DOUBLE": np.float64, "BOOL": bool, "VARCHAR": object}
    data = {n: np.array(v, dtype=kinds[k]) for (n, k), v in zip(names, zip(*rows) if rows else [()] * len(names))}
    db.register("incoming", data)
    db.execute(f"COPY (SELECT {', '.join(f'{n}::{k} AS {n}' for n, k in names)} FROM incoming) TO '{path}.parquet' (FORMAT parquet, COMPRESSION zstd)")
    db.unregister("incoming")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, required=True, help="The folder fetch.py filled")
    parser.add_argument("--day", type=date.fromisoformat, help="Measure one day only")
    parser.add_argument("--jobs", type=int, default=4)
    args = parser.parse_args()
    days = json.loads(SOURCES.read_text(encoding="utf-8"))["days"]
    jobs = [(args.work, date.fromisoformat(d), v) for d, v in days.items() if not args.day or d == str(args.day)]
    with Pool(min(args.jobs, len(jobs))) as pool:
        for day, counts in pool.imap(measure, jobs):
            print(day, "already here" if counts is None else "%s trips, %s intervals, %s stop passes" % tuple(f"{n:,}" for n in counts), flush=True)


if __name__ == "__main__":
    main()
