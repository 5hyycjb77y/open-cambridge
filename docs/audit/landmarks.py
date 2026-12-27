"""Audit individually studied sites. Default is an offline, read-only ledger check."""
import argparse
import ast
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import sys

from landmarks_models import houses, plans

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT))
from layers.records import Snapshot

EDITION = "cambridge-2026-12-23"
SITES = "0d7957915d2499c7aba229daca7a923dbea5120fc9381e989e73fa59d1d04fc9"
ORTHO = "https://gisserver.cambridgema.gov/arcgis/rest/services/Images/Cambridge_2026/MapServer/export"

# These older photo records omit the snapshot key. Match the documented
# illustration explicitly. No automatic matches by address or park name.
PHOTO_SETS = (
    (5, "751-1", "dewolfe-boathouse", "east-plaza east-wing fountain racks vault"),
    (3488, "742-5", "river-basin-boathouse", "downstream entrance upstream"),
    (3504, "999-3395", "magazine-beach", "nature-center nature-center-side"),
    (3619, "721-1", "magazine-beach", "bathhouse"),
    (3751, "721-2", "riverside-boat-club",
     "drawbridge front-door leaning-tree north-racks north-stair north-wall oar-rack-shed "
     "porch-end river-face shore-piles south-side street-corner wing-door yard-racks"),
    (14508, "584-4", "central-square", "leader-bank"),
    (16877, "596-1", "central-square", "corner-shops"),
)


def read(path):
    return json.loads((ROOT / path).read_bytes())


def table(path):
    with (ROOT / path).open(newline="", encoding="utf-8-sig") as f:
        yield from csv.DictReader(f)


def require(test, detail):
    if not test:
        raise ValueError(detail)


def aerial(polygons):
    # Outer rings, local tenths of a survey foot east/north. Keep 60 ft of context.
    spans = [[v / 10 for poly in polygons for v in poly[0][axis::2]] for axis in (0, 1)]
    x, y = [base + round((min(a) + max(a)) / 2) for a, base in zip(spans, (761000, 2963000))]
    r = max(125, 61 + int(max(max(a) - min(a) for a in spans) / 2))
    return (f"{ORTHO}?bbox={x-r},{y-r},{x+r},{y+r}"
            "&bboxSR=2249&imageSR=2249&size=768,768&format=jpg&f=image")


