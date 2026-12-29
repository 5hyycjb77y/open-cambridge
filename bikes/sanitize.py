"""Estimate how many bikes really pass 45 places in Cambridge, for every 15 minutes of an average week in each month of 2026.

    python3 bikes/sanitize.py           rebuild inputs/counts.json.gz from the saved totals (needs numpy)
    python3 bikes/sanitize.py --test    hide hand counts, dark hours and whole days, and compare
    python3 bikes/sanitize.py --fetch   download the totals again (about 15 minutes, needs curl)

The City's traffic sensors miss many bikes, in some months, directions and years far more than
others, and nearly all of them after dark. This script

1. finds each movement's good periods, after allowing for the season,
2. scales them to counts made by the City and by contractors,
3. rebuilds the dark hours from Bluebikes and the Broadway bike counter, and
4. fills in 25 places that people counted on one day but that have no sensor.

The results are estimates, not measurements. A movement is written "W>E": in from the west, out to the east.
"""
import collections, csv, datetime, gzip, io, json, math, pathlib, re, subprocess, sys, zipfile
from concurrent.futures import ThreadPoolExecutor

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
SOURCE = HERE / "inputs/counts-source.json.gz"
OUTPUT = HERE / "inputs/counts.json.gz"
UNIT = 20  # counts are stored in twentieths of a bike
WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
MONTHS = [f"{y}-{m:02}" for y in range(2021, 2027) for m in range(1, 13)]
HOURS = (np.arange(96) + 0.5) / 4  # the middle of each quarter hour
WEEKDAYS, WEEKEND = slice(0, 5), slice(5, 7)

# ---------------------------------------------------------------- places

# Sensor: its short name, and the street on each side the sensor can tell apart. Matched by hand.
SENSORS = {
    "Binney Street and Fulkerson Street": ("binney-fulkerson", dict(N="Fulkerson St", E="Binney St", W="Galileo Galilei Way", NW="Binney St", S="the south side")),
    "Broadway and Third Street": ("broadway-third", dict(N="Third St", E="Broadway", W="Broadway", S="Main St")),
    "Cambridge St at First Street and N. First Street": ("cambridge-first-n-first", dict(N="North First St", S="First St", E="Cambridge St", W="Cambridge St")),
    "Cambridge Street and Antrim Street": ("cambridge-antrim", dict(N="Hampshire St", S="Antrim St", E="Cambridge St", W="Cambridge St")),
    "Cambridge Street and Springfield Street": ("cambridge-springfield", dict(N="Springfield St", S="Hampshire St", E="Cambridge St", W="Cambridge St")),
    "Concord Avenue and Blanchard Road": ("concord-blanchard", dict(N="Blanchard Rd", S="Blanchard Rd", E="Concord Ave", W="Concord Ave")),
    "Fawcett Street and Concord Avenue": ("fawcett-concord", dict(N="Fawcett St", E="Concord Ave", W="Concord Ave")),
    "First Street and Binney Street": ("first-binney", dict(N="First St", S="First St", E="Binney St", W="Binney St")),
    "First Street and Thorndike Street": ("first-thorndike", dict(N="First St", S="First St", W="Thorndike St", E="the east side")),
    "Galileo Galilei Way and Broadway": ("galileo-galilei-way-broadway", dict(N="Galileo Galilei Way", S="Galileo Galilei Way", E="Broadway", W="Broadway")),
    "Garden Street and Huron Avenue": ("garden-huron", dict(N="Huron Ave", S="Huron Ave", E="Garden St", W="Garden St")),
    "Hampshire Street and Portland Street": ("hampshire-portland", dict(N="Cardinal Medeiros Ave", S="Portland St", SE="Hampshire St", NW="Hampshire St")),
    "Homer Avenue and Mount Auburn Street": ("homer-mount-auburn", dict(N="Homer Ave", E="Mount Auburn St", W="Mount Auburn St")),
    "Massachusetts Avenue and Alewife Brook Parkway": ("massachusetts-alewife-brook", dict(N="Alewife Brook Pkwy", S="Alewife Brook Pkwy", E="Mass Ave", W="Mass Ave")),
    "Massachusetts Avenue and Somerville Avenue": ("massachusetts-somerville", dict(N="Mass Ave", S="Mass Ave", E="Somerville Ave", W="the west side")),
    "Massachusetts Avenue and Vassar Street": ("massachusetts-vassar", dict(N="Vassar St", S="Vassar St", E="Mass Ave", W="Mass Ave")),
    "Mount Auburn Street and Sparks Street": ("mount-auburn-sparks", dict(N="Sparks St", E="Mount Auburn St", W="Mount Auburn St", S="the south side")),
    "Prospect Street and Massachusetts Avenue": ("prospect-massachusetts", dict(N="Prospect St", S="River St or Western Ave", E="Mass Ave", W="Mass Ave")),
    "Third Street and Binney Street": ("third-binney", dict(N="Third St", S="Third St", E="Binney St", W="Binney St")),
    "Third Street and Cambridge Street": ("third-cambridge", dict(N="Third St", S="Third St", E="Cambridge St", W="Cambridge St")),
}
SIDES = dict(N="north", S="south", E="east", W="west", NW="northwest", SE="southeast")
# Left out: Garden Street and Massachusetts Avenue has recorded almost no bikes since November 2022.
# These four have little history before late 2024.
NEW_SENSORS = {"Fawcett Street and Concord Avenue", "Homer Avenue and Mount Auburn Street", "Mount Auburn Street and Sparks Street",
               "Cambridge St at First Street and N. First Street"}
VASSAR, SOMERVILLE = "Massachusetts Avenue and Vassar Street", "Massachusetts Avenue and Somerville Avenue"
SPRINGFIELD, ANTRIM = "Cambridge Street and Springfield Street", "Cambridge Street and Antrim Street"  # the two sensors at Inman Square
HAMPSHIRE = "Hampshire Street and Portland Street"
INMAN = (SPRINGFIELD, ANTRIM)

