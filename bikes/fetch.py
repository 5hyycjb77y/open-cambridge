"""Download the records behind the bike map and keep only what it needs.

    python3 bikes/fetch.py                       everything
    python3 bikes/fetch.py facilities            one part: facilities, bluebikes or ends
    python3 bikes/fetch.py --cache FOLDER        where downloads go (never in this repository)

facilities  City bike lanes and paths that are built, saved in inputs/bike-facilities.json.
bluebikes   Bluebikes' monthly trip files. Trips stay in the cache folder as bluebikes.npz.
            Bluebikes does not allow sharing them as a dataset, so only averages may be saved here.
ends        Homes and jobs beside each street, and who commutes where, saved in inputs/ends.json.gz.

Needs requirements.txt, scipy and pyproj.
"""
import argparse, collections, csv, datetime, functools, gzip, io, json, math, pathlib, re, subprocess, sys, zipfile
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
INPUTS = HERE / "inputs"
sys.path.insert(0, str(HERE.parent / "traffic"))
import build  # noqa: E402  the car model's street lines

CITY = "https://data.cambridgema.gov/resource/"
BLUEBIKES = "https://s3.amazonaws.com/hubway-data/"  # linked from https://bluebikes.com/system-data
# December 2026 is not out yet, so December 2025 stands in for it.
MONTHS = ["2026-%02d" % m for m in range(1, 12)] + ["2025-12"]
HOLIDAYS = {"2025-12-25": "Christmas Day", "2026-01-01": "New Year's Day", "2026-01-19": "Martin Luther King Jr. Day", "2026-02-16": "Presidents' Day",
            "2026-04-20": "Patriots' Day", "2026-05-25": "Memorial Day", "2026-06-19": "Juneteenth", "2026-07-03": "Independence Day observed", "2026-07-04": "Independence Day",
            "2026-09-07": "Labor Day", "2026-10-12": "Indigenous Peoples' Day", "2026-11-11": "Veterans Day", "2026-11-26": "Thanksgiving"}
# Miles from the city line. Census block groups up to BLOCKS, then whole towns up to TOWNS.
# Trips between two outside places count if both are within THROUGH and the straight line crosses Cambridge.
BLOCKS, THROUGH, TOWNS = 4, 6, 12
MARGIN = 0.002  # degrees added around the map, about 700 feet north to south
FIELDS = ("started_at", "ended_at", "start_station_id", "end_station_id", "start_station_name", "end_station_name", "start_lat", "start_lng", "end_lat", "end_lng")


