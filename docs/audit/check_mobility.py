"""Compare shipped transit layers against local source files. Read-only, no network."""
import argparse
from collections import Counter
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from layers import bus, history, shapes, underground


def read(name):
    return json.loads((ROOT / "data" / (name + ".json")).read_text())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("feed", type=Path, help="MBTA GTFS ZIP")
    parser.add_argument("boundary", type=Path, help="Cambridge City boundary GeoJSON")
    parser.add_argument("rapid", type=Path, help="MassGIS rapid transit ZIP")
    args = parser.parse_args()
    service = read("service-shapes")
    buses = read("bus-routes")
    profiles = read("rail-depth")
    sources = [("MBTA", args.feed, service["feed"]),
               ("City boundary", args.boundary, service["boundary"]),
               ("MassGIS", args.rapid, profiles["sources"]["massgis"])]
    for label, path, record in sources:
        digest = sha256(path.read_bytes()).hexdigest()
        if digest != record["sha256"]:
            parser.error(f"{label} snapshot changed. Expected {record['sha256']}, found {digest}. "
                         "Review source versions before comparing records.")

    def compare(name, expected, actual):
        if expected != actual:
            diff = sorted(k for k in expected.keys() | actual.keys()
                          if k not in expected or k not in actual or expected[k] != actual[k])
            parser.error(f"{name} differs in {', '.join(diff)}")
        print(f"{name} matches")

    day = date.fromisoformat(service["service_date"])
    compare("service-shapes", service, shapes.build(args.feed, args.boundary, day, service["checked"]))
    compare("bus-routes", buses, bus.build(args.feed, args.boundary, buses["checked"]))
    compare("rail-history", read("rail-history"), history.build(args.feed, args.boundary))
    depth = underground.build(args.feed, args.rapid, ROOT / "data/service-shapes.json")
    # JSON object keys (including the integer grade codes) are strings on disk.
    compare("rail-depth", profiles, json.loads(json.dumps(depth)))
    counts = Counter(v for s in depth["shapes"] for v in s["grade"] or [])
    print(f"{counts.total()} rapid transit vertices, {counts[None]} without a grade")
    ring, _ = shapes.load_boundary(args.boundary)
    excursions = Counter(r["id"] for r in buses["routes"] for p in r["patterns"]
                         if any(not shapes.near(q, ring) for q in p["line"][1:-1]))
    print(f"{excursions.total()} bus variants with interior points beyond the buffer: {dict(excursions)}")


if __name__ == "__main__":
    main()
