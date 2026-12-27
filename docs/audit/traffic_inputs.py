"""Check the fall 2026 traffic model independently of the December 16 replay.

Offline by default. --city requests only aggregates and public traffic count sites.
--fit reruns the leave-one-sensor-out fits without writing to the traffic directory.
"""
from argparse import ArgumentParser
from collections import Counter
import csv
from datetime import UTC, datetime, timedelta
import json
from pathlib import Path
from statistics import correlation, median
import subprocess
import sys
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT))
from traffic import build

DATA = ROOT / "traffic"
INPUTS = DATA / "inputs"
COVERAGE = HERE / "traffic-sensors.csv"
DAYS = ("weekday", "saturday", "sunday")
ZONE = ZoneInfo("America/New_York")
# End dates are exclusive. A Sunday in each period lets us convert the
# published day of week, hour and minute to a local slot with zoneinfo.
WINDOWS = [
    ("09-13", "09-08", "10-31", [("10-12", "10-13")]),
    ("11-08", "11-02", "12-19", [("11-11", "11-12"), ("11-25", "11-30")]),
]


def read_csv(path):
    with path.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


def verify(condition, message):
    if not condition:
        raise ValueError(message)


def city_query(table, **query):
    params = urlencode({"$" + k: v for k, v in query.items()})
    url = "https://data.cambridgema.gov/resource/" + table + ".json?" + params
    raw = subprocess.check_output(["curl", "-fsS", "--max-time", "120", url])
    return json.loads(raw)


def local_day(dow):
    return "sunday" if dow == 0 else "saturday" if dow == 6 else "weekday"


def span(start, end):
    def stamp(md):
        day = datetime.fromisoformat("2026-" + md).replace(tzinfo=ZONE)
        return day.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%S")

    return f"timebin>='{stamp(start)}' AND timebin<'{stamp(end)}'"