# Places with a City count but no sensor. City's name: name and short name here, then the two main
# directions, each with the City count cells it adds up: streets, directions of travel and turns.
RIVER, LINEAR, POND = "Paul Dudley White Path", "Alewife Linear Park", "Fresh Pond Bike Path"
UNSENSED = {
    "Bow St & Massachusetts Ave": ("Bow St & Massachusetts Ave", "bow-st-mass-ave", [
        ("Northwest on Mass Ave", ["Massachusetts Ave"], ["Northwestbound"], ["Thru"]),
        ("Southwest on Quincy St to Bow St", ["Quincy St"], ["Southbound"], ["Thru"])]),
    "Cambridge St & Monsignor OBrien Hwy": ("Cambridge St & O’Brien Hwy", "cambridge-st-obrien-hwy", [
        ("South on First St and East St", ["First St", "East St"], ["Southbound"], ["Thru"]),
        ("North on First St and East St", ["First St", "East St"], ["Northbound"], ["Thru"])]),
    "Cedar St & Massachusetts Ave": ("Cedar St & Massachusetts Ave", "cedar-st-mass-ave", [
        ("East on Alewife Linear Park", [LINEAR], ["Eastbound"], ["Thru"]),
        ("West on Alewife Linear Park", [LINEAR], ["Westbound"], ["Thru"])]),
    "Concord Ave & Fresh Pond Pkwy & New St": ("Concord Ave & Fresh Pond Pkwy", "concord-ave-fresh-pond-pkwy", [
        ("South on the Fresh Pond bike path", [POND], ["Southbound"], ["Thru"]),
        ("North on the Fresh Pond bike path", [POND], ["Northbound"], ["Thru"])]),
    "Concord Ave & Garden St": ("Concord Ave & Garden St", "concord-ave-garden-st", [
        ("Southeast on Garden St", ["Garden St"], ["Southbound"], ["Thru"]),
        ("Northwest on Garden St", ["Garden St"], ["Northbound"], ["Thru"])]),
    "Anderson Bridge & JFK St & Memorial Dr": ("JFK St & Memorial Dr", "jfk-st-memorial-dr", [
        ("Southwest on JFK St", ["John F Kennedy St", "Anderson Bridge"], ["Southbound"], ["Thru"]),
        ("Northeast on JFK St", ["John F Kennedy St", "Anderson Bridge"], ["Northbound"], ["Thru"])]),
    "Massachusetts Ave & Memorial Dr": ("Massachusetts Ave & Memorial Dr", "mass-ave-memorial-dr", [
        ("South on Mass Ave", ["Massachusetts Ave"], ["Southbound"], ["Thru"]),
        ("North on Mass Ave", ["Massachusetts Ave"], ["Northbound"], ["Thru"])]),
    "Massachusetts Ave & Sidney St": ("Massachusetts Ave & Sidney St", "mass-ave-sidney-st", [
        ("Southeast on Mass Ave", ["Massachusetts Ave"], ["Southbound", "Southeastbound"], ["Thru"]),
        ("Northwest on Mass Ave", ["Massachusetts Ave"], ["Northbound", "Northwestbound"], ["Thru"])]),
    "Memorial Dr & Western Ave & Western Avenue Bridge": ("Western Ave & Memorial Dr", "western-ave-memorial-dr", [
        ("South on the river path", [RIVER], ["Southbound"], ["Thru"]),
        ("North on the river path", [RIVER], ["Northbound"], ["Thru"])]),
}
# Sixteen more places, from single days of counting. Short name, date, and where the count comes from:
# the City's table, a contractor's count already read for Walk (walk/studies), or one read from its PDF.
OTHERS = {
    "Brattle St & Mason St": ("brattle-mason", "2024-09-10", "City"),
    "Brattle St & Sparks St": ("brattle-sparks", "2024-09-10", "City"),
    "Broadway & Columbia St": ("broadway-columbia", "2024-09-10", "Walk"),
    "Broadway & Ellery St": ("broadway-ellery", "2024-09-10", "Walk"),
    "Broadway & Fayette St / Lee St": ("broadway-fayette", "2024-09-10", "Walk"),
    "Broadway & Hampshire St": ("broadway-hampshire", "2022-11-10", "Walk"),
    "Broadway & Inman St": ("broadway-inman", "2024-09-10", "Walk"),
    "Broadway & Portland St": ("broadway-portland", "2022-11-10", "Walk"),
    "Broadway & Prospect St": ("broadway-prospect", "2024-09-10", "Walk"),
    "Broadway & Trowbridge St": ("broadway-trowbridge", "2024-09-10", "Walk"),
    "Broadway & Windsor St": ("broadway-windsor", "2024-09-10", "Walk"),
    "Brookline St & Granite St": ("brookline-granite", "2022-09-14", "City"),
    "Chilton St & Huron Ave": ("chilton-huron", "2022-09-14", "City"),
    "Galilei Way & Main St & Vassar St": ("galilei-main-vassar", "2022-09-14", "City"),
    "Hampshire St & Prospect St": ("hampshire-prospect", "2022-11-10", "PDF"),
    "Putnam Ave & River St": ("putnam-river", "2022-09-14", "City"),
}
# Six places kept out of the fit, so that the finished trips can be tested once on counts nobody used.
TEST_ONLY = {
    "Cambridge St & Lambert St / Fulkerson St": ("cambridge-lambert", "2024-04-09", "Walk"),
    "Cambridge St & Prospect St": ("cambridge-prospect", "2024-04-09", "Walk"),
    "Cambridge St & Warren St / Cardinal Medeiros Ave": ("cambridge-warren", "2024-04-10", "Walk"),
    "Cambridge St & Webster Ave / Columbia St": ("cambridge-webster", "2024-05-14", "Walk"),
    "Cambridge St & Windsor St": ("cambridge-windsor", "2024-05-14", "Walk"),
    "Kirkland St & Quincy St": ("kirkland-quincy", "2024-12-12", "Walk"),
}
# One day is a thinner basis than the City's repeated counts at the nine, and 2022 is further back.
LESS_SURE = {"2024": 1.25, "2022": 1.5}
TURN = {"Thru": "straight", "Right": "right", "Left": "left", "Bear Right": "bear right", "Bear Left": "bear left", "Hard Right": "sharp right", "Hard Left": "sharp left"}

# ---------------------------------------------------------------- hand counts

# The City counts 7:30 to 9:30 AM and 4:30 to 7 PM: quarter hours 30 to 37 and 66 to 75.
RUSH = {"am": slice(30, 38), "pm": slice(66, 76)}
CITY_SLOTS = [*range(30, 38), *range(66, 76)]
CITY_DAYS = {"2022-09-14": ["Massachusetts Ave & Somerville Ave", *(n for n in UNSENSED if "Monsignor" not in n)],
             "2023-09-19": ["Massachusetts Ave & Vassar St", "Cambridge St & Hampshire St"],
             "2024-09-17": ["Massachusetts Ave & Vassar St", "Cambridge St & Hampshire St", "Massachusetts Ave & Somerville Ave", *UNSENSED]}
FILL_DAY = "2024-09-17"  # the count behind the places with no sensor

# Which City cells match which sensor movements. "from W" means every movement that enters from the west.
# Cells are (street, directions of travel, turns); None means any.
MASS, INBOUND = "Massachusetts Ave", ["Southbound", "Southeastbound"]
MATCHES = [
    (["2023-09-19", "2024-09-17"], "Massachusetts Ave & Vassar St", [
        (VASSAR, "from W", [(MASS, ["Southbound"], None)]),
        (VASSAR, "from E", [(MASS, ["Northbound"], None)]),
        (VASSAR, "from S", [("Vassar St", ["Eastbound"], None)]),
        (VASSAR, "from N", [("Vassar St", ["Westbound"], None)])]),
    (["2023-09-19", "2024-09-17"], "Cambridge St & Hampshire St", [
        (SPRINGFIELD, "W>S", [("Hampshire St", INBOUND, ["Thru"]), ("Cambridge St", ["Eastbound"], ["Bear Right"])]),
        (SPRINGFIELD, "S>W", [("Hampshire St", ["Northwestbound"], ["Thru", "Bear Left"])]),
        (SPRINGFIELD, "W>E", [("Cambridge St", ["Eastbound"], ["Thru"])]),
        (SPRINGFIELD, "E>W", [("Cambridge St", ["Westbound"], ["Thru", "Bear Right"])]),
        (ANTRIM, "from N or W", [("Hampshire St", INBOUND, None), ("Cambridge St", ["Eastbound"], None)]),
        (ANTRIM, "E>N, E>W", [("Hampshire St", ["Northwestbound"], ["Thru", "Bear Left"]), ("Cambridge St", ["Westbound"], ["Thru", "Bear Right"])])]),
    (["2022-09-14", "2024-09-17"], "Massachusetts Ave & Somerville Ave", [
        (SOMERVILLE, "N>S, N>E", [(MASS, ["Southbound"], None), ("Left Turn Jughandle Mass. Ave. to Somerville Ave.", None, None)]),
        (SOMERVILLE, "S>N, E>N", [(MASS, ["Northbound"], ["Thru"]), ("Somerville Ave", ["Westbound"], ["Right"])])]),
]
# Bikes entering Hampshire at Portland on November 10, 2022, by quarter hour from 7 to 9:30 AM and 4 to 7:30 PM.
# https://www.cambridgema.gov/-/media/Files/Traffic/2023/hampshirest/Counts/hampshirestreetcountsnovember2023.pdf
HAMPSHIRE_DAY = "2022-11-10"
HAMPSHIRE_RUSH = {"am": slice(28, 38), "pm": slice(64, 78)}
HAMPSHIRE_COUNT = {
    "NW": [31, 39, 43, 57, 62, 105, 103, 98, 90, 79, 8, 9, 7, 9, 18, 13, 19, 9, 11, 17, 14, 12, 12, 10],
    "SE": [2, 0, 4, 3, 5, 10, 4, 9, 6, 4, 26, 35, 46, 56, 83, 93, 84, 65, 63, 58, 66, 40, 57, 30],
    "S": [2, 3, 1, 1, 2, 3, 6, 3, 5, 1, 2, 4, 6, 11, 10, 5, 9, 3, 12, 8, 10, 1, 6, 2],
    "N": [0, 1, 0, 3, 2, 1, 4, 5, 2, 1, 0, 2, 1, 4, 1, 2, 3, 5, 1, 2, 0, 3, 5, 0],
}
# Bikes in one hour (7:30 to 8:30 AM, 4:30 to 5:30 PM) at three corners, all directions.
# https://www.cambridgema.gov/-/media/files/cdd/zoningdevel/specialpermitsadvisory/sp410/sp410_appvol3a_20260626.pdf#page=142
ONE_HOUR = {"am": slice(30, 34), "pm": slice(66, 70)}
ONE_HOUR_COUNT = [  # sensor, morning, evening, date used, date counted
    ("Massachusetts Avenue and Alewife Brook Parkway", 174, 153, "2023-10-25", "2023-10-25"),
    ("Garden Street and Huron Avenue", 104, 74, "2024-10-22", "2024-10-22"),
    ("Concord Avenue and Blanchard Road", 28, 40, "2024-10-22", "2024-10-22")]

