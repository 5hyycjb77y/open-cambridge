"""Read a local MBTA schedule ZIP. No requests, credentials or changes to the map."""
import argparse
from collections import Counter
import csv
from datetime import datetime
from hashlib import sha256
from io import TextIOWrapper
import json
import math
from pathlib import Path
from zipfile import ZipFile


def records(archive, table):
    with archive.open(table + ".txt") as stream:
        yield from csv.DictReader(TextIOWrapper(stream, encoding="utf-8-sig", newline=""))


def by_id(rows, key):
    result = {}
    for row in rows:
        value = row[key]
        if not value or value in result:
            raise ValueError(f"Missing or duplicate {key}: {value!r}")
        result[value] = row
    return result


def number(value, bound=math.inf):
    if not value:
        return None
    n = float(value)
    if not math.isfinite(n) or abs(n) > bound:
        raise ValueError(f"Invalid coordinate or level: {value!r}")
    return n


def feed_date(value):
    return datetime.strptime(value, "%Y%m%d").date().isoformat() if value else None


def read_feed(path):
    with path.open("rb") as stream:
        digest = sha256()
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
        stream.seek(0)
        with ZipFile(stream) as archive:
            (info,) = records(archive, "feed_info")
            if info.get("feed_id") != "mbta-ma-us":
                raise ValueError("Expected the MBTA schedule feed (mbta-ma-us)")
            stops = by_id(records(archive, "stops"), "stop_id")
            if not any(row.get("municipality") == "Cambridge" for row in stops.values()):
                raise ValueError("No Cambridge municipality tags. Cannot determine coverage.")
            levels = by_id(records(archive, "levels"), "level_id") if "levels.txt" in archive.namelist() else {}
            pathways = by_id(records(archive, "pathways"), "pathway_id") if "pathways.txt" in archive.namelist() else None

    # Keep station complexes together. A city tag selects candidates, never
    # a surveyed boundary or a claim that a bus actually serves a stop today.
    keep = {key for key, row in stops.items() if row.get("municipality") == "Cambridge"}
    while True:
        parents = {stops[key]["parent_station"] for key in keep if stops[key]["parent_station"]}
        if not parents.issubset(stops):
            raise ValueError("Unknown parent station")
        children = {key for key, row in stops.items() if row["parent_station"] in keep}
        if (parents | children) <= keep:
            break
        keep.update(parents, children)
    nodes = {}
    for key in sorted(keep):
        row = stops[key]
        level_id = row.get("level_id") or None
        level = levels.get(level_id, {})
        nodes[key] = {
            "kind": row.get("location_type") or "0",
            "name": row.get("stop_name") or None,
            "platform": row.get("platform_name") or None,
            "parent": row["parent_station"] or None,
            "vehicle_type": row.get("vehicle_type") or None,
            "lon": number(row.get("stop_lon"), 180), "lat": number(row.get("stop_lat"), 90),
            "level_id": level_id, "level_name": level.get("level_name") or None,
            "level_index": number(level.get("level_index")), "elevation": None,
        }
    # Preserve directed records and their reverse flag. Neither shared
    # coordinates nor matching level indices create a transfer.
    links = []
    boundary = []
    for key, row in (pathways or {}).items():
        a, b = row["from_stop_id"], row["to_stop_id"]
        if a not in keep and b not in keep:
            continue
        if a not in stops or b not in stops:
            raise ValueError(f"Unknown endpoint on pathway {key}")
        if row["is_bidirectional"] not in ("0", "1"):
            raise ValueError(f"Missing direction on pathway {key}")
        link = {"id": key, "from": a, "to": b, "mode": row["pathway_mode"],
                "bidirectional": row["is_bidirectional"] == "1"}
        (links if a in keep and b in keep else boundary).append(link)
    return {
        "schema_version": 1, "layer": "mbta-stations", "crs": "EPSG:4326",
        "feed": {"id": info["feed_id"], "sha256": digest.hexdigest(),
                 "version": info.get("feed_version") or None,
                 "start": feed_date(info.get("feed_start_date")),
                 "end": feed_date(info.get("feed_end_date"))},
        "nodes": nodes, "pathways": links if pathways is not None else None,
        "external_pathways": boundary if pathways is not None else None,
    }


def summary(data):
    nodes = data["nodes"]
    stations = {}
    for key, node in nodes.items():
        if node["kind"] != "1":
            continue
        children = [row for row in nodes.values() if row["parent"] == key]
        stations[key] = {
            "name": node["name"],
            "entrances": sum(row["kind"] == "2" for row in children),
            "boarding_records_by_vehicle_type": Counter(
                row["vehicle_type"] or "unknown" for row in children if row["kind"] == "0"
            ),
        }
    return {"feed": data["feed"], "stations": stations,
            "boarding_records_by_vehicle_type": Counter(
                row["vehicle_type"] or "unknown" for row in nodes.values() if row["kind"] == "0"
            )}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path)
    parser.add_argument("--graph", action="store_true", help="Emit the full local station and stop graph")
    args = parser.parse_args()
    graph = read_feed(args.zip)
    print(json.dumps(graph if args.graph else summary(graph), indent=2, allow_nan=False))
