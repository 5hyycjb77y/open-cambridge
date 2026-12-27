"""Check City permit fields against a fresh local extract, leaving OSM fields alone."""
import argparse
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from layers import storefronts

FIELDS = ("id", "name", "type", "address", "issued", "point", "lot", "row", "filed")


def places(data):
    return [{k: p[k] for k in FIELDS} for p in data["places"]]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="City food.json, trucks.json and boundary.geojson")
    folder = parser.parse_args().folder
    saved = json.loads((ROOT / "data/storefronts.json").read_bytes())
    fresh = storefronts.build(folder / "food.json", folder / "trucks.json", None,
                              folder / "boundary.geojson", saved["checked"])
    if places(fresh) != places(saved):
        raise SystemExit("City food locations, dates or other permit fields changed. Inspect before updating.")
    if fresh["trucks"] != saved["trucks"]:
        raise SystemExit("Truck permits or stops changed. Inspect before updating.")
    print(f"{len(fresh['places'])} food places and {len(fresh['trucks'])} food truck records match through {saved['checked']}")


if __name__ == "__main__":
    main()
