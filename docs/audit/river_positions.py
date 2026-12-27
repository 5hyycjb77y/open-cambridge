"""Test the station-based matches independently of the printed sewer names."""
import csv
from pathlib import Path

HERE = Path(__file__).resolve().parent


def table(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def require(condition, key):
    if not condition:
        raise ValueError(f"Review River Street location {key}")


def key(row):
    return row["control_page"], row["tangent"]


def xy(row, prefix):
    return complex(float(row[prefix+"_easting_ft"]), float(row[prefix+"_northing_ft"]))


def pixel(row, prefix):
    # Raster y grows down the page, northing grows up.
    return complex(float(row[prefix+"_x_px"]), -float(row[prefix+"_y_px"]))


def on_line(base, row):
    a, b = float(base["start_station_ft"]), float(base["end_station_ft"])
    start, end = xy(base, "start"), xy(base, "end")
    direction = (end-start)/(b-a)
    require(abs(abs(direction)-1) < .001, key(base))
    if "right_ft" in row:
        station = float(row["station_ft"])
        require(a <= station <= b, row["printed_id"])
        return start + direction*complex(station-a, -float(row["right_ft"]))
    first, last = float(row["first_station_ft"]), float(row["last_station_ft"])
    require(a-.01 <= first < last <= b+.01, key(base))
    fraction = (pixel(row, "manhole")-pixel(row, "first"))/(pixel(row, "last")-pixel(row, "first"))
    return start + direction*(first-a + fraction*(last-first))


def validate(holes, readings):
    bases = {key(row): row for row in table("river-baselines.csv")}
    locations = {oid: complex(761000+x/10, 2963000+y/10)
                 for oid, r in holes.items() if r[3].startswith(("Sanitary", "Combined"))
                 for x, y in r[8][:1]}
    for filename, status, prefix in (("river-positions.csv", "existing", "river_"),
                                     ("river-earlier-positions.csv", "existing", "earlier-"),
                                     ("river-markup-positions.csv", "markup", "river_")):
        observed = set()
        largest = 0
        for r in table(filename):
            oid, label = int(r["manhole_oid"]), r["printed_id"]
            plan = on_line(bases[key(r)], r)
            require(abs(plan-xy(r, "plan")) < .09, label)
            require(abs(locations[oid]-xy(r, "gis")) < .01, label)
            candidates = sorted((abs(p-plan), i) for i, p in locations.items())
            (sep, nearest), (other, runner) = candidates[:2]
            require(oid == nearest and sep < 3 and other > 5, (label, sep, nearest, other))
            require(abs(sep-float(r["separation_ft"])) < .06, label)
            require(holes[oid][3].endswith(" · "+r.get("gis_id", label)), label)
            if status == "markup":
                require(runner == int(r["next_closest_live_wastewater_oid"]), label)
                require(abs(other-float(r["next_separation_ft"])) < .06, label)
            observed.add((oid, label))
            largest = max(largest, sep)
        expected = {(int(r["manhole_oid"]), r["printed_id"]) for r in readings
                    if r["source_key"].startswith(prefix) and r["plan_status"] == status}
        require(observed == expected, observed ^ expected)
        print(filename, len(observed), "station checks, maximum offset %.1f ft" % largest)
