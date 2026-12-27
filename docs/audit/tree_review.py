"""Audit recorded tree dates against the 2021 survey. Only --fetch contacts City GIS."""
import argparse
from collections import Counter
import csv
from datetime import UTC, datetime
import gzip
from io import StringIO
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TABLE = HERE / "tree-review.csv"
LAYER = "https://gis.cambridgema.gov/arcgis/rest/services/CDDBasemap/MapServer/319/query?"
FIELDS = "OBJECTID,TreeID,SiteType,PlantDate,CartegraphPlantDate,RemovalDate,ScheduledRemoval,Location,diameter"
# USGS MA_CentralEastern_1_2021 work unit 218599, project report p. 3.
END = "2021-04-24"


def read(path):
    with gzip.open(ROOT / path) as stream:
        return json.load(stream)


def query(where, **params):
    return LAYER + urlencode(dict(where=where, outFields=FIELDS, f="pjson", **params))


def check_live(inventory):
    """Compare by unique TreeID rather than shapefile or service row order."""
    remaining = {r[4]: r for r in inventory["records"]}
    if len(remaining) != len(inventory["records"]) or "" in remaining:
        raise ValueError("Tree IDs are missing or ambiguous")
    offset = 0
    while True:
        url = query("SiteType='Tree'", returnGeometry="true", outSR=2249, geometryPrecision=2,
                    resultOffset=offset, resultRecordCount=2000, orderByFields="OBJECTID ASC")
        with urlopen(url, timeout=45) as response:
            page = json.load(response)
        sr = page["spatialReference"]
        if sr.get("latestWkid", sr["wkid"]) != 2249:
            raise ValueError("Unexpected spatial reference")
        for feature in page["features"]:
            g, a = feature["geometry"], feature["attributes"]
            if a["TreeID"] not in remaining:
                raise ValueError("Unexpected or duplicate City TreeID " + str(a["TreeID"]))
            x, y, dbh, _, _, row = remaining.pop(a["TreeID"])
            site = inventory["sites"].get(str(row), {})
            if (a["SiteType"] != "Tree" or abs(g["x"] - (761000 + x / 10)) > 0.056
                    or abs(g["y"] - (2963000 + y / 10)) > 0.056
                    or round(a["diameter"] or 0, 1) != dbh
                    or (a["Location"] or "").strip() != site.get("location", "")
                    or (a["ScheduledRemoval"] or 0) != int(site.get("scheduled", False))):
                raise ValueError(f"Position, diameter or status changed at source row {row}")
            for source, field in (("PlantDate", "planted"), ("CartegraphPlantDate", "cartegraph"),
                                  ("RemovalDate", "removed")):
                ms = a[source]
                date = datetime.fromtimestamp(ms / 1000, UTC).date().isoformat() if ms is not None else None
                if date != site.get(field):
                    raise ValueError(f"Check {source} at row {row}")
        offset += len(page["features"])
        if not page.get("exceededTransferLimit"):
            break
        if not page["features"]:
            raise ValueError("Empty page with more records expected")
    if remaining:
        raise ValueError(f"{len(remaining)} missing City tree IDs")
    print(f"City GIS matched {offset:,} rows by ID, position, diameter, dates, location and removal flag")


def review(inventory):
    shapes = read("walk/tree-shapes.json.gz")
    finder = read("trees/map.json.gz")
    if any(inventory[k] != shapes[k] or inventory[k] != finder["sources"][0][k] for k in ("sha256", "date")):
        raise ValueError("Tree sources differ")
    mapped = {t[0] for t in finder["trees"]}
    out = StringIO()
    table = csv.writer(out, lineterminator="\n")
    table.writerow(["row", "tree_id", "common_name", "location", "plant_date", "cartegraph_plant_date",
                    "survey_end", "rejected_crown_ft", "tree_finder", "city_record"])
    counts = Counter()
    for tree, shape in zip(inventory["records"], shapes["rows"], strict=True):
        _, _, _, key, tree_id, row = tree
        site = inventory["sites"].get(str(row), {})
        first, second = site.get("planted", ""), site.get("cartegraph", "")
        if first and second and first != second:
            raise ValueError(f"Review inconsistent planting dates at row {row}")
        if len(shape) not in (3, 17):
            raise ValueError(f"Review shape at row {row}")
        later, lidar = max(first, second) > END, len(shape) == 17
        counts.update({"records": 1, "street": site.get("location") == "Street Tree",
                       "plant_date": bool(first), "cartegraph_only": bool(second and not first),
                       "later": later, "lidar": lidar, "lidar_undated": lidar and not (first or second),
                       "scheduled": bool(site.get("scheduled")), "site_removal": bool(site.get("removed"))})
        if later and lidar:
            if row not in mapped or not tree_id.isdecimal():
                raise ValueError(f"Review record links at row {row}")
            counts["rejected"] += 1
            table.writerow([row, tree_id, inventory["names"][key][1], site.get("location"), first, second,
                            END, shape[1], f'../../trees/#date={finder["date"]}&row={row}',
                            query(f"TreeID='{tree_id}'", returnGeometry="false")])
    print(dict(counts))
    return out.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", action="store_true", help="Compare with public City tree sites")
    parser.add_argument("--write", action="store_true", help="Recreate tree-review.csv from local data")
    args = parser.parse_args()
    inventory = read("walk/tree-inventory.json.gz")
    output = review(inventory)
    if args.fetch:
        check_live(inventory)
    if args.write:
        TABLE.write_text(output, encoding="utf-8")
    elif TABLE.read_text(encoding="utf-8") != output:
        raise SystemExit("Tree review changed. Check dates and identity before regenerating the table.")


if __name__ == "__main__":
    main()
