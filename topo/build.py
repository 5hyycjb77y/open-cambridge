"""Pack the map history viewer and the GeoJSON download. Standard library only, no network access."""
import argparse
import csv
import gzip
import hashlib
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from parking.build import inverse  # noqa: E402

DATES = ("1943", "1949", "1956", "1970", "1978")
FOOT = 1200 / 3937


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def table(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def packed(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def degrees(x, y):
    """Project grid, in tenths of a foot, to NAD 83 longitude and latitude."""
    return tuple(round(v, 7) for v in inverse(761000 + x / 10, 2963000 + y / 10))


def all_maps():
    """The USGS dates and the maps from other sources, oldest first."""
    others = []
    for m in read("other-maps.json")["maps"]:
        m = dict(m)
        if "service" not in m:
            fit = read(f"fits/{m['key']}.json")
            m["grid"] = fit["grid"]
            # A map too large for this repository is kept on another site.
            file = fit.get("hosted") or {"url": f"scans/{m['key']}.tif"}
            sha256 = file.get("sha256") or hashlib.sha256((HERE / file["url"]).read_bytes()).hexdigest()
            # The version keeps a browser from mixing tiles of an old file with a new one.
            m["file"] = f"{file['url']}?v={sha256[:8]}"
        others.append(m)
    return sorted(read("dates.json")["dates"] + others, key=lambda d: d["key"])


def saved_maps():
    """The fitted scans for the parcel map, which does not load map.json.gz."""
    rows = {m["key"]: {k: m[k] for k in ("label", "kind", "credit", "file", "grid")} for m in all_maps() if "grid" in m}
    return ("// Made by topo/build.py from other-maps.json and fits/. Do not edit.\nexport default "
            + json.dumps(rows, ensure_ascii=False, indent=1) + ";\n").encode()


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
    for d in DATES:
        buildings[d] = []
        for name, symbol, outline, _, rings in source[d]:
            m = matches[name]
            # Use the area of the stored rings for every export. The tracing
            # file can report a slightly different area.
            area = int(m["area_sq_m"])
            row = int(m["building_row"] or 0)
            if row:
                if records[row]["building_id"] != m["building_id"] or rows.get(row) != m["building_id"]:
                    raise ValueError(f"{name}: footprint row {row} has a different building ID")
                r = records[row]
                today[row] = [m["building_id"], r["assessed_year_built"], r["inspect"].partition("#")[2]]
            same = [m[f"same_{k}"] for k in DATES if m[f"same_{k}"] and k != d]
            buildings[d].append([name, symbol, area, m["today"], row, same, leads.get(name, 0), rings])
            coordinates = []
            for ring in rings:
                points = [degrees(x, y) for x, y in zip(ring[::2], ring[1::2])]
                coordinates.append(points + points[:1])
            features.append({"type": "Feature", "id": name, "properties": {
                "map_date": d, "symbol": symbol, "outline": outline, "area_sq_m": area, "today": m["today"],
                "building_row": row or None, "building_id": m["building_id"] or None,
                "same_on_other_dates": same}, "geometry": {"type": "Polygon", "coordinates": coordinates}})

    atlas = json.loads((ROOT / "grid/index.json").read_text(encoding="utf-8"))
    water = [r[8] for r in packed(ROOT / "grid/surface.json.gz")["rows"] if r[0] == "river"]
    streets = [[r[3], r[8]] for r in packed(ROOT / "grid/core.json.gz")["rows"] if r[0] == "street"]
    data = {
        **{k: read("dates.json")[k] for k in ("checked", "scan_grid")}, "dates": all_maps(),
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
                or (HERE / "buildings.geojson").read_bytes() != download
                or (HERE / "other-scans.mjs").read_bytes() != saved_maps()):
            raise SystemExit("Map history is stale. Run python3 topo/build.py.")
        print("Map history matches its sources.")
    else:
        (HERE / "map.json.gz").write_bytes(gzip.compress(viewer, compresslevel=9, mtime=0))
        (HERE / "buildings.geojson").write_bytes(download)
        (HERE / "other-scans.mjs").write_bytes(saved_maps())
