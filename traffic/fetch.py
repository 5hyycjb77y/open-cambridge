"""Download the City records behind the traffic map and keep only what it needs.

Counts become averages. Crashes become totals per place and hour, so no single
crash, person or vehicle is stored here. Homes and jobs come from the Census. Needs shapely, pyshp and pyproj.
"""
import collections, csv, datetime, json, pathlib, re, subprocess
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
INPUTS = HERE / "inputs"
API = "https://data.cambridgema.gov/resource/"
DAYS = {"weekday": "12345", "saturday": "6", "sunday": "0"}
# The City publishes universal time. The daily pattern moves by one hour on
# November 1, 2026, when clocks change in Cambridge. Each period has one offset.
# Labor Day, Indigenous Peoples' Day, Veterans Day and Thanksgiving week are out.
PERIODS = [
    (4, "timebin>='2026-09-08T04:00:00' AND timebin<'2026-10-31T04:00:00' AND NOT (timebin>='2026-10-12T04:00:00' AND timebin<'2026-10-13T04:00:00')"),
    (5, "timebin>='2026-11-02T05:00:00' AND timebin<'2026-12-19T05:00:00' AND NOT (timebin>='2026-11-11T05:00:00' AND timebin<'2026-11-12T05:00:00') AND NOT (timebin>='2026-11-25T05:00:00' AND timebin<'2026-11-30T05:00:00')"),
]
SLOT = "date_extract_dow(timebin) as dow,date_extract_hh(timebin) as hh,date_extract_mm(timebin) as mm"


def get(table, **query):
    args = ["curl", "-sf", "-m", "50", "-G", API + table + ".json"]
    for key, value in query.items():
        args += ["--data-urlencode", f"${key}={value}"]
    for _ in range(4):
        done = subprocess.run(args, capture_output=True)
        if not done.returncode:
            return json.loads(done.stdout)
    raise SystemExit(f"{table} did not answer")


def local_slot(row, offset):
    """Day of week and quarter hour in Cambridge for a universal time slot."""
    slot = (int(row["dow"]) * 96 + int(row["hh"]) * 4 + int(row["mm"]) // 15 - offset * 4) % 672
    return divmod(slot, 96)


def turns():
    sensors = list(csv.DictReader(open(HERE.parent / "sources/Miovision-intersections-2026-12-25.csv")))
    jobs = [(s, off, where, kind) for s in sensors for off, where in PERIODS for kind in ("q", "b")]

    def one(job):
        s, off, where, kind = job
        where = f"id='{s['id']}' AND {where}"
        if kind == "b":
            return get("jwtp-n65u", select=SLOT + ",count(distinct timebin) as n", where=where, group="dow,hh,mm", limit=2000)
        return get("jwtp-n65u", select=SLOT + ",entrance,exit,sum(qty) as n", group="entrance,exit,dow,hh,mm", limit=50000,
                   where=where + " AND class not in('Bicycle','Pedestrian')")

    with ThreadPoolExecutor(8) as pool:
        found = list(pool.map(one, jobs))
    seen = collections.defaultdict(lambda: collections.Counter())
    sums = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))
    for (s, off, _, kind), rows in zip(jobs, found):
        for r in rows:
            slot = local_slot(r, off)
            if kind == "b":
                seen[s["name"]][slot] += int(r["n"])
            else:
                for leg in ("i" + r["entrance"], "o" + r["exit"]):
                    sums[s["name"]][leg][slot] += float(r["n"])
    out = {}
    for name, legs in sorted(sums.items()):
        out[name] = {leg: {day: [round(sum(q[int(d), t] for d in ds) / max(1, sum(seen[name][int(d), t] for d in ds)), 2)
                                 for t in range(96)] for day, ds in DAYS.items()} for leg, q in sorted(legs.items())}
    (INPUTS / "turns.json").write_text(json.dumps(out, separators=(",", ":")) + "\n")
    print("counters", len(out))


def older():
    rows = []
    for r in get("v43b-kqeq", limit=5000):
        years = [(int(k[1:]), int(float(v))) for k, v in r.items() if re.fullmatch(r"_\d{4}", k) and float(v or 0) > 0]
        if years and r.get("latitude"):
            year, count = max(years)
            rows.append([r["id"], r.get("primarystreet", ""), f"{float(r['latitude']):.6f}", f"{float(r['longitude']):.6f}", year, count])
    with open(INPUTS / "older-counts.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow("id street latitude longitude year vehicles_per_day".split())
        w.writerows(sorted(rows, key=lambda r: int(r[0])))
    print("older counts", len(rows))


def crashes():
    from build import places, load_streets, project
    streets = load_streets()
    place, at_corner = places(streets)
    rows = get("gb5w-yva3", limit=20000, where="date_time>='2021-01-01' AND date_time<'2026-01-01'",
               select="date_time,location,street_name,cross_street,near_street,intersection_name_1,intersection_name_2,manner_of_collision")
    total, hours, kinds, missed = collections.Counter(), collections.Counter(), collections.Counter(), 0
    for r in rows:
        when = datetime.datetime.fromisoformat(r["date_time"])
        dow, hour = when.weekday(), when.hour
        hours["weekday" if dow < 5 else "saturday" if dow == 5 else "sunday", hour] += 1
        kinds[(r.get("manner_of_collision") or "UNKNOWN").strip() or "UNKNOWN"] += 1
        where = r.get("location") or {}
        key = None
        if where.get("latitude"):
            key = place(*project(float(where["longitude"]), float(where["latitude"])))
        else:
            for a, b in (("intersection_name_1", "intersection_name_2"), ("street_name", "cross_street"), ("street_name", "near_street")):
                key = key or at_corner(r.get(a) or "", r.get(b) or "")
        if key:
            total[key] += 1
        else:
            missed += 1
    out = {"from": "2021-01-01", "through": "2025-12-31", "reported": len(rows), "unplaced": missed,
           "kinds": dict(kinds.most_common()),
           "hours": {d: [hours[d, h] for h in range(24)] for d in DAYS},
           "places": {k: total[k] for k in sorted(total)}}
    (INPUTS / "crashes.json").write_text(json.dumps(out, indent=0) + "\n")
    print("crashes", len(rows), "without a usable place", missed, "places", len(total))


def cars():
    import build, vehicles
    vehicles.vehicles(get)
    west, south, east, north = build.VIEW
    vehicles.commutes((*build.project(west, south), *build.project(east, north)), build.project)


if __name__ == "__main__":
    INPUTS.mkdir(exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        for job in [pool.submit(f) for f in (turns, older, crashes, cars)]:
            job.result()
