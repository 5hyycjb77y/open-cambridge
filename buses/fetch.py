"""Read MBTA bus positions and timetables from a public GTFS-Realtime archive with DuckDB.

Nothing is downloaded whole. DuckDB reads the Parquet files over HTTPS and keeps only the
columns and routes needed, so five weeks of service comes to a few minutes of reading.
The filtered rows go to a scratch folder outside the repository. sources.json pins the
exact files, and each one lives at an address derived from its contents.

    python3 buses/fetch.py --work /path/to/scratch
    python3 buses/fetch.py --pin 2026-11-15 2026-12-19 --skip 2026-11-26 2026-11-27
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
import json
from pathlib import Path
import urllib.request
from zoneinfo import ZoneInfo

import duckdb

HERE = Path(__file__).resolve().parent
SOURCES = HERE / "sources.json"
# gtfsrt.io does not collect the MBTA. This archive uses the same file layout and does.
ARCHIVE = "https://data.transitalmanac.app/compat/v1/"
FEED = "https://cdn.mbta.com/realtime/VehiclePositions.pb"
SCHEDULE = "https://cdn.mbta.com/MBTA_GTFS.zip"
ZONE = ZoneInfo("America/New_York")
SERVICE_HOURS = 30   # a service day runs past midnight
TABLES = ("routes", "stops", "trips", "stop_times", "shapes", "calendar", "calendar_dates")


def get_json(path):
    request = urllib.request.Request(ARCHIVE + path, headers={"User-Agent": "open-cambridge"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def origin(day):
    """GTFS counts a day's times from noon minus twelve hours, local time."""
    return int(datetime(day.year, day.month, day.day, 12, tzinfo=ZONE).timestamp()) - 12 * 3600


def utc_dates(days):
    """The UTC files that overlap these service days, with the seconds wanted from each."""
    wanted = {}
    for day in days:
        start, end = origin(day), origin(day) + SERVICE_HOURS * 3600
        for offset in range(3):
            utc = day + timedelta(days=offset)
            first = int(datetime(utc.year, utc.month, utc.day, tzinfo=ZoneInfo("UTC")).timestamp())
            lo, hi = max(start, first), min(end, first + 86400)
            if lo < hi:
                old = wanted.get(utc, (lo, hi))
                wanted[utc] = (min(lo, old[0]), max(hi, old[1]))
    return dict(sorted(wanted.items()))


def choose_version(versions, day):
    """The latest timetable already published on this day, among those that cover it."""
    compact, iso = day.strftime("%Y%m%d"), day.isoformat()
    covering = [v for v in versions
                if (v["feed_start_date"] or compact) <= compact <= (v["feed_end_date"] or compact)]
    published = [v for v in covering if v["date_retrieved"][:10] <= iso]
    if published:
        return max(published, key=lambda v: v["date_retrieved"])
    return min(covering, key=lambda v: v["date_retrieved"])


def pin(first, last, skip):
    days = [first + timedelta(days=i) for i in range((last - first).days + 1)]
    days = [d for d in days if d not in skip]
    feed = next(f for f in get_json("inventory.json") if f["url"] == FEED)

    def positions(utc):
        manifest = get_json(f"commits/agency=mbta/date={utc}/manifest.json")
        found = [f for f in manifest["files"] if f["table"] == "vehicle_positions"]
        if len(found) != 1:
            raise SystemExit(f"Expected one position file on {utc}, found {len(found)}")
        f = found[0]
        return {"date": str(utc), "path": f["path"].removeprefix("compat/v1/"), "rows": f["rows"],
                "bytes": f["bytes"], "sha256": f["sha256"]}

    with ThreadPoolExecutor(8) as pool:
        files = list(pool.map(positions, utc_dates(days)))
    catalog = next(s for s in get_json("schedules.json") if s["schedule_url"] == SCHEDULE)
    chosen = {str(d): choose_version(catalog["versions"], d) for d in days}
    versions = {v["_feed_digest"]: v for v in chosen.values()}
    record = {
        "archive": ARCHIVE, "feed": FEED, "schedule": SCHEDULE, "publisher": feed["provider"], "terms": feed["terms"],
        "first": str(first), "last": str(last), "skipped": sorted(map(str, skip)),
        "days": {d: v["_feed_digest"] for d, v in chosen.items()},
        "schedules": [{"digest": k, "retrieved": v["date_retrieved"], "start": v["feed_start_date"], "end": v["feed_end_date"],
                       "path": f"schedules/base64url={catalog['base64url']}/_feed_digest={k}/"}
                      for k, v in sorted(versions.items(), key=lambda kv: kv[1]["date_retrieved"])],
        "positions": files,
    }
    SOURCES.write_text(json.dumps(record, indent=1) + "\n", encoding="utf-8")
    print(f"Pinned {len(days)} service days: {len(files)} position files and {len(versions)} timetables")


def connect():
    db = duckdb.connect()
    if duckdb.__version__ != "2.0.1":
        raise SystemExit(f"Use DuckDB 2.0.1, not {duckdb.__version__} (pip install -r buses/requirements.txt)")
    db.execute("INSTALL httpfs; LOAD httpfs; SET TimeZone='UTC'; SET http_retries=6")
    return db


