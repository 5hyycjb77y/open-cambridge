"""Build the tree finder from the street atlas and Walk inventory. No network access."""

import argparse
import gzip
import json
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
GRID = HERE.parent / "grid"
DEST = HERE / "map.json.gz"


def rows(name):
    with gzip.open(GRID / f"{name}.json.gz", "rt", encoding="utf-8") as stream:
        return json.load(stream)["rows"]


def add_inventory(data, inventory, shapes):
    source = data["sources"][0]
    if any(inventory[field] != source[field] or shapes[field] != source[field] for field in ("sha256", "date")):
        raise ValueError("Walk, tree shapes and the tree finder must use the same City export")
    by_row = {entry[-1]: entry for entry in inventory["records"]}
    if len(by_row) != len(inventory["records"]):
        raise ValueError("Repeated source row in Walk tree inventory")
    lidar = set()
    for entry, shape in zip(inventory["records"], shapes["rows"], strict=True):
        if len(shape) not in (3, 17):
            raise ValueError(f"Unexpected crown format at row {entry[-1]}")
        if len(shape) == 17:
            lidar.add(entry[-1])
    counts = defaultdict(Counter)
    pairs = []
    for tree in data["trees"]:
        row, x, y, label, _ = tree
        east, north, _, key, _, _ = by_row[row]
        short, common, scientific = inventory["names"][key]
        if (x, y, label) != (east, north, short):
            raise ValueError(f"Tree identity mismatch at City row {row}")
        # Flag unusual pairs for review. Never overwrite either source field.
        genus = scientific.split()[0] if scientific and scientific != "Unknown" else ""
        keys = [(i, name.casefold()) for i, name in enumerate((label, common))
                if name and name != "Unknown" and genus]
        for field in keys:
            counts[field][genus] += 1
        pairs.append((common, scientific, genus, keys))
    usual = {}
    for field, genera in counts.items():
        genus, n = genera.most_common(1)[0]
        if genera.total() >= 50 and n / genera.total() >= 0.95:
            usual[field] = genus
    names = {}
    for tree, (common, scientific, genus, keys) in zip(data["trees"], pairs, strict=True):
        review = any(key in usual and usual[key] != genus for key in keys)
        tree.append(names.setdefault((common, scientific, review), len(names)))
        row = tree[0]
        tree.extend([by_row[row][2], inventory["sites"].get(str(row)), int(row in lidar)])
    data["inventoryNames"] = list(names)


def build():
    atlas = json.loads((GRID / "index.json").read_text(encoding="utf-8"))
    sources = ["ENVIRONMENTAL_StreetTrees", "TRANS_Centerlines", "HYDRO_WaterBodies", "boundary"]
    data = {
        "date": atlas["date"],
        "sources": [atlas["sources"][key] for key in sources],
        "outline": atlas["outline"],
        "trees": [],
        "water": [],
        "streets": [],
    }
    seen = set()
    for kind, layer, row, label, *_, paths, extra in rows("surface"):
        if kind in ("tree", "wireTree"):
            if layer != sources[0] or row in seen or len(paths) != 1 or len(paths[0]) != 2:
                raise ValueError(f"Unexpected tree record at {layer} row {row}")
            seen.add(row)
            # Keep coincident points, empty labels, the source row and the wire note.
            data["trees"].append([row, *paths[0], label, int(kind == "wireTree")])
        elif kind == "river":
            data["water"].append(paths)
    for kind, layer, row, label, *_, paths, extra in rows("core"):
        if kind == "street":
            data["streets"].append([label, paths])
    totals = atlas["totals"]
    if (len(seen), len(data["streets"]), len(data["water"])) != (
        totals["tree"] + totals["wireTree"], totals["street"], totals["river"]
    ):
        raise ValueError("Street atlas totals differ. Recheck the source layers.")
    with gzip.open(HERE.parent / "walk/tree-inventory.json.gz") as inventory, \
         gzip.open(HERE.parent / "walk/tree-shapes.json.gz") as shapes:
        add_inventory(data, json.load(inventory), json.load(shapes))
    print(f'{len(seen):,} trees, {len(data["streets"]):,} street segments, {len(data["water"])} water features')
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with the published map")
    result = build()
    if parser.parse_args().check:
        if gzip.decompress(DEST.read_bytes()) != result:
            raise SystemExit("Tree map is stale. Run python3 trees/build.py.")
        print("Tree map matches the street atlas.")
    else:
        DEST.write_bytes(gzip.compress(result, compresslevel=9, mtime=0))
        print(f"{DEST.name}: {DEST.stat().st_size:,} bytes")