# ---------------------------------------------------------------- choices

BLOCKS = {"am": slice(28, 40), "mid": slice(40, 64), "pm": slice(64, 72)}  # 7 to 10, 10 to 4, 4 to 6
MIDDAY = slice(40, 62)
# Riding in each year compared with 2026. City counts rose 17% from 2022 to 2024 and healthy sensors 6%.
# Nobody has counted by hand since, so 2025 and 2026 are taken as equal to 2024.
YEAR = np.log([0.84, 0.90, 0.95, 1.0, 1.0, 1.0])
HEALTHY = 0.8  # faults only lose bikes, so months above the fitted level pull four times as hard as months below
# How far off an estimate may be, as the standard deviation of its logarithm, for a movement and a whole
# place. A: counted by hand on two dates. B: once. C: never. D: never, and little history. R: no sensor,
# one rush-hour count. C comes from hiding corners (--test); D is wider by judgment.
SIGMA = dict(A=0.20, B=0.30, C=0.48, D=0.58, R=0.32)
PLACE_SIGMA = dict(A=0.15, B=0.22, C=0.32, D=0.40, R=0.20)


def turn_sigma(bikes):
    """Spread of a single turn, from how much counts of that size changed between 2022 and 2024."""
    return 1.5 if bikes < 20 else 0.85 if bikes < 60 else 0.57 if bikes < 200 else 0.46


# ---------------------------------------------------------------- download

API = "https://data.cambridgema.gov/resource/"
LAST = "2026-12-28T00:00:00"  # universal time. Later sensor records are left out so a new download matches
OPPOSITE = {"Northbound": "Southbound", "Eastbound": "Westbound", "Northwestbound": "Southeastbound", "Northeastbound": "Southwestbound"}
OPPOSITE.update({b: a for a, b in OPPOSITE.items()})


def get(table, **query):
    """Rows of a City table as dictionaries."""
    args = ["curl", "-sf", "-m", "170", "-G", f"{API}{table}.csv"]
    for key, value in ({"limit": "200000"} | query).items():
        args += ["--data-urlencode", f"${key}={value}"]
    for _ in range(4):
        done = subprocess.run(args, capture_output=True, text=True)
        if not done.returncode and done.stdout.startswith('"'):
            return list(csv.DictReader(io.StringIO(done.stdout)))
    raise SystemExit(f"{table} did not answer")


def pieces():
    """Each month as spans of universal time with one offset from Cambridge time. Clocks change on two Sundays a year;
    one hour near midnight those nights is counted twice or missed, which does not matter because dark hours are rebuilt."""
    def sunday(year, month, nth):
        first = datetime.date(year, month, 1)
        return first + datetime.timedelta((6 - first.weekday()) % 7 + 7 * (nth - 1))

    for month in MONTHS:
        y, m = map(int, month.split("-"))
        spring, fall = sunday(y, 3, 2), sunday(y, 11, 1)
        start, end = datetime.date(y, m, 1), datetime.date(y + (m == 12), m % 12 + 1, 1)
        cuts = [start, *(c for c in (spring, fall) if start < c < end), end]
        for a, b in zip(cuts, cuts[1:]):
            offset = 4 if spring <= a < fall else 5
            yield month, offset, f"{a}T0{offset}:00:00", min(f"{b}T0{offset}:00:00", LAST)


