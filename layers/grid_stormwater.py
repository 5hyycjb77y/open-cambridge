"""Reconcile paired DPW polygons. Rechecked 2026-12-27. No default network access.

Use python3 -m layers.grid_stormwater --fetch ../inputs/city-wet to compare
the approved fields and footprints before reading the additional date fields.
"""
import argparse
from collections import Counter
import csv
from datetime import datetime, timezone
from io import StringIO
import json
from math import dist
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

REFERENCE = Path(__file__).parent / "grid-references/stormwater.csv"
FIELDS = ["structure_id", "structure_type", "structure_year", "practice_id", "practice_type", "practice_year"]
SOURCES = {"structures": (28, "INSTALLDATE"), "bmp": (27, "Installed")}


def year(ms):
    if ms is None:
        return ""
    value = datetime.fromtimestamp(ms / 1000, timezone.utc).year
    if not 1800 <= value <= 2026:
        raise ValueError(f"Review install date {ms}")
    return str(value)


def same_type(left, right):
    def key(text):
        return text.lower().replace("_", "").replace(" ", "")
    return key(left) == key(right)


def compare(directory):
    from .grid_water import _read, _rings
    live, pinned = {}, {}
    for name, (number, field) in SOURCES.items():
        metadata, rows = _read(directory, name)
        url = f"https://gisserver.cambridgema.gov/arcgis/rest/services/AxisGIS/DPW/MapServer/{number}"
        if metadata["url"] != url:
            raise ValueError("Review the DPW layer URL")
        query = urlencode(dict(where="1=1", outFields="OBJECTID,Type," + field,
                               outSR=2249, geometryPrecision=5, returnGeometry="true", f="json"))
        with urlopen(url + "/query?" + query, timeout=60) as response:
            page = json.load(response)
        indexed = {r["attributes"]["OBJECTID"]: r for r in page["features"]}
        if page.get("exceededTransferLimit") or len(indexed) != len(rows) or len(indexed) != len(page["features"]):
            raise ValueError(f"Review changed inventory {name}")
        for row in rows:
            a = row["attributes"]
            other = indexed[a["OBJECTID"]]
            if other["attributes"]["Type"] != a["Type"] or gap(row, other) > .072:
                raise ValueError(f"Review changed {name} record {a['OBJECTID']}")
        pinned[name], live[name] = rows, indexed
    by_path = {_rings(r["geometry"]): r["attributes"]["OBJECTID"] for r in pinned["bmp"]}
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(FIELDS)
    maximum = 0
    for row in sorted(pinned["structures"], key=lambda r: r["attributes"]["OBJECTID"]):
        bid = by_path.get(_rings(row["geometry"]))
        if bid is None:
            continue
        a = live["structures"][row["attributes"]["OBJECTID"]]
        b = live["bmp"][bid]
        maximum = max(maximum, gap(a, b))
        line = []
        for item, (_, field) in zip((a, b), SOURCES.values(), strict=True):
            fields = item["attributes"]
            line.extend([fields["OBJECTID"], fields["Type"], year(fields[field])])
        writer.writerow(line)
    if maximum >= .002:
        raise ValueError("Review the high precision polygon comparison")
    print(f"Largest distance between paired vertices {maximum:.6f} ft")
    return out.getvalue()


def gap(left, right):
    rings = zip(left["geometry"]["rings"], right["geometry"]["rings"], strict=True)
    return max(dist(a[:2], b[:2]) for u, v in rings for a, b in zip(u, v, strict=True))


def read(content=None):
    reader = csv.DictReader(StringIO(REFERENCE.read_text() if content is None else content))
    rows = list(reader)
    if reader.fieldnames != FIELDS or len(rows) != 360:
        raise ValueError("Review paired stormwater records")
    for label in ("structure", "practice"):
        if len({int(row[label+"_id"]) for row in rows}) != len(rows):
            raise ValueError("Repeated stormwater ID")
    counts = Counter()
    for row in rows:
        x, y = row["structure_year"], row["practice_year"]
        if any(v and not (v.isdecimal() and 1800 <= int(v) <= 2026) for v in (x, y)):
            raise ValueError("Review paired years")
        counts["both same" if x and x == y else "differ" if x and y else "one" if x or y else "neither"] += 1
        if not same_type(row["structure_type"], row["practice_type"]):
            counts["labels"] += 1
    if counts != {"both same": 188, "differ": 24, "one": 134, "neither": 14, "labels": 28}:
        raise ValueError(f"Review changed stormwater summary {counts}")
    return {int(r["practice_id"]): r for r in rows}


def describe(attributes, practice):
    if (str(attributes["OBJECTID"]) != practice["structure_id"] or
            (attributes.get("Type") or "") != practice["structure_type"]):
        raise ValueError("Structure and stormwater match changed")
    x, y = practice["structure_year"], practice["practice_year"]
    kind = practice["practice_type"].replace("_", " ")
    note = (f"Same mapped footprint as stormwater practice #{practice['practice_id']} ({kind}). "
            f"City installation fields show {x or 'no year'} for the structure and "
            f"{y or 'no year'} for the practice.")
    if x and y and x != y:
        note += " The years differ. Check which work each date refers to."
    elif x or y:
        note += " Construction date unverified."
    return note, dict(id=int(practice["practice_id"]), yearsDiffer=bool(x and y and x != y),
                      labelsDiffer=not same_type(practice["structure_type"], practice["practice_type"]))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fetch", type=Path, metavar="CITY_WET")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if args.write and not args.fetch:
        parser.error("--write requires --fetch")
    data = compare(args.fetch) if args.fetch else REFERENCE.read_text()
    print(len(read(data)), "stormwater pairs checked")
    if args.write:
        REFERENCE.write_text(data)
    elif data != REFERENCE.read_text():
        raise ValueError("Check the changed installation fields and types")
