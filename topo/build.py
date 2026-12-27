"""Pack the map history viewer and the GeoJSON download. Standard library only, no network access."""
import argparse
import csv
import gzip
import json
from math import atan, atan2, cos, degrees, log, pi, radians, sin, sqrt, tan
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DATES = ("1943", "1949", "1956", "1970", "1978")
FOOT = 1200 / 3937


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def table(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def packed(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def degrees_from_grid():
    """Inverse Lambert projection for EPSG:2249 on the GRS 80 ellipsoid. Returns NAD 83 degrees."""
    a, f = 6378137, 1 / 298.257222101
    e = sqrt(2 * f - f * f)
    lat0, lat1, lat2, lon0 = (radians(d) for d in (41, 41 + 43 / 60, 42 + 41 / 60, -71.5))
    m = lambda p: cos(p) / sqrt(1 - (e * sin(p)) ** 2)
    t = lambda p: tan(pi / 4 - p / 2) / ((1 - e * sin(p)) / (1 + e * sin(p))) ** (e / 2)
    n = (log(m(lat1)) - log(m(lat2))) / (log(t(lat1)) - log(t(lat2)))
    scale = a * m(lat1) / (n * t(lat1) ** n)
    r0 = scale * t(lat0) ** n

    def convert(x, y):
        east, north = (761000 + x / 10) * FOOT - 200000, (2963000 + y / 10) * FOOT - 750000
        r = sqrt(east ** 2 + (r0 - north) ** 2)
        ts = (r / scale) ** (1 / n)
        p = pi / 2 - 2 * atan(ts)
        for _ in range(6):
            p = pi / 2 - 2 * atan(ts * ((1 - e * sin(p)) / (1 + e * sin(p))) ** (e / 2))
        return round(degrees(lon0 + atan2(east, r0 - north) / n), 7), round(degrees(p), 7)
    return convert


def build():
    source = read("outlines.json")["buildings"]
    matches = {r["id"]: r for r in table(HERE / "matches.csv")}
    ids = [r[0] for d in DATES for r in source[d]]
    if len(ids) != len(set(ids)) or set(ids) != set(matches):
        raise ValueError("matches.csv does not fit outlines.json. Run topo/match.py.")
    records = {int(r["building_row"]): r for r in table(ROOT / "data/building-dates.csv")}
    sites = packed(ROOT / "walk/sites.dat")
    rows = {b[4]: b[0] for b in sites["B"] if b[2] == "BLDG"}
    leads = {}
    for r in table(HERE / "year-leads.csv"):
        for name in r["map_buildings"].split("|"):
            leads[name] = int(r["assessed_year_built"])

    buildings, features, today = {}, [], {}
    lonlat = degrees_from_grid()
    for d in DATES:
        buildings[d] = []
        for name, symbol, outline, area, rings in source[d]:
            m = matches[name]
            row = int(m["building_row"] or 0)
            if row:
                if rows.get(row) != m["building_id"]:
                    raise ValueError(f"{name}: footprint row {row} has a different building ID")
                r = records[row]
                today[row] = [m["building_id"], r["assessed_year_built"], r["inspect"].partition("#")[2]]
            same = [m[f"same_{k}"] for k in DATES if m[f"same_{k}"] and k != d]
            buildings[d].append([name, symbol, area, m["today"], row, same, leads.get(name, 0), rings])
            coordinates = []
            for ring in rings:
                points = [lonlat(x, y) for x, y in zip(ring[::2], ring[1::2])]
                coordinates.append(points + points[:1])
            features.append({"type": "Feature", "id": name, "properties": {
                "map_date": d, "symbol": symbol, "outline": outline, "area_sq_m": area, "today": m["today"],
                "building_row": row or None, "building_id": m["building_id"] or None,
                "same_on_other_dates": same}, "geometry": {"type": "Polygon", "coordinates": coordinates}})

    atlas = json.loads((ROOT / "grid/index.json").read_text(encoding="utf-8"))
    water = [r[8] for r in packed(ROOT / "grid/surface.json.gz")["rows"] if r[0] == "river"]
    streets = [[r[3], r[8]] for r in packed(ROOT / "grid/core.json.gz")["rows"] if r[0] == "street"]
    data = {
        **{k: read("dates.json")[k] for k in ("checked", "scan_grid", "dates")},
        "outline": atlas["outline"], "water": water, "streets": streets,
        "buildings": buildings, "today": today, "filled": read("filled.json")["land"],
        "places": [[r["place"], r["kind"], r["map_date"], r["printed_name"], int(r["east"]), int(r["north"])]
                   for r in table(HERE / "places.csv")],
        "footprints": [[b[4], b[3]] for b in sites["B"] if b[2] == "BLDG"],
    }
    collection = {"type": "FeatureCollection", "name": "Buildings on USGS maps of Cambridge, 1943-1978",
                  "features": features}
    dense = {"ensure_ascii": False, "separators": (",", ":")}
    print(f"{len(features):,} drawn buildings, {len(data['places'])} printed names, {len(today):,} footprints matched")
    return json.dumps(data, **dense).encode(), json.dumps(collection, **dense).encode() + b"\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with the published files")
    viewer, download = build()
    if parser.parse_args().check:
        if (gzip.decompress((HERE / "map.json.gz").read_bytes()) != viewer
                or (HERE / "buildings.geojson").read_bytes() != download):
            raise SystemExit("Map history is stale. Run python3 topo/build.py.")
        print("Map history matches its sources.")
    else:
        (HERE / "map.json.gz").write_bytes(gzip.compress(viewer, compresslevel=9, mtime=0))
        (HERE / "buildings.geojson").write_bytes(download)
