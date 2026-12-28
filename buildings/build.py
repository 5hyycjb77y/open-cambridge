"""Index drawings and research for the contributor page. Reuse Walk's footprint file."""
import argparse
import csv
import gzip
import hashlib
import json
from collections import defaultdict
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "buildings/coverage.json"


def read(name):
    return json.loads((ROOT / name).read_bytes())


def require(ok, message):
    if not ok:
        raise ValueError(message)


def coverage():
    raw = (ROOT / "walk/sites.dat").read_bytes()
    city = json.loads(gzip.decompress(raw))
    parcels = city["P"]
    rows = {b[4]: b for b in city["B"]}
    require(len(rows) == len(city["B"]), "Duplicate footprint row")
    packed = read("walk/house-models/index.json")
    records = read("verify/buildings.json")
    edition = records["snapshot"]
    require(edition == packed["snapshot"], "Reconcile the footprint and model snapshots")
    groups = defaultdict(set)

    def check(row, bid, loc=None):
        b = rows[int(row)]
        require(b[0] == bid, f"Check ID at row {row}")
        if loc:
            require(b[5] and parcels[b[5][0][0]][2] == loc, f"Check primary parcel at row {row}")
        return b

    def check_house(row, link):
        b = check(row, link[0])
        overlaps = [[i, parcels[i][1], parcels[i][2], share] for i, share in b[5]]
        require(b[6] and link == [b[0], b[6][0], overlaps], f"Check house mesh and lots at row {row}")

    # A link from the record checker must always resolve to that exact solid.
    fields = records["columns"]
    verified = set()
    for values in records["rows"]:
        item = dict(zip(fields, values))
        row = item["row"]
        b = check(row, item["building"])
        loc = parcels[b[5][0][0]][2] if b[5] else ""
        require(loc == (item["parcel"] or ""), f"Reconcile parcel at row {row}")
        verified.add(row)
    require(verified == {n for n, b in rows.items() if b[2] == "BLDG"}, "Rebuild verify/buildings.json")

    # A single structure may have several independent studies. Retain all of them.
    ledger = []
    with (ROOT / "docs/audit/landmarks.csv").open(newline="") as source:
        reader = csv.DictReader(source)
        for item in reader:
            row = int(item["row"])
            ledger.append(row)
            require(reader.line_num == len(ledger) + 1, "Check multi-line ledger references")
            require(item["snapshot"] == edition, f"Check study snapshot at {row}")
            check(row, item["building_id"], item["primary_lot"])
            for label in item["studies"].split("|"):
                groups[label].add(row)
    require(ledger == sorted(set(ledger)), "Check study ledger order and repeated rows")
    references = {}
    for label, source, pattern in (
        ("shopfront", "walk/SHOPFRONTS.md", r"^\| \[.+?\]\(.+?\) · (\d+) \|"),
        ("residential-front", "viewer/homes/evidence/sources.json", r'^\s*"(\d+)":'),
    ):
        lines = (ROOT / source).read_text().splitlines()
        links = {int(m[1]): i for i, line in enumerate(lines, 1) if (m := re.match(pattern, line))}
        require(set(links) == groups[label], f"Reconcile references in {source}")
        references.update(links)
    for label, path in (("shopfront", "viewer/shopfronts/snapshot.json"),
                        ("residential-front", "viewer/homes/links.json")):
        drawings = read(path)
        require(groups[label] == set(map(int, drawings)), f"Refresh {label} in the study ledger")
        for row, data in drawings.items():
            if label == "shopfront":
                # The primary parcel precedes an optional footprint outline.
                b = check(row, data[0], data[6])
                require(b[5] == data[5], f"Check shopfront lots at row {row}")
            else:
                check_house(row, data)

    protected = json.loads(subprocess.check_output(["node", "viewer/custom-rows.mjs"], cwd=ROOT))
    eligible = set(read("viewer/homes/rows.json"))
    measured = read("walk/house-details/index.json")["rows"]
    models = {}
    for path in sorted((ROOT / "building-models/specs").glob("*.json"), key=lambda f: int(f.stem)):
        record = read(path)
        row = record["row"]
        require(record["snapshot"] == edition and str(row) == path.stem, f"Check model {path.name}")
        b = check(row, record["building_id"])
        require(b[5] and parcels[b[5][0][0]][1] == record["lot"], f"Check model lot at {row}")
        visible = packed["rows"].get(str(row))
        # A saved spec may precede its packing PR. Only a packed model
        # conflicting with an existing drawing is a display conflict.
        require(not visible or str(row) not in protected, f"Review model {row} against its existing drawing")
        score = record["check"]["model"]
        passed = int(record["gate"]["pass"])
        if visible:
            require(visible[0] == b[0] and visible[6:8] == [passed, score.get("median_ft")],
                    f"Stale Walk model {row}")
        floor = record["check"].get("first_floor") or {}
        area = floor.get("assessor_sqft")
        gap = None
        if area and floor.get("model_sqft") is not None:
            gap = (floor["model_sqft"] - area) / area
        if str(row) in measured:
            require(visible and measured[str(row)]["id"] == b[0], f"Check measured openings at {row}")
        models[row] = [
            int(bool(visible)), passed, score.get("median_ft"),
            int(gap is not None and abs(gap) > 0.2), int(bool(record["cameras"])),
        ]
    require(measured.keys() <= packed["rows"].keys(), "Missing Walk shape for measured openings")
    require(set(map(int, packed["rows"])) <= models.keys(), "Walk contains orphaned models")
    # These drawings have their own source lists. Do not insert them into
    # the study ledger, whose row order determines the links to the CSV.
    layers = {"automatic": eligible - groups["residential-front"] - set(map(int, packed["rows"])),
              "outbuilding-drawing": set(), "roof-level": set()}
    layers["measured"] = set(map(int, measured))
    detached = read("viewer/outbuildings/measured.json")
    beside = read("viewer/homes/evidence/neighbors.json")
    extra_parts = read("building-models/walk-parts.json")

    def measured_gap(row, house):
        """Whether neighbors.json lists this outbuilding's gap to the current model of its house."""
        path = ROOT / f"building-models/specs/{house}.json"
        pair = beside.get(row)
        if not pair or pair[0] != rows[int(row)][0] or extra_parts.get(str(house)) or not path.exists():
            return False
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        return any(model == house and gap >= 1.5 and saved == digest for model, gap, saved in pair[1:])

    for row, data in read("viewer/outbuildings/drawings.json").items():
        b = check(row, data[0])
        lot, parent = data[1:3]
        detail = measured.get(str(parent))
        retained = detail and detached.get(row) == [data[0], lot, parent, detail["id"], detail["spec"], detail["file"]]
        # A building's lots are [lot, percent of its footprint on that lot], largest first.
        own_lot, percent = b[5][0]
        house_lot, _ = rows[parent][5][0]
        on_lot = len(b[5]) == 1 and own_lot == lot and percent >= 94
        house_ok = parent in eligible or retained or measured_gap(row, parent)
        require(b[2] == "OUTBLDG" and on_lot and house_ok and house_lot == lot,
                f"Check detached drawing at row {row}")
        layers["outbuilding-drawing"].add(int(row))
    for row, data in read("viewer/homes/roof-levels.json").items():
        check_house(row, data["link"])
        require(int(row) in eligible and row not in packed["rows"], f"Check corrected roof at row {row}")
        layers["roof-level"].add(int(row))
    for filename, label in (("colors", "aerial"), ("roofs", "equipment"), ("mansards", "mansard")):
        for row, data in read(f"viewer/homes/{filename}.json").items():
            check(row, data[0])
            layers.setdefault(label, set()).add(int(row))
    permits = json.loads(gzip.decompress((ROOT / "walk/permits.json.gz").read_bytes()))
    layers["permit"] = {row for row, b in rows.items() if any(parcels[i][2] in permits for i, _ in b[5])}
    layers["protected"] = set(map(int, protected))
    for label, members in layers.items():
        require(members <= rows.keys(), f"Unknown row in {label}")
    return dict(snapshot=edition, sites=hashlib.sha256(raw).hexdigest(), count=len(rows),
                groups={label: sorted(members) for label, members in sorted(groups.items())},
                layers={label: sorted(members) for label, members in sorted(layers.items())},
                references=dict(sorted(references.items())), models=models)


def encode(data):
    # Keep models on individual lines. Group long lists by row range so a
    # single new study does not shift the rest of a citywide diff.
    def value(item):
        if isinstance(item, dict):
            fields = (json.dumps(str(k)) + ":" + value(v) for k, v in item.items())
            return "{\n" + ",\n".join(fields) + "\n}"
        if isinstance(item, list) and len(item) > 20:
            chunks = defaultdict(list)
            for row in item:
                chunks[row // 24].append(str(row))
            return "[\n" + ",\n".join(",".join(g) for g in chunks.values()) + "\n]"
        return json.dumps(item, separators=(",", ":"), allow_nan=False)

    return (value(data) + "\n").encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    index = coverage()
    result = encode(index)
    if args.check:
        require(OUTPUT.read_bytes() == result, "Rebuild with python3 buildings/build.py")
    else:
        OUTPUT.write_bytes(result)
    print(index["count"], "structures,", len(index["models"]), "saved models,",
          sum(r[0] for r in index["models"].values()), "shapes in Illustrated")