def save(name, data):
    INPUTS.mkdir(exist_ok=True)
    text = (json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n").encode()
    path = INPUTS / name
    path.unlink(missing_ok=True)
    packed = path.with_name(name + ".gz")
    packed.unlink(missing_ok=True)
    if len(text) > 1 << 20:
        path, text = packed, gzip.compress(text, 9, mtime=0)
    path.write_bytes(text)
    name = path.name
    print(name, path.stat().st_size // 1024, "KB")


# Bike lanes and paths

def facilities():
    done = subprocess.run(["curl", "-sf", "-m", "60", "--retry", "3", "-G", CITY + "9aey-9g9p.json", "--data-urlencode", "$limit=5000"], capture_output=True, check=True)
    rows, planned = [], 0
    for r in json.loads(done.stdout):
        # The file also lists facilities that are planned but not built. Those have no current code.
        if not float(r.get("bike_fac") or 0):
            planned += 1
            continue
        g = r["the_geom"]
        for line in g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]:
            points = [round(v, 1) for lon, lat, *_ in line for v in build.project(lon, lat)]
            rows.append([r.get("street", ""), r["facilitytype"], r.get("facilitydetails", ""), points])
    rows.sort(key=lambda r: (r[0], r[1], r[3]))
    save("bike-facilities.json", {
        "about": "City of Cambridge Bike Facilities, https://data.cambridgema.gov/d/9aey-9g9p, public domain (PDDL). Points are feet east and north of (761000, 2963000) in EPSG:2249.",
        "downloaded": str(datetime.date.today()), "fields": ["street", "type", "details", "line"], "lines": rows})
    print(planned, "planned facilities left out. Bike facility lines", len(rows), dict(collections.Counter(r[1] for r in rows)))


# Bluebikes

def monthly_file(cache, month):
    """The path of one month's zip file, downloaded if it is not in the cache."""
    path = cache / f"{month.replace('-', '')}-bluebikes-tripdata.zip"
    if not path.exists():
        part = path.with_suffix(".part")
        plain = BLUEBIKES + path.stem
        if subprocess.run(["curl", "-sf", "-m", "600", "--retry", "2", "-o", part, plain + ".zip"]).returncode:
            # September 2026 is published as a bare CSV file.
            subprocess.run(["curl", "-sf", "-m", "600", "--retry", "2", "-o", part, plain + ".csv"], check=True)
            with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
                z.write(part, path.stem + ".csv")
            part.unlink()
        else:
            part.rename(path)
    return path


def read_month(job):
    """One month's trips near the map, and a report on the file."""
    path, month = job
    west, south, east, north = build.VIEW
    box = west - MARGIN, south - MARGIN, east + MARGIN, north + MARGIN

    def near(a, b):
        """Does the straight line from a to b cross the map? Points are (lat, lng)."""
        t0, t1 = 0.0, 1.0
        for p, d, lo, hi in ((a[1], b[1] - a[1], box[0], box[2]), (a[0], b[0] - a[0], box[1], box[3])):
            if abs(d) < 1e-12:
                if not lo <= p <= hi:
                    return False
                continue
            u, v = sorted(((lo - p) / d, (hi - p) / d))
            t0, t1 = max(t0, u), min(t1, v)
        return t0 <= t1

    seen, count, days, hours, trips, names, spots = set(), collections.Counter(), set(), collections.Counter(), [], collections.defaultdict(collections.Counter), collections.defaultdict(list)
    with zipfile.ZipFile(path) as z:
        name = next(n for n in z.namelist() if n.endswith(".csv") and not n.startswith("__MACOSX"))
        rows = csv.DictReader(io.TextIOWrapper(z.open(name), "utf-8"))
        missing = [f for f in FIELDS if f not in rows.fieldnames]
        if missing:
            raise SystemExit(f"{path.name} has no column {missing}")
        for r in rows:
            count["trips"] += 1
            if r["ride_id"] in seen:
                count["repeated"] += 1
                continue
            seen.add(r["ride_id"])
            start, end = (datetime.datetime.fromisoformat(r[k][:19]) for k in ("started_at", "ended_at"))
            if start.strftime("%Y-%m") != month:
                count["other month"] += 1
                continue
            days.add(start.date())
            if start.weekday() < 5:
                hours[start.hour] += 1
            a, b = r["start_station_id"], r["end_station_id"]
            minutes = (end - start).total_seconds() / 60
            if not a or not b or not r["end_lat"] or not r["start_lat"]:
                count["no station"] += 1
                continue
            p, q = (float(r["start_lat"]), float(r["start_lng"])), (float(r["end_lat"]), float(r["end_lng"]))
            if min(p[0], q[0]) < 41 or max(p[1], q[1]) > -70:
                count["bad position"] += 1
                continue
            for s, n, at in ((a, r["start_station_name"], p), (b, r["end_station_name"], q)):
                names[s][n] += 1
                spots[s].append(at)
            if a == b:
                count["same dock"] += 1
                continue
            if not 0 < minutes < 24 * 60:
                count["odd length"] += 1
                continue
            if not near(p, q):
                continue
            count["near Cambridge"] += 1
            trips.append((a, b, int(month[5:]) - 1, start.weekday(), start.hour * 4 + start.minute // 15, minutes, start.toordinal()))
    places = {s: (names[s].most_common(1)[0][0], *(sorted(p[i] for p in ps)[len(ps) // 2] for i in (0, 1)), len(ps)) for s, ps in spots.items()}
    return month, dict(count), sorted(days), [hours[h] for h in range(24)], trips, places


def bluebikes(cache):
    import calendar
    import numpy as np
    with ThreadPoolExecutor(3) as pool:
        files = list(pool.map(lambda m: monthly_file(cache, m), MONTHS))
    with ProcessPoolExecutor(4) as pool:
        found = list(pool.map(read_month, zip(files, MONTHS)))
    seen = collections.defaultdict(list)
    for _, _, _, _, _, places in found:
        for s, place in places.items():
            seen[s].append(place)
    moved, stations = [], []
    for s in sorted(seen):
        ps = seen[s]
        far = max(math.dist(build.project(a[2], a[1]), build.project(b[2], b[1])) for a in ps for b in ps)
        if far > 200:
            moved.append((round(far), ps[0][0]))
        ps = sorted(ps, key=lambda p: p[3])
        stations.append((s, ps[-1][0], *ps[-1][1:3]))  # the position used by the busiest month
    index = {s[0]: i for i, s in enumerate(stations)}
    trips = [t for m in found for t in m[4]]
    days = np.zeros((12, 7), int)
    print("month    trips    repeated same dock  no station  odd  near map  days  busiest weekday hours")
    for month, count, dates, hours, _, _ in found:
        for d in dates:
            days[d.month - 1, d.weekday()] += 1
        top = sorted(sorted(range(24), key=lambda h: -hours[h])[:4])
        whole = calendar.monthrange(int(month[:4]), int(month[5:]))[1]
        c = lambda k: count.get(k, 0)
        print(f"{month} {c('trips'):8,} {c('repeated'):8} {c('same dock'):9,} {c('no station'):9,} {c('odd length') + c('other month') + c('bad position'):7} {c('near Cambridge'):9,} {len(dates):3}/{whole}  {top}")
    col = lambda i, kind: np.array([t[i] for t in trips], kind)
    np.savez_compressed(cache / "bluebikes.npz", start=np.array([index[t[0]] for t in trips], np.int16), end=np.array([index[t[1]] for t in trips], np.int16),
                        month=col(2, np.int8), weekday=col(3, np.int8), quarter=col(4, np.int8), minutes=col(5, np.float32), date=col(6, np.int32), days=days,
                        station_id=np.array([s[0] for s in stations]), station_name=np.array([s[1] for s in stations]), station_at=np.array([s[2:] for s in stations]))
    print("trips kept", len(trips), "stations", len(stations), "moved over 200 ft", len(moved), sorted(moved, reverse=True)[:12])
    print("days", days.tolist(), "holidays kept:", ", ".join(d for d in HOLIDAYS if d[:7] in MONTHS))


# Homes, jobs and commutes

def ends():
    from shapely import LineString, Point, Polygon, STRtree
    from shapely.geometry import shape as geometry
    from vehicles import BOSTON, REACH, download
    streets = [s for s in build.load_streets() if s["street"]]
    lines = [LineString(s["pts"]) for s in streets]
    tree, plain = STRtree(lines), build.plain
    homes, jobs, zone_of = collections.Counter(), collections.Counter(), {}
    # Homes: the City's count on each lot, put on the street in the lot's address, or the nearest one.
    units = named = 0
    for a, shape in build.read_shapes("CDD_LandUseFY2027"):
        n = float(a["residentia"] or 0)
        if n <= 0:
            continue
        lot = geometry(shape.__geo_interface__)
        x, y = lot.centroid.x - build.OX, lot.centroid.y - build.OY
        reach = math.sqrt(lot.area) + 150
        want = plain(a["street_nam"] or "")
        around = [int(i) for i in tree.query(Point(x, y).buffer(reach))]
        same = [i for i in around if plain(streets[i]["street"]) == want]
        i = min(same or around or [int(tree.nearest(Point(x, y)))], key=lambda i: lines[i].distance(Point(x, y)))
        homes[i] += n
        units += n
        named += n * bool(same)
    # Jobs and commutes, from Census blocks.
    outline = [float(v) for v in (build.ROOT / "parking/inputs/boundary.csv").read_text().splitlines()[1].split()]
    city = Polygon([(x - build.OX, y - build.OY) for x, y in zip(outline[::2], outline[1::2])])
    inner_city = city.buffer(-300)
    miles = lambda at: city.distance(Point(at)) / 5280
    blocks, spots = {}, {}  # block: its town and position, and the same for Cambridge blocks only
    for r in download("ma_xwalk.csv.gz"):
        lat, lon = float(r["blklatdd"]), float(r["blklondd"])
        if math.hypot((lat - 42.367) * 69.1, (lon + 71.1) * 51) > REACH:
            continue
        town = re.sub(r"( Town)? (city|town)( \(.*)?$", "", r["ctycsubname"].split(" (")[0])
        if town == "Boston":
            part = BOSTON.get(r["zcta"], "Boston")
            town = part if "Boston" in part else f"{part}, Boston"
        blocks[r["tabblk2020"]] = town, build.project(lon, lat)
        if town == "Cambridge":
            spots[r["tabblk2020"]] = blocks[r["tabblk2020"]][1]
    trips = [(r["h_geocode"], r["w_geocode"], int(r["S000"])) for r in download("od/ma_od_main_JT01_2024.csv.gz")]
    people = collections.defaultdict(collections.Counter)
    for h, w, n in trips:
        people[h]["homes"] += n
        people[w]["jobs"] += n

    def centers(zone):
        """The middle of each zone, weighted by the people who live or work there."""
        total = {}
        for block, (_, (x, y)) in blocks.items():
            n = sum(people[block].values()) + 0.01
            a, b, m = total.get(zone(block), (0, 0, 0))
            total[zone(block)] = a + n * x, b + n * y, m + n
        return {z: (a / m, b / m) for z, (a, b, m) in total.items() if z}

    cambridge = {b[:12] for b in spots}
    # A block group can cross the city line. Its part in the next town is a zone of its own.
    group = lambda b: b[:12] if b in spots or b[:12] not in cambridge else f"{b[:12]} {blocks[b][0]}"
    fine = {g for g, p in centers(group).items() if miles(p) <= BLOCKS} | cambridge
    zone = lambda b: group(b) if group(b) in fine else blocks[b][0]
    center = centers(zone)
    away = {z: 0 if z in cambridge else miles(p) for z, p in center.items()}
    crosses = functools.cache(lambda a, b: inner_city.intersects(LineString([center[a], center[b]])))
    pairs, dropped = collections.Counter(), 0
    for h, w, n in trips:
        if h not in blocks or w not in blocks:
            dropped += n * (h in spots or w in spots)
            continue
        a, b = zone(h), zone(w)
        if a in cambridge or b in cambridge:
            if max(away[a], away[b]) <= TOWNS:
                pairs[a, b] += n
            else:
                dropped += n
        elif a != b and max(away[a], away[b]) <= THROUGH and crosses(a, b):
            pairs[a, b] += n
    for block, at in spots.items():
        n = people[block]["jobs"]
        if not n:
            continue
        # A block's jobs go on the streets around its middle, more on longer and closer ones.
        gaps = sorted((lines[int(i)].distance(Point(at)), int(i)) for i in tree.query(Point(at).buffer(2500)))
        gaps = [(d, i) for d, i in gaps if d <= max(300, 1.25 * gaps[min(3, len(gaps) - 1)][0])]
        weight = {i: min(streets[i]["len"], 600) / (d + 100) for d, i in gaps}
        for i, w in weight.items():
            jobs[i] += n * w / sum(weight.values())
    inside = sorted(cambridge)
    outside = sorted({z for p in pairs for z in p} - cambridge)
    zones = [[z, *(round(v) for v in center[z])] for z in inside + outside]
    index = {z[0]: i for i, z in enumerate(zones)}
    names = list(spots)
    near_block = STRtree([Point(spots[b]) for b in names])
    segments = {}
    for i, s in enumerate(streets):
        middle = lines[i].interpolate(0.5, normalized=True)
        zone_of[i] = names[int(near_block.nearest(middle))][:12]
        segments[s["id"]] = [round(homes[i], 1), round(jobs[i], 1), index[zone_of[i]]]
    flows = sorted([index[a], index[b], n] for (a, b), n in pairs.items())
    save("ends.json", {
        "about": "Estimated homes and jobs beside each City street line, and commuters between areas. Homes are the residential units in the City's fiscal 2027 land use layer. "
                 "Jobs and commuters are primary jobs in the 2024 Census LODES file for people living in Massachusetts. Jobs are spread over the streets around each Census block. "
                 "Students are not in LODES. Zones are Census block groups up to 4 miles from the city line, then whole towns up to 12 miles. "
                 "Pairs with both ends outside are kept if both are within 6 miles and the straight line between them crosses Cambridge. Zone positions are feet east and north of (761000, 2963000) in EPSG:2249.",
        "year": 2024, "fields": ["homes", "jobs", "zone"], "segments": segments, "cambridge_zones": len(inside), "zones": zones,
        "flow_fields": ["home_zone", "work_zone", "people"], "flows": flows})
    k = len(inside)
    count = lambda test: f"{sum(n for a, b, n in flows if test(a < k, b < k)):,}"
    print(f"homes {units:,.0f}, on the street in their address {named / units:.0%}, jobs {sum(jobs.values()):,.0f}")
    print(f"zones: Cambridge {k}, block groups outside {sum(z in fine for z in outside)}, towns {sum(z not in fine for z in outside)}. Pairs {len(flows):,}")
    print("commuters: within Cambridge", count(lambda a, b: a and b), "in", count(lambda a, b: b and not a), "out", count(lambda a, b: a and not b),
          "through", count(lambda a, b: not a and not b), f"too far and left out {dropped:,}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("part", nargs="*", choices=["facilities", "bluebikes", "ends"], help="default: all three")
    parser.add_argument("--cache", type=pathlib.Path, default=pathlib.Path.home() / ".cache/open-cambridge-bikes")
    args = parser.parse_args()
    cache = args.cache.expanduser().resolve()
    if HERE.parent in cache.parents or cache == HERE.parent:
        raise SystemExit("Keep the downloads outside this repository.")
    cache.mkdir(parents=True, exist_ok=True)
    jobs = {"facilities": facilities, "bluebikes": lambda: bluebikes(cache), "ends": ends}
    for part in args.part or list(jobs):
        jobs[part]()