def fetch_schedule(sources, version, work):
    folder = work / "schedule" / version["digest"].removeprefix("v1:")[:16]
    if (folder / "done").exists():
        return folder
    folder.mkdir(parents=True, exist_ok=True)
    db, base = connect(), sources["archive"] + version["path"]
    for table in ("routes", "stops", "trips", "calendar", "calendar_dates"):
        db.execute(f"CREATE TABLE {table} AS FROM read_parquet('{base}{table}.parquet')")
    # Every bus route with a scheduled stop in Cambridge, and every trip on it. Rail replacement
    # shuttles are left out, as in layers/bus.py.
    db.execute(f"""
        CREATE TABLE stop_times AS
        SELECT s.* FROM read_parquet('{base}stop_times.parquet') s
        SEMI JOIN (SELECT trip_id FROM trips JOIN routes USING (route_id)
                   WHERE route_type = '3' AND NOT starts_with(route_id, 'Shuttle')) t USING (trip_id);
        CREATE TABLE ours AS
        SELECT DISTINCT route_id FROM stop_times JOIN trips USING (trip_id) JOIN stops USING (stop_id)
        WHERE municipality = 'Cambridge';
        DELETE FROM routes WHERE route_id NOT IN (FROM ours);
        DELETE FROM trips WHERE route_id NOT IN (FROM ours);
        DELETE FROM stop_times WHERE trip_id NOT IN (SELECT trip_id FROM trips);
        DELETE FROM stops WHERE stop_id NOT IN (SELECT stop_id FROM stop_times);
        CREATE TABLE shapes AS
        FROM read_parquet('{base}shapes.parquet') WHERE shape_id IN (SELECT shape_id FROM trips);
    """)
    for table in TABLES:
        db.execute(f"COPY {table} TO '{folder / table}.parquet' (FORMAT parquet, COMPRESSION zstd)")
    (folder / "done").touch()
    return folder


def fetch_positions(sources, entry, window, routes, work):
    out = work / "positions" / f"{entry['date']}.parquet"
    if out.exists():
        return entry["date"], None
    out.parent.mkdir(parents=True, exist_ok=True)
    db, url = connect(), sources["archive"] + entry["path"]
    (rows,), = db.execute(f"SELECT count(*) FROM read_parquet('{url}')").fetchall()
    if rows != entry["rows"]:
        raise SystemExit(f"{entry['date']}: the archive returned {rows:,} rows, expected {entry['rows']:,}")
    names = ",".join(f"'{r}'" for r in sorted(routes))
    # A report's own time is used unless it is a day away from when it was collected.
    # A frozen unit repeats one time across polls, so keep the first report of each.
    db.execute(f"""
        COPY (
            SELECT trip_id, vehicle_id, route_id, start_date,
                   CASE WHEN abs(timestamp::BIGINT - epoch(fetch_timestamp)) < 86400
                        THEN timestamp::BIGINT ELSE epoch(fetch_timestamp)::BIGINT END AS t,
                   arg_min(latitude, fetch_timestamp) AS lat, arg_min(longitude, fetch_timestamp) AS lon
            FROM read_parquet('{url}')
            WHERE fetch_timestamp >= to_timestamp({window[0]}) AND fetch_timestamp < to_timestamp({window[1]})
              AND route_id IN ({names}) AND trip_id <> '' AND vehicle_id <> ''
              AND latitude BETWEEN 41 AND 44 AND longitude BETWEEN -73 AND -69
              AND NOT coalesce(is_deleted, false)
            GROUP BY ALL ORDER BY trip_id, vehicle_id, t
        ) TO '{out}.part' (FORMAT parquet, COMPRESSION zstd)""")
    (kept,), = db.execute(f"SELECT count(*) FROM read_parquet('{out}.part')").fetchall()
    Path(f"{out}.part").rename(out)
    return entry["date"], kept


def fetch(work):
    sources = json.loads(SOURCES.read_text(encoding="utf-8"))
    with ThreadPoolExecutor(3) as pool:
        folders = list(pool.map(lambda v: fetch_schedule(sources, v, work), sources["schedules"]))
        db = duckdb.connect()
        routes = {r for f in folders for (r,) in db.execute(f"SELECT route_id FROM '{f}/routes.parquet'").fetchall()}
        print(f"{len(routes)} routes stop in Cambridge: {', '.join(sorted(routes, key=lambda r: (len(r), r)))}", flush=True)
        windows = utc_dates([date.fromisoformat(d) for d in sources["days"]])
        jobs = [pool.submit(fetch_positions, sources, e, windows[date.fromisoformat(e["date"])], routes, work)
                for e in sources["positions"]]
        for job in jobs:
            day, kept = job.result()
            print(f"{day}: {'already here' if kept is None else f'{kept:,} reports'}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--work", type=Path, help="Scratch folder for the filtered rows")
    parser.add_argument("--pin", nargs=2, type=date.fromisoformat, metavar=("FIRST", "LAST"), help="Choose new service days")
    parser.add_argument("--skip", nargs="*", type=date.fromisoformat, default=[], help="Holidays to leave out")
    args = parser.parse_args()
    if args.pin:
        pin(*args.pin, set(args.skip))
    if args.work:
        fetch(args.work)
    if not (args.pin or args.work):
        parser.error("Give --work, --pin or both")
