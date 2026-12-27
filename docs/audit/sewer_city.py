"""Recheck only the public mains and manholes in the drawing review."""
import argparse
import csv
from datetime import datetime, timezone
import io
import json
from pathlib import Path
import time
from urllib.parse import urlencode
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
GRID = HERE.parents[1] / "grid"
DPW = "https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/"
YEARS = HERE / "sewer-years.csv"
TABLES = (("gravity", 22, "main_oid"), ("manholes", 13, "manhole_oid"))


def years(readings, mains, holes):
    expected = {(key, int(r[field])) for r in readings for key, _, field in TABLES}
    found = {}
    with YEARS.open(encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            key, oid = row["layer"], int(row["object_id"])
            value, date = row["install_year"], datetime.fromisoformat(row["checked"])
            label = (mains if key == "gravity" else holes)[oid][3].split(" · ")[1]
            if ((key, oid) in found or label != row["facility_id"]
                    or value and not 1600 <= int(value) <= date.year):
                raise ValueError(f"Check install year for {key} {oid}")
            found[key, oid] = value
    if found.keys() != expected:
        raise ValueError(f"Review missing or extra GIS years {found.keys() ^ expected}")
    return found


def fetch(meta, layer, ids):
    if meta["url"] != DPW + str(layer):
        raise ValueError("Unexpected DPW source")
    fields = meta["fields"] + ["INSTALLDATE"]
    for i in range(0, len(ids), 60):
        batch = ids[i:i+60]
        query = urlencode(dict(objectIds=",".join(map(str, batch)), outFields=",".join(fields),
                               returnGeometry="true", outSR=2249, geometryPrecision=1, f="json"))
        with urlopen(meta["url"]+"/query?"+query, timeout=60) as response:
            data = json.load(response)
        if (data.get("exceededTransferLimit") or 2249 not in (data["spatialReference"]["wkid"], data["spatialReference"].get("latestWkid"))
                or sorted(r["attributes"]["OBJECTID"] for r in data["features"]) != batch):
            raise ValueError(f"Check DPW layer {layer} response at {batch[0]}")
        yield from data["features"]
        time.sleep(.75)


def main():
    from layers.grid_water import _read
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inputs", required=True, type=Path, help="Parent of the city-wet snapshots")
    parser.add_argument("--write", action="store_true", help="Record years after a successful comparison")
    args = parser.parse_args()
    sources = json.loads((GRID / "index.json").read_text())["sources"]
    with (HERE / "sewer-readings.csv").open(encoding="utf-8", newline="") as f:
        readings = list(csv.DictReader(f))
    report = io.StringIO()
    writer = csv.writer(report, lineterminator="\n")
    writer.writerow(["layer","object_id","facility_id","install_year","checked"])
    today = datetime.now(timezone.utc).date().isoformat()
    for key, layer, field in TABLES:
        meta, records = _read(args.inputs / "city-wet", key)
        if meta["sha256"] != sources["wet_"+key]["sha256"]:
            raise ValueError(f"Use the atlas snapshot for {key}")
        snapshot = {r["attributes"]["OBJECTID"]: r for r in records}
        ids = sorted({int(r[field]) for r in readings})
        results = {}
        for r in fetch(meta, layer, ids):
            a = r["attributes"]
            oid = a["OBJECTID"]
            stamp = a.pop("INSTALLDATE")
            if a != snapshot[oid]["attributes"] or r["geometry"] != snapshot[oid]["geometry"]:
                raise ValueError(f"Recheck changed attributes or geometry at {key} {oid}")
            year = "" if stamp is None else datetime.fromtimestamp(stamp/1000, timezone.utc).year
            results[oid] = (key, oid, a["FACILITYID"], year, today)
        print(key, len(ids), "matched,", sum(bool(v[3]) for v in results.values()), "years")
        writer.writerows(results[oid] for oid in ids)
    if args.write:
        YEARS.write_text(report.getvalue(), encoding="utf-8")
    elif [r[:4] for r in csv.reader(io.StringIO(report.getvalue()))] != [
            r[:4] for r in csv.reader(io.StringIO(YEARS.read_text(encoding="utf-8")))]:
        raise ValueError("Review new or changed installation fields")


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(HERE.parents[1]))
    main()