def ledger():
    city = Snapshot(ROOT)
    data = (ROOT / "walk/sites.dat").read_bytes()
    require(city.edition == EDITION and hashlib.sha256(data).hexdigest() == SITES,
            "Reconcile the named studies against the new Walk snapshot")
    walk = json.loads(gzip.decompress(data))
    rows = {b[4]: b for b in walk["B"]}
    parcels = walk["P"]
    selected = defaultdict(set)
    heights, evidence, citations = {}, defaultdict(list), defaultdict(list)

    def add(row, bid, group):
        row = int(row)
        require(rows[row][0] == bid, f"{group} ID at {row}")
        selected[row].add(group)

    for row, bid, group, height in json.loads(subprocess.check_output(["node", HERE / "studies.mjs"])):
        add(row, bid, group)
        if height:
            heights[row] = height
    for item in table("data/building-detail.csv"):
        if item["original_pilot"] == "1":
            require("pilot" in selected.get(int(item["building_row"]), ()), "Pilot coverage mismatch")
    for item in table("viewer/neighborhoods/selection.csv"):
        require(item["snapshot"] == EDITION, "Deck edition")
        add(item["building_row"], item["building_id"], "deck")
    for row, obj in read("viewer/commercial-roofs.json").items():
        add(row, obj[0], "roof")
    for source in ("memorial-review", "memorial-buildings-studies", "memorial-buildings-supplement"):
        for item in table(f"walk/{source}.csv"):
            add(item["row"], item["building_id"], "waterfront-review")
    # Read only literal schedules. Neither importing the offline mesh builder nor
    # treating every background shell on Memorial Drive as bespoke is necessary.
    tree = ast.parse((ROOT / "walk/memorial-buildings.py").read_text())
    schedules = {item.targets[0].id: ast.literal_eval(item.value) for item in tree.body
                 if isinstance(item, ast.Assign) and isinstance(item.targets[0], ast.Name)
                 and item.targets[0].id in ("DESIGN", "EAVES", "KENDALL", "CONNECTORS", "CARLETON")}
    design = schedules.pop("DESIGN")
    custom = set.union(*design.values(), *schedules.values())
    for item in read("walk/memorial-buildings.json"):
        row = item[0]
        if row in custom or (rows[row][2] == "BLDG" and not rows[row][1] and not rows[row][6]):
            add(row, item[7], "waterfront-detail")
            custom.discard(row)
    require(not custom, f"Waterfront schedules without meshes {custom}")
    for n in (1, 2, 3, 4, 10):
        add({1: 17066, 2: 17068, 3: 17067, 4: 17172, 10: 17173}[n], f"668-{n}", "waterfront-review")

    addresses = list(table("data/addresses.csv"))
    aliases = {(r["building_id"], r["maplot"], r["full_addr"]) for r in addresses}
    house_csv = houses(EDITION, rows, parcels, addresses, add, aerial)
    exteriors = read("data/exterior-observations.json")
    require(exteriors["snapshot"] == EDITION, "Exterior edition")
    for group, notes in [("exterior", exteriors["records"]), ("event", read("data/site-history.json")),
                         ("profile", read("data/assessment-notes.json"))]:
        for note in notes:
            row = note["row"]
            add(row, note["building"], group)
            lot = parcels[rows[row][5][0][0]]
            address = note.get("address", lot[0])
            alias = group == "exterior" and (note["building"], lot[1], address) in aliases
            require(lot[2] == note["parcel"] and (lot[0] == address or alias),
                    f"{group} primary parcel or address at {row}")
            citations[row].append(note["source"])
    for row, bid, prefix, names in PHOTO_SETS:
        require(row in selected and rows[row][0] == bid, f"Unmatched photograph at {row}")
        for name in names.split():
            record = f"{prefix}-{name}"
            source = read(f"evidence/records/{record}.json")["source"]
            if source.startswith("photos/"):
                require((ROOT / "evidence" / source).is_file(), f"Missing photo for {record}")
            evidence[row].append(record)
    # Independent records with explicit snapshot rows. Don't infer one from street text.
    for path in sorted((ROOT / "evidence/records").glob("*.json")):
        place = read(path)["place"]
        # One source can cover several buildings on the same parcel.
        for match in re.finditer(r"row (\d+), building ([\d-]+)", place):
            row = int(match[1])
            add(row, match[2], "record")
            lot = parcels[rows[row][5][0][0]]
            require(EDITION in place and (lot[2] in place or f"primary lot {lot[1]}" in place),
                    f"Recheck {path.name}")
            evidence[row].append(path.stem)

    plan_csv, permits = plans(EDITION, rows, parcels, addresses, selected)
    model_index = {int(m["row"]): m for m in table("walk/tiles/models.csv")}
    # Identical peak attributes can recur across separate parts of a complex.
    # Only report this as a review lead. It is never a correction to the City data.
    peers = Counter((b[5][0][0], b[1]) for b in rows.values() if b[5] and b[1])
    peak_gaps = Counter()
    shared_peak = Counter()
    for link in table("data/building-parcel-overlaps.csv"):
        i = int(link["source_row"])
        if i in selected:
            require((float(link["peak_ft"] or 0) or None) == (rows[i][1] or None),
                    f"Footprint peak disagreement at {i}")
    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["snapshot", "row", "building_id", "kind", "parcel_label", "primary_lot",
                     "other_lots", "primary_percent", "studies", "footprint_ft", "mesh_ft",
                     "mesh_date", "mesh_match", "architecture_or_avenue_estimate_ft",
                     "review_flags", "evidence_records", "note_urls", "city_aerial",
                     "permit_portal_ids_on_linked_lots"])
    for row in sorted(selected):
        b = rows[row]
        feature = city.footprint(row, snapshot=EDITION)
        links = feature["overlaps"]
        lots = [parcels[i][2] for i, _ in b[5]]
        require((b[0], b[2], next(iter(lots), None), b[6][0] if b[6] else None) ==
                (feature["building_id"], feature["kind"], feature["primary_loc_id"],
                 feature["model_source_date"]), f"Snapshot identity or mesh date at {row}")
        require(lots == [p["loc_id"] for p in links] and
                all(abs(p["footprint_share_pct"] - pct) <= .000051 for p, (_, pct) in zip(links, b[5])),
                f"Overlap mismatch at {row}")
        mesh = b[6] or [None] * 5
        require((row in model_index) == bool(b[6]), f"Mesh presence at {row}")
        if b[6]:
            m = model_index[row]
            require((b[0], feature["model_id"], mesh[0], mesh[2], mesh[3], mesh[4], b[1]) ==
                    (m["building_id"], m["model_id"], m["date"], m["method"], m["tile"],
                     float(m["peak_above_ground_ft"]), float(m["footprint_peak_ft"] or 0) or None)
                    and abs(100 * float(m["iou"]) - mesh[1]) <= .051,
                    f"City model identity, peak or shape match at {row}")
            gap = b[1] is not None and abs(b[1] - mesh[4]) >= 5
            require(gap == ("peak_gap_5ft" in feature["flags"]), f"Peak flag at {row}")
            if b[1] is not None:
                for threshold in (0, 5, 10, 20, 30):
                    if abs(b[1] - mesh[4]) >= threshold:
                        peak_gaps[threshold] += 1
                        if b[5] and peers[b[5][0][0], b[1]] > 1:
                            shared_peak[threshold] += 1
        writer.writerow([EDITION, row, b[0], b[2], parcels[b[5][0][0]][0] if lots else "",
                         feature["primary_loc_id"], "|".join(lots[1:]),
                         b[5][0][1] if lots else None, "|".join(sorted(selected[row])),
                         b[1], mesh[4], mesh[0], mesh[2], heights.get(row), "|".join(feature["flags"]),
                         "|".join(evidence[row]), "|".join(citations[row]), aerial(b[3]),
                         "|".join(record for lot in lots for record in permits.get(lot, ()))])
    print(len(selected), "rows", Counter(g for groups in selected.values() for g in groups))
    print("Minimum gap (ft), total and shared peak on the same primary lot",
          [(t, peak_gaps[t], shared_peak[t]) for t in sorted(peak_gaps)])
    return {"landmarks.csv": output.getvalue(), "landmarks-houses.csv": house_csv,
            "landmarks-plans.csv": plan_csv}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true", help="Also recheck selected City API fields")
    parser.add_argument("--write", action="store_true", help="Regenerate the local CSV")
    args = parser.parse_args()
    for name, result in ledger().items():
        path = HERE / name
        if args.write:
            path.write_bytes(result.encode())
        else:
            require(path.read_bytes() == result.encode(), f"Rebuild and review {name}")
    if args.online:
        from city_notes import check
        check(ROOT)