def fetch_sensors(source):
    """Bikes by movement, weekday and quarter hour in Cambridge time; daytime cars; and the days each sensor worked."""
    movement = lambda r: r["entrance"] + ">" + r["exit"]
    bikes, cars, worked = {}, collections.Counter(), {}

    def one(job):
        (month, offset, start, end), kind = job
        when = f"timebin>='{start}' and timebin<'{end}'"
        if kind == "bikes":
            rows = get("jwtp-n65u", select="intersection,entrance,exit,date_extract_dow(timebin) as w,date_extract_hh(timebin) as h,date_extract_mm(timebin) as m,sum(qty) as q",
                       where=f"class='Bicycle' and {when}", group="intersection,entrance,exit,w,h,m")
        elif kind == "cars":
            rows = get("jwtp-n65u", select="intersection,entrance,exit,date_extract_hh(timebin) as h,sum(qty) as q", where=f"class='Light' and {when}", group="intersection,entrance,exit,h")
        else:
            rows = get("jwtp-n65u", select="intersection,entrance,date_trunc_ymd(timebin) as d,count(distinct timebin) as k", where=f"class='Light' and {when}", group="intersection,entrance,d")
        return month, offset, kind, rows

    with ThreadPoolExecutor(4) as pool:
        for month, offset, kind, rows in pool.map(one, [(p, kind) for p in pieces() for kind in ("bikes", "cars", "days")]):
            for r in rows:
                name = r["intersection"]
                if name not in SENSORS:
                    continue
                if kind == "bikes":
                    slot = ((int(r["w"]) - 1) * 96 + int(r["h"]) * 4 + int(r["m"]) // 15 - 4 * offset) % 672
                    bikes.setdefault(name, {}).setdefault(movement(r), {}).setdefault(month, [0] * 672)[slot] += int(r["q"])
                elif kind == "cars":
                    if 7 <= (int(r["h"]) - offset) % 24 < 18:
                        cars[name, movement(r), month] += int(r["q"])
                else:
                    day = name, r["d"][:10]
                    worked[day] = max(worked.get(day, 0), int(r["k"]))
    source["sensor_bikes"] = {s: {mv: dict(sorted(v.items())) for mv, v in sorted(bikes[s].items())} for s in sorted(bikes)}
    source["sensor_cars"] = {s: {mv: {m: cars[s, mv, m] for m in MONTHS if cars[s, mv, m]} for mv in source["sensor_bikes"][s]} for s in source["sensor_bikes"]}
    days = {s: {} for s in source["sensor_bikes"]}
    for (s, d), slots in sorted(worked.items()):
        if slots >= 20:  # a day counts when cars were recorded in at least 20 quarter hours
            days[s].setdefault(d[:7], [0] * 7)[datetime.date.fromisoformat(d).weekday()] += 1
    source["sensor_days"] = days


def fetch_count_days(source):
    """What the sensors recorded on the days people counted, used only by --test."""
    source["sensor_on_count_days"] = {}
    for d in ("2022-09-14", "2022-11-10", "2023-09-19", "2023-10-25", "2024-09-17", "2024-10-22"):
        offset, after = 5 if d == "2022-11-10" else 4, datetime.date.fromisoformat(d) + datetime.timedelta(1)
        rows = get("jwtp-n65u", select="intersection,entrance,exit,date_extract_hh(timebin) as h,date_extract_mm(timebin) as m,sum(qty) as q",
                   where=f"class='Bicycle' and timebin>='{d}T0{offset}:00:00' and timebin<'{after}T0{offset}:00:00'", group="intersection,entrance,exit,h,m")
        found = {}
        for r in rows:
            if r["intersection"] in SENSORS:
                slot = (int(r["h"]) * 4 + int(r["m"]) // 15 - 4 * offset) % 96
                found.setdefault(r["intersection"], {}).setdefault(r["entrance"] + ">" + r["exit"], [0] * 96)[slot] += int(r["q"])
        source["sensor_on_count_days"][d] = {s: dict(sorted(found[s].items())) for s in sorted(found)}


def fetch_city(source):
    """City counts in the quarter hours of CITY_SLOTS. Wrong-way riders are turned to the way they really rode."""
    source["city_counts"], source["city_places"] = {}, {}
    for d, names in CITY_DAYS.items():
        rows = get("ijm6-q7em", select="countlocation,latitude,longitude,time,street,trafficdirection,cyclistdirection,movementtype,sum(count) as n",
                   where=f"date='{d}T00:00:00.000' and movementtype!='Red Light Running' and count>0",
                   group="countlocation,latitude,longitude,time,street,trafficdirection,cyclistdirection,movementtype")
        found = {}
        for r in rows:
            name = r["countlocation"]
            if name not in names:
                continue
            if name in UNSENSED:
                source["city_places"][name] = [float(r["latitude"]), float(r["longitude"])]
            wrong = r["cyclistdirection"].startswith("Against")
            cell = r["street"], OPPOSITE[r["trafficdirection"]] if wrong else r["trafficdirection"], r["movementtype"]
            slot = int(r["time"][:2]) * 4 + int(r["time"][3:5]) // 15
            found.setdefault(name, {}).setdefault(cell, [0] * len(CITY_SLOTS))[CITY_SLOTS.index(slot)] += int(float(r["n"]))
        source["city_counts"][d] = {name: [[*cell, q] for cell, q in sorted(found[name].items())] for name in sorted(found)}
    source["city_places"] = dict(sorted(source["city_places"].items()))


def fetch_others(source, before):
    """Turns counted on one day at OTHERS and TEST_ONLY: [street, direction of travel, turn, bikes by counted quarter hour].
    Riders in crosswalks are left out of contractors' counts, which do not say what street they came from."""
    going = {"N": "Southbound", "E": "Westbound", "S": "Northbound", "W": "Eastbound"}
    source["other_places"] = {}
    city = {d: get("ijm6-q7em", select="countlocation,latitude,longitude,time,street,trafficdirection,cyclistdirection,movementtype,sum(count) as n",
                   where=f"date='{d}T00:00:00.000' and movementtype!='Red Light Running' and count>0",
                   group="countlocation,latitude,longitude,time,street,trafficdirection,cyclistdirection,movementtype")
            for d in sorted({date for _, date, kind in OTHERS.values() if kind == "City"})}
    for name, (slug, date, kind) in (OTHERS | TEST_ONLY).items():
        if kind == "PDF":  # read by hand from page 40 on of the file named at HAMPSHIRE_COUNT
            source["other_places"][name] = before["other_places"][name]
            continue
        cells = {}
        if kind == "City":
            rows, slots = [r for r in city[date] if r["countlocation"] == name], CITY_SLOTS
            at = [float(rows[0]["latitude"]), float(rows[0]["longitude"])]
            for r in rows:
                way = OPPOSITE[r["trafficdirection"]] if r["cyclistdirection"].startswith("Against") else r["trafficdirection"]
                slot = slots.index(int(r["time"][:2]) * 4 + int(r["time"][3:5]) // 15)
                cells.setdefault((r["street"], way, r["movementtype"]), [0] * len(slots))[slot] += int(float(r["n"]))
        else:
            study = json.loads((HERE.parent / f"walk/studies/{slug}.json").read_text())
            slots = [int(v["start"][:2]) * 4 + int(v["start"][3:]) // 15 for v in study["intervals"]]
            at = study_place(slug)
            for i, v in enumerate(study["intervals"]):
                for side, leg in v["legs"].items():
                    for turn, bikes in zip(("Right", "Thru", "Left"), leg["bikes"]):
                        if bikes:
                            street = study["approaches"][side].replace("Street", "St").replace("Avenue", "Ave")
                            cells.setdefault((street, going[side], turn), [0] * len(slots))[i] += bikes
        source["other_places"][name] = dict(at=at, slots=list(slots), cells=[[*cell, q] for cell, q in sorted(cells.items())])


def study_place(slug):
    """Latitude and longitude of a counted corner in Walk's list, which is in feet."""
    import pyproj
    slug = {"cambridge-prospect": "cambridge", "hampshire-prospect": "hampshire"}.get(slug, slug)
    row = re.search(rf'study\("{slug}", "[^"]+", ([\d.-]+), ([\d.-]+)', (HERE.parent / "viewer/traffic-studies.js").read_text())
    lng, lat = pyproj.Transformer.from_crs(2249, 4326, always_xy=True).transform(float(row[1]) + 761000, float(row[2]) + 2963000)
    return [round(lat, 6), round(lng, 6)]


def fetch_other_bikes(source):
    """The Broadway bike counter, Bluebikes starts, and how the days people counted compare with the same weekday that month."""
    counter = {}
    for y in range(2021, 2025):
        grid = [[[None] * 24 for _ in range(7)] for _ in range(12)]
        for r in get("q8v9-mcfg", select="date_extract_m(datetime) as mo,date_extract_dow(datetime) as w,date_extract_hh(datetime) as h,sum(total) as n,count(*) as c",
                     where=f"datetime>='{y}-01-01' and datetime<'{y + 1}-01-01'", group="mo,w,h"):
            grid[int(r["mo"]) - 1][(int(r["w"]) - 1) % 7][int(r["h"])] = [int(float(r["n"] or 0)), int(r["c"])]  # bikes, quarter hours
        counter[str(y)] = grid
    source["broadway_counter"] = counter
    # The City's Bluebikes table lost AM and PM before October 2025.
    starts = np.zeros((12, 7, 96), int)
    for a, b in (("2025-10-01", "2026-01-01"), ("2026-01-01", "2026-04-01"), ("2026-04-01", "2026-07-01"), ("2026-07-01", "2026-10-01")):
        for r in get("bdjh-g8un", select="date_extract_m(started_at) as mo,date_extract_dow(started_at) as w,date_extract_hh(started_at) as h,date_extract_mm(started_at) as m,count(*) as n",
                     where=f"started_at>='{a}' and started_at<'{b}'", group="mo,w,h,m"):
            starts[int(r["mo"]) - 1, (int(r["w"]) - 1) % 7, int(r["h"]) * 4 + int(r["m"]) // 15] += int(r["n"])
    source["bluebikes_starts"] = starts.tolist()
    alike = {}
    daily = {r["date"][:10]: int(float(r["n"])) for r in get("q8v9-mcfg", select="date,sum(total) as n", where="date>='2022-09-01' and date<'2023-12-01'", group="date")}
    for d in ("2022-09-14", "2022-11-10", "2023-09-19", "2023-10-25"):
        alike.setdefault(d, {})["counter"] = {k: n for k, n in sorted(daily.items()) if same_weekday(k, d)}
    for d in sorted({"2022-09-14", "2022-11-10", "2023-09-19", "2024-09-17", "2024-10-22"} | {date for _, date, _ in (OTHERS | TEST_ONLY).values()}):
        alike.setdefault(d, {})["bluebikes"] = bluebikes_days(d)
    source["days_alike"] = dict(sorted(alike.items()))


def same_weekday(a, b):
    return a[:7] == b[:7] and datetime.date.fromisoformat(a).weekday() == datetime.date.fromisoformat(b).weekday()


def bluebikes_days(date):
    """Bluebikes trips that started in Cambridge on each day of that month with the same weekday, from Bluebikes' own files."""
    url = f"https://s3.amazonaws.com/hubway-data/{date[:4]}{date[5:7]}-bluebikes-tripdata.zip"
    done = subprocess.run(["curl", "-sf", "-m", "300", url], capture_output=True)
    if done.returncode:
        raise SystemExit(url + " did not answer")
    archive, days = zipfile.ZipFile(io.BytesIO(done.stdout)), collections.Counter()
    name = next(n for n in archive.namelist() if n.endswith(".csv") and "__" not in n)
    for r in csv.DictReader(io.TextIOWrapper(archive.open(name))):
        day = (r.get("starttime") or r["started_at"])[:10]
        lat = float(r.get("start station latitude") or r.get("start_lat") or 0)
        lng = float(r.get("start station longitude") or r.get("start_lng") or 0)
        if 42.352 < lat < 42.405 and -71.16 < lng < -71.07 and same_weekday(day, date):
            days[day] += 1
    return dict(sorted(days.items()))


def fetch():
    source = {"about": "Totals behind counts.json.gz. Sensor bikes: 672 quarter hours of a week from Monday midnight, Cambridge time, summed over a month. "
                       "Sensor cars: 7 AM to 6 PM, summed over a month. See sanitize.py."}
    fetch_city(source)
    fetch_others(source, json.loads(gzip.decompress(SOURCE.read_bytes())))
    fetch_count_days(source)
    fetch_other_bikes(source)
    fetch_sensors(source)
    save(SOURCE, source)


def save(path, value):
    """Write compressed JSON without a time stamp, so the same numbers give the same file."""
    text = json.dumps(value, separators=(",", ":"), ensure_ascii=False).encode()
    packed = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=packed, compresslevel=9, mtime=0) as f:
        f.write(text)
    path.write_bytes(packed.getvalue())


# ---------------------------------------------------------------- the sensors' own record


def sun(month):
    """Sunrise and sunset in Cambridge on the 15th, in hours of clock time."""
    turn = 2 * math.pi / 365 * (datetime.date(2026, month, 15).timetuple().tm_yday - 0.5)
    lat = math.radians(42.375)
    late = 229.18 * (0.000075 + 0.001868 * math.cos(turn) - 0.032077 * math.sin(turn) - 0.014615 * math.cos(2 * turn) - 0.040849 * math.sin(2 * turn))
    tilt = 0.006918 - 0.399912 * math.cos(turn) + 0.070257 * math.sin(turn) - 0.006758 * math.cos(2 * turn) + 0.000907 * math.sin(2 * turn)
    half = math.degrees(math.acos(math.cos(math.radians(90.833)) / (math.cos(lat) * math.cos(tilt)) - math.tan(lat) * math.tan(tilt))) / 15
    noon = (720 + 4 * 71.11 - late) / 60 - (4 if 3 <= month <= 10 else 5)
    return noon - half, noon + half


SUN = [sun(m) for m in range(1, 13)]
LIGHT = np.array([[rise + 0.25 < h < fall - 0.25 for h in HOURS] for rise, fall in SUN])  # month, quarter hour


def smooth(a, times=1):
    for _ in range(times):
        a = (np.roll(a, 1, -1) + 2 * a + np.roll(a, -1, -1)) / 4
    return a


def days_in(year, month):
    """How many Mondays, Tuesdays and so on a month has."""
    found, day = np.zeros(7), datetime.date(year, month, 1)
    while day.month == month:
        found[day.weekday()] += 1
        day += datetime.timedelta(1)
    return found


class Sensors:
    """The average week at every sensor before scaling to hand counts."""

    def __init__(self, source):
        self.days = {s: {m: np.array(source["sensor_days"][s].get(m, [0] * 7), float) for m in MONTHS} for s in SENSORS}
        self.bikes = {s: {mv: {m: np.array(v, float).reshape(7, 96) for m, v in months.items()} for mv, months in source["sensor_bikes"][s].items()} for s in SENSORS}
        self.cars = source["sensor_cars"]
        self.counter = np.full((4, 12, 7, 24), np.nan)  # Broadway bike counter, bikes per hour
        for y, grid in enumerate(source["broadway_counter"].values()):
            for i, j, h in np.ndindex(12, 7, 24):
                if grid[i][j][h]:
                    bikes, quarters = grid[i][j][h]
                    self.counter[y, i, j, h] = bikes / max(1, quarters) * 4
        self.bluebikes = smooth(np.array([np.array(week) / days_in(2025 if i >= 9 else 2026, i + 1)[:, None] for i, week in enumerate(source["bluebikes_starts"])]), 2)
        self.typical = np.nanmean(self.counter, 0)
        self.after_dark = self.compare_counter()
        self.find_layouts()
        self.fit_levels()

    def compare_counter(self):
        """Broadway riders per Bluebikes trip in each hour, against midday."""
        out = np.zeros((12, 7, 24))
        for i in range(12):
            for part in (WEEKDAYS, WEEKEND):
                ours, theirs = self.typical[i, part].mean(0), self.bluebikes[i, part].mean(0).reshape(24, 4).sum(1)
                out[i, part] = (ours / ours[10:15].mean()) / (theirs / theirs[10:15].mean())
        return out

    def find_layouts(self):
        """A month is not compared when cars show the street worked differently: a movement that was busy then
        and nearly unused in 2026, or the reverse. Broadway at Third changed this way in 2025."""
        self.same_street = {}
        for s in SENSORS:
            for mv in self.bikes[s]:
                cars = {m: self.cars[s].get(mv, {}).get(m, 0) / max(1, self.days[s][m].sum()) for m in MONTHS}
                now = [cars[m] for m in MONTHS if m >= "2026-04" and self.days[s][m].sum() >= 8]
                now = np.median(now) if now else 0
                self.same_street[s, mv] = {m for m in MONTHS if not (now < 60 and cars[m] > 300) and not (now > 300 and cars[m] < 60)}

    def level(self, s, mv, month, block):
        """Weekday bikes a day in one block of hours, or nan when it was dark or the sensor was mostly off."""
        i, span = int(month[5:]) - 1, BLOCKS[block]
        light, days = LIGHT[i, span], self.days[s][month][WEEKDAYS].sum()
        if days < 8 or light.sum() < (8 if block == "am" else len(light)):
            return np.nan
        found = self.bikes[s][mv].get(month)
        return 0.0 if found is None else found[WEEKDAYS, span].sum() / days

    def fit_levels(self):
        """One healthy level for each movement and block, with a season they all share and the years in YEAR.
        Low months pull little, because faults only lose bikes. The Broadway counter helps set the season."""
        rows, self.index = [], {}
        for s in SENSORS:
            for mv in self.bikes[s]:
                for b, block in enumerate(BLOCKS):
                    seen = [(m, self.level(s, mv, m, block)) for m in MONTHS if m in self.same_street[s, mv]]
                    seen = [(m, x) for m, x in seen if not np.isnan(x)]
                    if len(seen) < 4 or (good := np.percentile([x for _, x in seen], 75)) < 8:
                        continue
                    k = self.index.setdefault((s, mv, block), len(self.index))
                    for m, x in seen:
                        rows.append((k, b * 12 + int(m[5:]) - 1, math.log(max(x, 0.02 * good)) - YEAR[int(m[:4]) - 2021], min(good, 150) ** 0.5, 0))
        for b, (block, span) in enumerate(BLOCKS.items()):
            k = self.index.setdefault(("counter", "", block), len(self.index))
            for y, i in np.ndindex(4, 12):
                x = self.counter[y, i, WEEKDAYS, span.start // 4:span.stop // 4].mean(0).sum()
                if not np.isnan(x):
                    rows.append((k, b * 12 + i, math.log(x), 12.0, 1))
        k, season, value, weight, counter = map(np.array, zip(*rows))
        n = len(self.index)
        # Two unknowns touch each row, so the least squares table can be added up directly.
        hold = np.diag(np.r_[np.full(n, 1e-3), np.full(36, 3.0)])
        x = np.r_[[np.percentile(value[k == j], 75) for j in range(n)], np.zeros(36)]
        for _ in range(60):
            miss = value - x[k] - x[n + season]
            w = weight * np.where(counter == 1, 1, np.where(miss > 0, HEALTHY, 1 - HEALTHY) * np.where(miss < -0.5, np.exp(-(np.abs(miss) - 0.5) * 3), 1))
            table = hold + np.diag(np.r_[np.bincount(k, w, n), np.bincount(season, w, 36)])
            np.add.at(table, (k, n + season), w)
            np.add.at(table, (n + season, k), w)
            new = np.linalg.solve(table, np.r_[np.bincount(k, w * value, n), np.bincount(season, w * value, 36)])
            if np.abs(new - x).max() < 1e-5:
                break
            x = new
        self.fitted, self.season = x[:n], x[n:].reshape(3, 12)
        # Health of a month: what the sensor recorded, against the healthy level for that month.
        self.health = {}
        for (s, mv, block) in self.index:
            if s != "counter":
                for m in MONTHS:
                    self.health[s, mv, block, m] = self.level(s, mv, m, block) / self.expected(s, mv, block, int(m[:4]) - 2021, int(m[5:]) - 1)
        # The 2026 level is the healthy one, moved toward the sensor's own 2026 months where those look healthy.
        self.now = {}
        for (s, mv, block) in self.index:
            if s != "counter":
                own = [h for m in MONTHS[-12:] if not np.isnan(h := self.health[s, mv, block, m])]
                own = np.percentile(own, 70) if own else 0
                self.now[s, mv, block] = own ** 0.6 if own >= 0.8 else 1.0

    def expected(self, s, mv, block, year, month):
        return math.exp(self.fitted[self.index[s, mv, block]] + YEAR[year] + self.season[list(BLOCKS).index(block), month])

    def average_week(self, s):
        """Movement to bikes by month, weekday and quarter hour in 2026. Dark hours are not right yet."""
        big = [mv for mv in self.bikes[s] if any((s, mv, block) in self.index for block in BLOCKS)]
        out, scales = {}, {}
        for mv in big:
            months = [m for m in self.bikes[s][mv] if self.days[s][m][WEEKDAYS].sum() >= 8 and m in self.same_street[s, mv]]
            health = []
            for m in months:
                known = [h for block in BLOCKS if not np.isnan(h := self.health.get((s, mv, block, m), np.nan))]
                health.append(min(1, max(0.02, np.mean(known))) ** 2 if known else 0.05)
            if not months:
                continue
            out[mv] = np.zeros((12, 7, 96))
            for i in range(12):
                shape = self.blend(s, mv, months, health, i)
                factors = []
                for block, span in BLOCKS.items():
                    light = LIGHT[i, span]
                    seen = shape[WEEKDAYS, span][:, light].sum() / 5
                    if (s, mv, block) not in self.index or light.mean() < 0.6 or seen <= 0:
                        factors.append(np.nan)
                        continue
                    want = self.expected(s, mv, block, 5, i) * self.now[s, mv, block]
                    factors.append(want / (seen if block == "am" else seen / light.mean()))
                rest = math.exp(np.nanmean(np.log(factors))) if not np.isnan(factors).all() else 1.0
                factors = np.clip([rest if np.isnan(f) else f for f in factors], 0.6, 60)
                scales.setdefault((mv.split(">")[0], i), []).append((shape.sum(), factors))
                out[mv][i] = shape * across_day(factors)
        # Movements too small to judge borrow the correction of the larger ones that enter from the same side.
        for mv in self.bikes[s]:
            if mv in big:
                continue
            months = [m for m in self.bikes[s][mv] if m >= "2022" and self.days[s][m][WEEKDAYS].sum() >= 8 and m in self.same_street[s, mv]]
            if not months:
                continue
            out[mv] = np.zeros((12, 7, 96))
            for i in range(12):
                near = scales.get((mv.split(">")[0], i)) or [x for (_, k), found in scales.items() if k == i for x in found]
                size = np.array([a for a, _ in near]) + 1e-9
                factors = np.clip(np.exp(size @ np.log([f for _, f in near]) / size.sum()), 0.6, 4)
                out[mv][i] = self.blend(s, mv, months, [0.3] * len(months), i) * across_day(factors)
        return out

    def blend(self, s, mv, months, health, i):
        """The week's shape in month i: healthy months nearby in the season count most, and dark months count for nothing in light hours."""
        top, bottom = np.zeros((7, 96)), np.zeros((7, 96))
        for m, good in zip(months, health):
            j = int(m[5:]) - 1
            apart = min(abs(j - i), 12 - abs(j - i))
            weight = good * math.exp(-apart / 1.3) * (1.6 if m >= "2025-07" else 1)
            weight = weight * (self.days[s][m] > 0)[:, None] * np.where(LIGHT[j] | ~LIGHT[i], 1, 1e-4)
            change = math.exp(YEAR[5] - YEAR[int(m[:4]) - 2021] + np.mean(self.season[:, i] - self.season[:, j]))
            top += weight * change * self.bikes[s][mv][m] / np.maximum(self.days[s][m], 1)[:, None]
            bottom += weight
        return smooth(top / np.maximum(bottom, 1e-12))

    def fill_dark(self, movements, counter=True):
        """Rebuild the hours from just before sunset to just after sunrise, in place.

        Each movement is followed as a ratio to Bluebikes, set to 1 at midday. A dark hour takes the ratio seen at
        that clock time in lighter months. Hours that are never light start from the last light one and fade to the
        general pattern, halfway between the shape of Bluebikes and that of the Broadway counter."""
        for week in movements.values():
            for part in (WEEKDAYS, WEEKEND):
                blue = self.bluebikes[:, part].mean(1)
                ours = week[:, part].mean(1)
                midday = ours[:, MIDDAY].mean(1) / blue[:, MIDDAY].mean(1)
                with np.errstate(divide="ignore", invalid="ignore"):
                    ratio = np.where(LIGHT & (midday > 0)[:, None], ours / blue / midday[:, None], np.nan)
                seen = ~np.isnan(ratio)
                enough = seen.sum(0) >= 2
                for i in range(12):
                    dark = np.flatnonzero(~LIGHT[i])
                    apart = np.minimum(abs(np.arange(12) - i), 12 - abs(np.arange(12) - i))
                    near = np.exp(-apart / 1.5)[:, None]
                    general = np.repeat(self.after_dark[i, part.start], 4) ** 0.5 if counter else np.ones(96)
                    use = general.copy()
                    if enough.any():
                        with np.errstate(divide="ignore", invalid="ignore"):
                            each = np.where(enough, np.nansum(near * ratio, 0) / (near * seen).sum(0), np.nan)
                        known = np.flatnonzero(enough)
                        for k in known:
                            use[k] = np.clip(np.nanmean(each[max(k - 1, 0):k + 2]), 0.1, 12)
                        first, last = known.min(), known.max()
                        morning = np.clip(np.mean(use[first:first + 4] / general[first:first + 4]), 0.15, 4)
                        evening = np.clip(np.mean(use[last - 3:last + 1] / general[last - 3:last + 1]), 0.15, 4)
                        for k in np.flatnonzero(~enough):
                            use[k] = general[k] * (evening ** math.exp(-(k - last) / 8) if k > last else morning ** math.exp(-(first - k) / 8))
                    level = week[i, part][:, MIDDAY].mean() / self.bluebikes[i, part][:, MIDDAY].mean()
                    week[i, part.start:part.stop, dark] = (level * use * self.bluebikes[i, part])[:, dark].T
        return movements


def across_day(factors):
    """Carry the morning, midday and evening factors across the day."""
    am, mid, pm = factors
    return np.interp(HOURS, [8.5, 10, 16, 17], [am, mid, mid, pm])


# ---------------------------------------------------------------- scaling to hand counts


def chosen(cells, wanted):
    """Quarter-hour bikes in the City count cells that fit any of the wanted (street, directions, turns)."""
    out = np.zeros(96)
    for street, way, turn, bikes in cells:
        if any(street == s and (ways is None or way in ways) and (turns is None or turn in turns) for s, ways, turns in wanted):
            out[CITY_SLOTS] += bikes
    return out


def hand_counts(source, sensors):
    """Every comparison between a sensor's movements and people counting, by rush hour."""
    found = []

    def add(date, sensor, movements, counted, spans):
        for part, span in spans.items():
            found.append(dict(date=date, sensor=sensor, movements=movements, part=part, span=span, hand=float(counted[span].sum())))

    def pick(sensor, words):
        if words.startswith("from "):
            return [mv for mv in sensors.bikes[sensor] if mv.split(">")[0] in words[5:].split(" or ")]
        return words.split(", ")

    for dates, place, pairs in MATCHES:
        for date in dates:
            for sensor, words, cells in pairs:
                add(date, sensor, pick(sensor, words), chosen(source["city_counts"][date][place], cells), RUSH)
    for side in HAMPSHIRE_COUNT:
        add(HAMPSHIRE_DAY, HAMPSHIRE, pick(HAMPSHIRE, "from " + side), contractor(side), HAMPSHIRE_RUSH)
    for sensor, am, pm, used, _ in ONE_HOUR_COUNT:
        counted = np.zeros(96)
        counted[ONE_HOUR["am"]], counted[ONE_HOUR["pm"]] = am / 4, pm / 4
        add(used, sensor, list(sensors.bikes[sensor]), counted, ONE_HOUR)
    return found


def contractor(side):
    out = np.zeros(96)
    out[HAMPSHIRE_RUSH["am"]], out[HAMPSHIRE_RUSH["pm"]] = HAMPSHIRE_COUNT[side][:10], HAMPSHIRE_COUNT[side][10:]
    return out


def day_factor(alike, date):
    """How busy a count day was, against the same weekday that month: Bluebikes and the Broadway counter, or the one there is."""
    ratios = [days[date] / np.mean(list(days.values())) for days in alike[date].values()]
    return float(np.prod(ratios) ** (1 / len(ratios)))


def predict(week, count):
    """What an estimate says for the hours and movements of a hand count."""
    date = datetime.date.fromisoformat(count["date"])
    bikes = sum(week[mv][date.month - 1, date.weekday(), count["span"]].sum() for mv in count["movements"] if mv in week)
    return bikes * math.exp(YEAR[date.year - 2021] - YEAR[5])


class Scale:
    """How much to raise each movement, from people's counts where there are any."""

    def __init__(self, source, sensors):
        self.sensors = sensors
        self.base = {s: sensors.average_week(s) for s in SENSORS}
        self.busy = {s: sum(v[8, WEEKDAYS, 24:80].sum() for v in week.values()) / 5 for s, week in self.base.items()}  # September weekday, 6 AM to 8 PM
        self.factor = {d: day_factor(source["days_alike"], d) for d in source["days_alike"]}
        self.counts = hand_counts(source, sensors)
        healthy = {s: self.dark({mv: v.copy() for mv, v in self.base[s].items()}) for s in {c["sensor"] for c in self.counts}}
        for c in self.counts:
            c["typical"] = c["hand"] / self.factor[c["date"]]
            c["healthy"] = predict(healthy[c["sensor"]], c)
            c["gap"] = math.log(max(c["typical"], 1) / c["healthy"])
        self.counted = sorted(healthy)

    def dark(self, week):
        return self.sensors.fill_dark(week)

    def corner(self, s):
        """Hand counts over the healthy sensor level for a whole corner, as a logarithm."""
        mine = [c for c in self.counts if c["sensor"] == s]
        return math.log(sum(c["typical"] for c in mine) / sum(c["healthy"] for c in mine))

    def guess(self, s, hide=None):
        """The raise for a corner nobody counted, from how busy it is. Inman Square's two sensors count as one corner."""
        known = [a for a in self.counted if a != hide and not (hide in INMAN and a in INMAN)]
        x = np.array([[1, math.log(self.busy[a] / 1500)] for a in known])
        y = np.array([self.corner(a) for a in known])
        w = np.array([0.5 if a in INMAN else 1 for a in known])
        line = np.linalg.solve(x.T @ (x * w[:, None]) + np.diag([0.3, 1.0]), x.T @ (w * y))
        return float(np.clip(line @ [1, math.log(self.busy[s] / 1500)], -0.1, 0.7))

    def raises(self, s, hide_corner=None, hide_date=None):
        """Movement to its morning and evening raise. Counts pull harder the more riders they saw."""
        start, out = self.guess(s, hide_corner), {}
        for mv in self.sensors.bikes[s]:
            out[mv] = []
            for part in ("am", "pm"):
                mine = [c for c in self.counts if c["sensor"] == s and mv in c["movements"] and c["part"] == part and s != hide_corner and c["date"] != hide_date]
                trust = [1 / (0.15 ** 2 + 1 / max(c["typical"], 1) + 1 / max(c["healthy"], 1)) for c in mine]
                hold = 1 / 0.35 ** 2
                out[mv].append((hold * start + sum(t * c["gap"] for t, c in zip(trust, mine))) / (hold + sum(trust)))
        return out

    def estimate(self, s, raises):
        week = {}
        for mv, base in self.base[s].items():
            am, pm = raises[mv]
            week[mv] = base * np.exp(np.interp(HOURS, [9, 12, 15, 17], [am, (am + pm) / 2, (am + pm) / 2, pm]))
        return self.dark(week)

    def grade(self, s, mv=None):
        dates = {c["date"] for c in self.counts if c["sensor"] == s and (mv is None or mv in c["movements"])}
        return "D" if s in NEW_SENSORS else "A" if len(dates) > 1 else "B" if dates else "C"


# ---------------------------------------------------------------- places with no sensor


def rush(week):
    """Morning and evening bikes in the City's hours on a September Tuesday."""
    return week[8, 1, RUSH["am"]].sum(), week[8, 1, RUSH["pm"]].sum()


def average_curve(totals, hide=None):
    """All sensors' average week by month, per bike counted in the City's hours on a September Tuesday."""
    return np.mean([week / sum(rush(week)) for s, week in totals.items() if s != hide], 0)


def spread(curve, am, pm):
    """Fill in the year from a morning and an evening count in the City's hours on a September Tuesday."""
    curve_am, curve_pm = rush(curve)
    return stretch(curve, am / curve_am, pm / curve_pm, (am + pm) / (curve_am + curve_pm))


def stretch(curve, am, pm, both, midday=None):
    """Scale the average curve. Weekdays follow each rush separately, joined across midday and fading to the
    all-day scale at night. Weekends use the all-day scale."""
    scale = np.interp(HOURS, [9.5, 13, 16.5], [am, (am + pm) / 2 if midday is None else midday, pm])
    scale = np.where(HOURS > 19, both + (pm - both) * np.exp(-(HOURS - 19) / 2), scale)
    scale = np.where(HOURS < 6.5, both + (am - both) * np.exp(-(6.5 - HOURS) / 2), scale)
    out = curve * scale
    out[:, WEEKEND] = curve[:, WEEKEND] * both
    return out


def spread_day(curve, date, slots, bikes):
    """Fill in the year from one day's count, whatever month, weekday and hours it covers."""
    day, slots, bikes = datetime.date.fromisoformat(date), np.array(slots), np.asarray(bikes, float)
    usual = curve[day.month - 1, day.weekday(), slots] * math.exp(YEAR[day.year - 2021] - YEAR[5])
    share = lambda part: bikes[part].sum() / usual[part].sum()
    midday = (slots >= 40) & (slots < 64)
    return stretch(curve, share(slots < 40), share(slots >= 64), share(slots >= 0), share(midday) if midday.any() else None)


def fill_in(source, curve, factor, city_name):
    """The movements of a place with no sensor: two main directions, then every other turn the City counted."""
    _, _, ways = UNSENSED[city_name]
    cells = [c for c in source["city_counts"][FILL_DAY][city_name] if sum(c[3])]
    main = [[c for c in cells if c[0] in streets and c[1] in headings and c[2] in turns] for _, streets, headings, turns in ways]
    parts = [dict(code=f"way{j + 1}", label=ways[j][0], grade="R", sigma=SIGMA["R"], city=main[j]) for j in (0, 1)]
    others = sorted((c for c in cells if c not in main[0] + main[1]), key=lambda c: (-sum(c[3]), c[:3]))
    parts += [one_turn(cell, f"t{j + 1}") for j, cell in enumerate(others)]
    for p in parts:
        counted = np.sum([c[3] for c in p["city"]], 0) / factor
        p["week"] = spread(curve, counted[:8].sum(), counted[8:].sum())
        p["city"] = [c[:3] for c in p["city"]]
    return parts


def one_turn(cell, code):
    street, heading, turn, bikes = cell
    for long, short in (("Massachusetts", "Mass"), ("Monsignor OBrien", "O’Brien"), ("Memorial Drive", "Memorial Dr"), ("John F Kennedy", "JFK"), (" Road", " Rd"), ("Parkway", "Pkwy")):
        street = street.replace(long, short)
    origin = f"{street} {heading.lower()}"
    return {"code": code, "from": origin, "to": TURN[turn], "label": f"{origin}, {TURN[turn]}",
            "grade": "T" if sum(bikes) < 20 else "R", "sigma": turn_sigma(sum(bikes)), "city": [cell]}


def fill_in_other(place, date, curve, factor):
    """The turns at a place counted on one day. The two busiest are as sure as a main direction."""
    cells = sorted(place["cells"], key=lambda c: (-sum(c[3]), c[:3]))
    parts = [one_turn(cell, f"t{j + 1}") for j, cell in enumerate(cells)]
    for j, p in enumerate(parts):
        p["sigma"] = round((SIGMA["R"] if j < 2 and p["grade"] == "R" else p["sigma"]) * LESS_SURE[date[:4]], 3)
        p["week"] = spread_day(curve, date, place["slots"], np.array(p["city"][0][3]) / factor)
        p["city"] = [p["city"][0][:3]]
    return parts


# ---------------------------------------------------------------- output


def whole(week):
    """A year of twentieths of a bike. Rounding is carried along each day, so daily totals stay right."""
    out = []
    for day in week.reshape(84, 96):
        so_far = np.floor(np.cumsum(day) * UNIT + 0.5)
        out += np.diff(np.r_[0, so_far]).astype(int).tolist()
    return out


def movement(week, code, label, grade, sigma, origin="", to="", city=None):
    row = {"code": code, "from": origin, "to": to, "label": label, "grade": grade, "sigma": sigma}
    if city:
        row["city"] = city
    return row | {"v": whole(week)}


def estimate(source):
    sensors = Sensors(source)
    scale = Scale(source, sensors)
    return scale, {s: scale.estimate(s, scale.raises(s)) for s in SENSORS}


def output(source, scale, weeks):
    with open(HERE.parent / "sources/Miovision-intersections-2026-12-25.csv") as f:
        where = {r["name"]: (float(r["latitude"]), float(r["longitude"])) for r in csv.DictReader(f)}
    places = []

    def place(name, slug, at, sensor, grade, movements, less_sure=1):
        places.append(dict(name=name, slug=slug, lat=round(at[0], 6), lng=round(at[1], 6), sensor=sensor, grade=grade, sigma=round(PLACE_SIGMA[grade] * less_sure, 3), movements=movements))

    for s, (slug, streets) in SENSORS.items():
        rows = []
        for mv, week in sorted(weeks[s].items(), key=lambda item: -item[1].sum()):
            origin, to = (f"{streets[side]} ({SIDES[side]})" for side in mv.split(">"))
            grade = scale.grade(s, mv)
            rows.append(movement(week, mv, f"{origin} to {to}", grade, SIGMA[grade], origin, to))
        place(s, slug, where[s], True, scale.grade(s), rows)
    curve = average_curve({s: sum(week.values()) for s, week in weeks.items()})
    as_rows = lambda parts: [movement(p["week"], p["code"], p["label"], p["grade"], p["sigma"], p.get("from", ""), p.get("to", ""), p["city"]) for p in parts]
    for city_name, (name, slug, _) in UNSENSED.items():
        place(name, slug, source["city_places"][city_name], False, "R", as_rows(fill_in(source, curve, scale.factor[FILL_DAY], city_name)))
    for name, (slug, date, _) in OTHERS.items():
        other = source["other_places"][name]
        place(name, slug, other["at"], False, "R", as_rows(fill_in_other(other, date, curve, scale.factor[date])), LESS_SURE[date[:4]])
    return dict(about="sensor_sanitized: estimated bikes at 45 Cambridge places for every 15 minutes of an average week in each month of 2026. Estimates, not measurements. See sanitize.py.",
                unit=UNIT, months=MONTHS[-12:], days=WEEK, sunrise_sunset=[[round(rise, 2), round(fall, 2)] for rise, fall in SUN], places=places)


# ---------------------------------------------------------------- tests


def recorded(source, count):
    """What the sensor itself recorded during a hand count."""
    date = next((real for s, _, _, used, real in ONE_HOUR_COUNT if (s, used) == (count["sensor"], count["date"])), count["date"])
    seen = source["sensor_on_count_days"][date].get(count["sensor"], {})
    return sum(sum(seen[mv][count["span"]]) for mv in count["movements"] if mv in seen)


def score(name, rows):
    """rows: riders counted, and the estimate for them. Riders weigh the average."""
    hand, guess = np.array(rows).T
    guess = np.maximum(guess, 1)
    off = np.abs(np.log(guess / hand))
    miss = math.exp((hand * off).sum() / hand.sum()) - 1
    close = (hand * (np.abs(guess / hand - 1) <= 0.25)).sum() / hand.sum()
    print(f"  {name:28} {guess.sum() / hand.sum():4.0%} of the count, typical miss {miss:4.0%}, within 25% for {close:.0%} of riders")


def root_mean_square(values):
    return float(np.sqrt(np.mean(np.square(values))))


def test_scaling(source, scale):
    counts = scale.counts
    for c in counts:
        c["raw"] = recorded(source, c) / scale.factor[c["date"]]
        week = scale.estimate(c["sensor"], scale.raises(c["sensor"], hide_corner=c["sensor"])) if "week" not in c else c["week"]
        for other in counts:
            if other["sensor"] == c["sensor"]:
                other["week"] = week
        c["hidden"] = predict(week, c)
    print("Hide a corner's hand counts:")
    for s in scale.counted:
        mine = [c for c in counts if c["sensor"] == s]
        total = sum(c["typical"] for c in mine)
        print(f"  {s:48} raw {sum(c['raw'] for c in mine) / total:.2f}  estimate {sum(c['hidden'] for c in mine) / total:.2f}")
    for name, key in (("raw sensor", "raw"), ("healthy level only", "healthy"), ("estimate, corner hidden", "hidden")):
        score(name, [(c["typical"], c[key]) for c in counts])
    off = [math.log(c["hidden"] / c["typical"]) for c in counts if c["typical"] >= 60]
    whole_corner = [math.log(sum(c["hidden"] for c in counts if c["sensor"] == s) / sum(c["typical"] for c in counts if c["sensor"] == s)) for s in scale.counted]
    print(f"  spread behind grade C: movement {root_mean_square(off):.2f}, place {root_mean_square(whole_corner):.2f}; {np.mean(np.abs(off) <= 1.28 * SIGMA['C']):.0%} of groups inside the C range")
    print("Hide one date at corners counted twice:")
    rows = []
    for date in CITY_DAYS:
        for s in scale.counted:
            mine = [c for c in counts if c["sensor"] == s and c["date"] == date]
            if mine and any(c["sensor"] == s and c["date"] != date for c in counts):
                week = scale.estimate(s, scale.raises(s, hide_date=date))
                rows += [(c["typical"], c["raw"], predict(week, c)) for c in mine]
    score("raw sensor", [(a, b) for a, b, _ in rows])
    score("estimate, date hidden", [(a, c) for a, _, c in rows])


def test_dark(source, scale):
    evening = slice(68, 78)  # 5 to 7:30 PM. Sunset was at 4:25
    morning_only = {mv: [am, am] for mv, (am, _) in scale.raises(HAMPSHIRE).items()}
    guess = sum(week[10, 3, evening].sum() for week in scale.estimate(HAMPSHIRE, morning_only).values()) * math.exp(YEAR[1] - YEAR[5])
    hand = sum(contractor(side)[evening].sum() for side in HAMPSHIRE_COUNT)
    seen = sum(sum(q[evening]) for q in source["sensor_on_count_days"][HAMPSHIRE_DAY][HAMPSHIRE].values())
    print(f"Hampshire at Portland after dark, {HAMPSHIRE_DAY}, scaled from the morning only:")
    print(f"  counted {hand:.0f} (typical day {hand / scale.factor[HAMPSHIRE_DAY]:.0f}), raw {seen}, estimate {guess:.0f}")
    print("Broadway counter's dark evenings rebuilt from Bluebikes alone, against the real ones, by month:")
    real = np.repeat(scale.sensors.typical / 4, 4, 2)
    rebuilt = scale.sensors.fill_dark({"counter": real.copy()}, counter=False)["counter"]
    for name, part in (("weekday", WEEKDAYS), ("weekend", WEEKEND)):
        late = [~LIGHT[i] & (np.arange(96) >= 60) for i in range(12)]
        print(f"  {name}", " ".join(f"{rebuilt[i, part][:, late[i]].sum() / real[i, part][:, late[i]].sum():.2f}" for i in range(12)))


def test_fill_in(source, scale, weeks):
    print("Hide everything but rush hour at each sensor, and fill in the rest from the others (typical miss):")
    totals = {s: sum(week.values()) for s, week in weeks.items()}
    parts = {"September Tuesday": lambda w: w[8, 1], "weekdays, all year": lambda w: w[:, WEEKDAYS], "weekends, all year": lambda w: w[:, WEEKEND]}
    for name, groups in (("whole places", {s: [totals[s]] for s in SENSORS}), ("single movements", weeks)):
        off = {p: [] for p in parts}
        for s in SENSORS:
            curve = average_curve(totals, hide=s)
            for week in groups[s].values() if name == "single movements" else groups[s]:
                if sum(rush(week)) >= 20:
                    guess = spread(curve, *rush(week))
                    for p, part in parts.items():
                        off[p].append(math.log(part(guess).sum() / part(week).sum()))
        print(f"  {name:17}", ", ".join(f"{p} {root_mean_square(v):.2f}" for p, v in off.items()))
    real = scale.sensors.typical  # bikes per hour
    am, pm = real[8, 1, 8] + (real[8, 1, 7] + real[8, 1, 9]) / 2, real[8, 1, 17] + real[8, 1, 18] + real[8, 1, 16] / 2
    guess = spread(average_curve(totals), am, pm)
    for name, part in (("weekday", WEEKDAYS), ("weekend", WEEKEND)):
        print(f"  Broadway counter, {name}, filled in against real", " ".join(f"{guess[i, part].sum() / real[i, part].sum():.2f}" for i in range(12)))
    print("How repeatable is one City count? 2022 against 2024, after the day and the year (typical miss):")
    before = {n: {tuple(c[:3]): sum(c[3]) / scale.factor["2022-09-14"] / math.exp(YEAR[1]) for c in cells} for n, cells in source["city_counts"]["2022-09-14"].items() if n in UNSENSED}
    after = {n: {tuple(c[:3]): sum(c[3]) / scale.factor[FILL_DAY] for c in source["city_counts"][FILL_DAY][n]} for n in before}
    print(f"  whole place {root_mean_square([math.log(sum(after[n].values()) / sum(before[n].values())) for n in before]):.2f}")
    # Turns, at four places whose street names stayed the same. Cedar St is left out: its mix of turns changed too much to be chance.
    pairs = [(b, before[n].get(cell, 0)) for n in before if n.startswith(("Concord Ave & Garden", "Massachusetts Ave & Mem", "Memorial Dr", "Bow")) for cell, b in after[n].items()]
    for low, high in ((1, 5), (5, 20), (20, 60), (60, 200), (200, 5000)):
        off = [math.log((a + 0.5) / (b + 0.5)) for b, a in pairs if low <= b < high]
        print(f"  turns with {low} to {high} bikes: {root_mean_square(off):.2f} ({len(off)})")


def main():
    if "--fetch" in sys.argv:
        fetch()
    source = json.loads(gzip.decompress(SOURCE.read_bytes()))
    scale, weeks = estimate(source)
    if "--test" in sys.argv:
        test_scaling(source, scale)
        test_dark(source, scale)
        return test_fill_in(source, scale, weeks)
    result = output(source, scale, weeks)
    save(OUTPUT, result)
    print(len(result["places"]), "places,", sum(len(p["movements"]) for p in result["places"]), "movements,", OUTPUT.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