def movements(registry, turns, reported):
    # Group by all intersections at once. Count every timebin with a row in
    # the denominator, even if the only row is for a bicycle or pedestrian.
    slots, totals, weekdays, exposure = (Counter() for _ in range(4))
    fields = "id, date_extract_dow(timebin) AS d, date_extract_hh(timebin) AS h, date_extract_mm(timebin) AS m"
    for index, (anchor, start, end, skip) in enumerate(WINDOWS):
        sunday = datetime.fromisoformat("2026-" + anchor).replace(tzinfo=UTC)
        window = span(start, end) + "".join(" AND NOT (" + span(a, b) + ")" for a, b in skip)
        for side, prefix in [("", ""), ("entrance", "i"), ("exit", "o")]:
            select = fields + (f", {side}, sum(qty) AS n" if side else ",count(distinct timebin) AS n")
            where = window + (" AND class NOT IN ('Bicycle','Pedestrian')" if side else "")
            group = "id,d,h,m" + ("," + side if side else "")
            rows = city_query("jwtp-n65u", select=select, where=where, group=group, limit=100000)
            verify(0 < len(rows) < 100000, "Empty or truncated City response")
            for r in rows:
                n, name = int(r["n"]), registry[r["id"]]
                stamp = sunday + timedelta(days=int(r["d"]), hours=int(r["h"]), minutes=int(r["m"]))
                wall = stamp.astimezone(ZONE)
                day, quarter = local_day(wall.isoweekday() % 7), wall.hour * 4 + wall.minute // 15
                if side:
                    totals[name, prefix + r[side], day, quarter] += n
                else:
                    slots[name, day, quarter] += n
                if day == "weekday" and side != "exit":
                    target = weekdays if side else exposure
                    target[name, index, stamp.hour * 4 + stamp.minute // 15] += n

    verify({(k[0], k[1]) for k in totals} == {(s, k) for s in turns for k in turns[s]}, "Sensor leg set changed")
    for name, legs in turns.items():
        samples = reported[name]
        for day in DAYS:
            count = sum(slots[name, day, i] for i in range(96))
            verify(count == int(samples[day]), f"Changed coverage at {name} on {day}")
            for leg, data in legs.items():
                for i, value in enumerate(data[day]):
                    base = slots[name, day, i]
                    verify(base > 0 and round(totals[name, leg, day, i] / base, 2) == value,
                           f"Changed count at {name} {leg} on {day} in bin {i}")

        # Align mean daily profiles on the *published* clock. An hour later
        # after the clocks turn back supports UTC but cannot prove its use.
        a, b = ([weekdays[name, j, i] / exposure[name, j, i] for i in range(96)] for j in (0, 1))
        scores = {t: correlation(a, [b[(i + t) % 96] for i in range(96)]) for t in range(-12, 13)}
        verify(max(scores, key=scores.get) * 15 == int(samples["best_shift_minutes"]), f"Clock shift at {name}")
        for t, field in [(0, "same_clock_r"), (4, "shifted_r")]:
            verify(round(scores[t], 5) == float(samples[field]), f"Changed profile at {name}")
    for side in "io":
        total = sum(v for (_, leg, _, _), v in totals.items() if leg.startswith(side))
        verify(total == 28778436, f"Changed {side} total")
    print("City motor vehicle averages matched, 28,778,436 movements counted once at entry and once at exit")


def city_records(crashes):
    grouped = city_query("gb5w-yva3",
                         select="manner_of_collision, date_extract_dow(date_time) AS d, date_extract_hh(date_time) AS h, count(*) AS n",
                         where="date_time>='2021-01-01' AND date_time<'2026-01-01'",
                         group="manner_of_collision, d, h", limit=100000)
    kinds, hours = Counter(), Counter()
    for row in grouped:
        kinds[row.get("manner_of_collision", "").strip() or "UNKNOWN"] += int(row["n"])
        hours[local_day(int(row["d"])), int(row["h"])] += int(row["n"])
    verify(kinds == crashes["kinds"], "Crash categories changed")
    verify({d: [hours[d, h] for h in range(24)] for d in DAYS} == crashes["hours"], "Crash hours changed")

    sites = city_query("v43b-kqeq", select="*", limit=100000)
    latest = {}
    for site in sites:
        # Resolve the last nonzero year independently, scanning backwards.
        for year in range(2017, 1971, -1):
            n = float(site.get(f"_{year}") or 0)
            if n > 0:
                latest[site["id"]] = (site["primarystreet"], year, n,
                                      *(round(float(site[k]), 6) for k in ("latitude", "longitude")))
                break
    saved = {r["id"]: (r["street"], int(r["year"]), int(r["vehicles_per_day"]), float(r["latitude"]), float(r["longitude"]))
             for r in read_csv(INPUTS / "older-counts.csv")}
    verify(latest == saved, "Historical count sites changed")
    print(f"City crash categories and hours matched, as did {len(saved)} historical count sites")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--city", action="store_true", help="Compare with live City open data (about 21 MB)")
    parser.add_argument("--fit", action="store_true", help="Also run with traffic build dependencies")
    args = parser.parse_args()
    model = json.loads((DATA / "data.json").read_text())
    registry = {r["id"]: r["name"] for r in read_csv(ROOT / "sources/Miovision-intersections-2026-12-25.csv")}
    turns = json.loads((INPUTS / "turns.json").read_text())
    crashes = json.loads((INPUTS / "crashes.json").read_text())
    reported = {registry[r["sensor_id"]]: r for r in read_csv(COVERAGE)}
    verify(set(reported) == set(turns), "Coverage and input sensor sets differ")
    verify(set(build.LEG) == set(model["accuracy"]["by_counter"]), "Holdout checks and sensor choices differ")
    verify(json.loads((DATA / "accuracy.json").read_text()) == model["accuracy"], "Map accuracy table changed")
    for name, row in reported.items():
        verify(row["name"] == name, "Sensor ID no longer maps to the reviewed name")
        verify(row["weekday_error_percent"] == str(model["accuracy"]["by_counter"].get(name, "")), f"Error at {name}")
    for field in ("vehicles", "commutes"):
        verify(json.loads((INPUTS / (field + ".json")).read_text()) == model[field], f"Map and {field} totals differ")
    for field in ("from", "through", "reported", "kinds"):
        verify(model["crashes"][field] == crashes[field], f"Crash {field} mismatch")
    verify(sum(crashes["places"].values()) + crashes["unplaced"] == sum(crashes["kinds"].values()) ==
           sum(map(sum, crashes["hours"].values())) == crashes["reported"], "Crash aggregates disagree")
    cells = sum(len(leg[d]) for site in turns.values() for leg in site.values() for d in DAYS)
    bins = sum(int(r[d]) for r in reported.values() for d in DAYS)
    print(f"{len(turns)} reporting sensors, {len(build.LEG)} used, {cells:,} averages, {bins:,} reported intervals")
    print("Median correlations", *(round(median(float(r[k]) for r in reported.values()), 3)
                                   for k in ("same_clock_r", "shifted_r")))
    if args.city:
        movements(registry, turns, reported)
        city_records(crashes)
    if args.fit:
        fit = build.Model()
        verify(build.hidden_test(fit) == model["accuracy"], "Holdout results changed")
        print(f"Holdout matched for {len(fit.at)} directions, {len(set(fit.at.values()))} distinct directed segments")


if __name__ == "__main__":
    main()
