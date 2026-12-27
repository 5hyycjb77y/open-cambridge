"""Recheck map evidence. No network access or writes unless explicitly requested."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
from hashlib import sha256
from io import BytesIO, StringIO
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from urllib.parse import urlencode
from urllib.request import urlopen
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
GRID = ROOT / "grid"
sys.path.insert(0, str(ROOT))
FLAGS = {"rise": "Downstream invert higher by over 0.05 ft",
         "section": "Diameter conflicts with another dimension",
         "rim": "Invert at or above surface",
         "ground": "Surface differs from both terrain checks under both conventions",
         "shape": "Diameter on noncircular section",
         "ends": "Structure IDs differ between fields",
         "order": "Manhole ID at opposite end"}


def read(path):
    with (gzip.open(path) if path.suffix == ".gz" else path.open("rb")) as f:
        return json.load(f)


def source_check(folder, index):
    """Compare pinned response data, ignoring only the new retrieval dates."""
    from layers.fetch_grid_streets import check, inputs
    from layers.grid_water import LAYERS, _read
    from layers.street_grid import Grid

    for relative, expected, _ in inputs():
        check(folder / relative, expected)
    for key in LAYERS:
        meta, _rows = _read(folder / "city-wet", key)
        pinned = index["sources"]["wet_" + key]
        for field in ("url", "fields", "count", "sha256"):
            if pinned[field] != meta[field]:
                raise ValueError(f"{key} changed at {field}. Review the new source separately.")
    with TemporaryDirectory() as tmp:
        out = Path(tmp)
        grid = Grid(folder, out)
        grid.gis()
        grid.wet()
        grid.records()
        grid.save()
        for name in ("core.json.gz", "surface.json.gz", "records.json.gz", "coverage.csv", "audit.csv"):
            if (out / name).read_bytes() != (GRID / name).read_bytes():
                raise ValueError("Rebuild differs at " + name)
        rebuilt = read(out / "index.json")
        for key in LAYERS:
            name = "wet_" + key
            rebuilt["sources"][name]["date"] = index["sources"][name]["date"]
        if rebuilt != index:
            raise ValueError("Grid index differs")
    print("Verified 43 street inputs, 20 water and drainage extracts, three map packs and cell counts")


def projects(data):
    """The grid builder reads a local DPW projection. Independently check it."""
    saved = read(ROOT / "layers/grid-references/segments.geojson")["features"]
    features = {r["id"]: r for r in data["features"]}
    if len(saved) != len(data["features"]) or set(features) != {r["id"] for r in saved}:
        raise ValueError("DPW project IDs changed")
    fields = {"street": "Street_Name", "fromStreet": "StreetFrom", "toStreet": "StreetTo",
              "contract": "ConstructionContract", "plan": "CurrentPlan",
              "yearCompleted": "YearCompleted", "yearProposed": "YearProposed"}
    for r in saved:
        other = features[r["id"]]
        geom = other["geometry"]
        if geom["type"] != "LineString" or r["geometry"]["coordinates"] != [
                [round(v, 7) for v in point] for point in geom["coordinates"]]:
            raise ValueError(f"Project {r['id']} moved")
        for name, field in fields.items():
            if str(r["properties"][name] or "").strip() != str(other["properties"][field] or "").strip():
                raise ValueError(f"Project {r['id']} changed at {field}")
    print(f"{len(saved)} DPW project geometries and seven attributes match")


def drawings():
    files = defaultdict(set)
    for key in ("routes", "overhead"):
        for m in read(GRID / (key + ".json.gz"))["sources"].values():
            if "dwg" in m:
                files[m["url"], m["zipSha256"]].add((m["dwg"], m["sha256"]))
    for (url, digest), members in sorted(files.items()):
        if not url.startswith("https://www.cambridgema.gov/TheWorks/documents/"):
            raise ValueError("Review new source " + url)
        with urlopen(url, timeout=100) as response:
            data = response.read(70_000_001)
        if sha256(data).hexdigest() != digest:
            raise ValueError("Archive changed " + url)
        with ZipFile(BytesIO(data)) as z:
            for name, expected in members:
                if z.getinfo(name).file_size >= 46_000_000 or sha256(z.read(name)).hexdigest() != expected:
                    raise ValueError(f"Check {url} / {name}")
    print(f"{len(files)} City CAD archives and selected members match")


def findings(index, pack):
    cells = defaultdict(list)
    for cell, ids in pack["cells"].items():
        for i in ids:
            cells[i].append(cell)
    result = StringIO()
    out = csv.writer(result, lineterminator="\n")
    out.writerow(["source", "object_id", "kind", "cells", "retrieved", "reason", "record", "atlas", "city_query"])
    for i, (kind, src, oid, title, note, _, a, b, paths, extra) in enumerate(pack["rows"]):
        if not src.startswith("wet_"):
            continue
        m = index["sources"][src]
        extra = extra or {}
        if (extra.get("flags") or extra.get("clipped") or kind == "retired") and (a, b) != (None, None):
            raise ValueError(f"Unsupported depth at {src} {oid}")
        if ("Estimated center depth" in note) != (a is not None or b is not None):
            raise ValueError(f"Stale estimate text at {src} {oid}")
        if extra.get("flags"):
            reason = " | ".join(FLAGS[f] for f in extra["flags"])
            if extra.get("section"):
                m = index["sources"]["wet_sections"]
            query = urlencode(dict(objectIds=oid, outFields=",".join(m["fields"]), returnGeometry="false", f="pjson"))
            url = f"../../grid/#{cells[i][0]}~mains~{src}-{oid}"
            out.writerow([src, oid, kind, " ".join(cells[i]), m["date"], reason, title, url, m["url"]+"/query?"+query])
    total = len(list(csv.reader(StringIO(result.getvalue())))) - 1
    if f"{total:,} flagged records" not in (HERE / "index.html").read_text(encoding="utf-8"):
        raise ValueError("Review the exception count in the illustrated report")
    return result.getvalue()


def ground(index, pack):
    from layers.grid_surface_check import load_screen, OUT

    screen = load_screen(index["sources"])
    totals = read(OUT)["counts"]
    locations = {}
    for key, rows in pack["cells"].items():
        for i in rows:
            locations.setdefault(i, key)
    result = StringIO()
    out = csv.writer(result, lineterminator="\n")
    out.writerow(["source", "object_id", "record", "result", "reported_surface_ft", "city_2018_navd88_ft",
                  "distance_ft", "usgs_2021_navd88_ft", "usgs_local_range_ft", "city_terrain_layer",
                  "row", "vertex", "atlas", "city_query", "terrain_source"])
    found = set()
    for i, (kind, src, oid, title, note, _, a, b, paths, extra) in enumerate(pack["rows"]):
        if src not in ("wet_manholes", "wet_catch"):
            continue
        key = (src[4:], oid)
        item = screen.get(key)
        detail = (extra or {}).get("ground")
        if not item and not detail:
            continue
        if key in found or not item or not detail or any(item[k] != detail[k] for k in detail):
            raise ValueError(f"Check the ground comparison at {src} {oid}")
        flagged = "ground" in extra.get("flags", [])
        if flagged != (item["reason"] == "conflict") or f"Surface elevation {item['rim']:.2f} ft." not in note:
            raise ValueError(f"Check the ground flag and surface at {src} {oid}")
        found.add(key)
        m = index["sources"][src]
        query = urlencode(dict(objectIds=oid, outFields=",".join(m["fields"]), returnGeometry="false", f="pjson"))
        out.writerow([src, oid, title, item["reason"], item["rim"], item["city"], item["distance"],
                      item["usgs"], item["spread"], item["source"], item["row"], item["vertex"],
                      f"../../grid/#{locations[i]}~mains~{src}-{oid}", m["url"]+"/query?"+query,
                      index["sources"][item["source"]]["url"]])
    if found != screen.keys():
        raise ValueError("Some ground comparisons are missing from the map")
    report = (HERE / "README.md").read_text(encoding="utf-8")
    for reason in ("insufficient", "within_one", "datum", "conflict", "other"):
        m, c = (totals[k]["counts"][reason] for k in ("manholes", "catch"))
        if f"| {m:,} | {c:,} | {m+c:,} |" not in report:
            raise ValueError("Check ground counts in report for " + reason)
    return result.getvalue()


def ground_chart(index, pack):
    from layers.grid_surface_check import load_screen, BASES

    sample = load_screen(index["sources"])["manholes", 3194]
    bars = [("Utility record · surface", sample["rim"], "#ff9ba5"),
            ("Cambridge terrain · 2018", sample["city"] + BASES[0], "#43e7c3"),
            ("USGS terrain · 2021", sample["usgs"] + BASES[0], "#ffcf6a")]
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 364">',
             '<title>Reported surface and two nearby elevations for manhole S61SMH7205</title>',
             '<rect width="640" height="364" fill="#102c38"/>',
             '<g fill="#faf9f3" font-family="sans-serif" font-size="24">',
             '<text x="32" y="43" font-weight="bold">Feet above City Base, if applicable</text>']
    for i, (name, value, color) in enumerate(bars):
        y = 94 + 88*i
        width = value*8.6
        lines.extend([f'<text x="32" y="{y}">{name}</text>',
                      f'<rect x="32" y="{y+14}" width="{width:.1f}" height="25" rx="3" fill="{color}"/>',
                      f'<text x="{width+46:.1f}" y="{y+35}" fill="{color}" font-weight="bold">{value:.2f}</text>'])
    lines.append('<text x="32" y="345" font-size="20">Terrain heights include the 11.65 ft offset.</text></g></svg>')
    return "\n".join(lines) + "\n"


def graphic(index, pack):
    # North up. Aggregate paths by evidence class. Rounding is for the overview only.
    def path(p):
        return "M" + " ".join(f"{round(x/200)+680},{480-round(y/200)}" for x, y in zip(p[::2], p[1::2]))
    bins = defaultdict(list)
    counts = defaultdict(Counter)
    for kind, src, _, _, _, _, a, b, paths, extra in pack["rows"]:
        if src != "wet_gravity" or kind == "retired":
            continue
        level = 3 if (extra or {}).get("flags") else int(a is not None) + int(b is not None)
        bins[level].extend(map(path, paths))
        counts[kind][level] += 1
    report = (HERE / "index.html").read_text(encoding="utf-8")
    for kind, label in [("sewer", "Sanitary"), ("combined", "Combined"), ("storm", "Storm"), ("all", "Total")]:
        group = sum(counts.values(), Counter()) if kind == "all" else counts[kind]
        print(kind, sum(group.values()), "unknown, one, both, review", [group[i] for i in range(4)])
        body = "".join(f"<td>{group[i]:,}</td>" for i in (2, 1, 0, 3))
        if f"<tr><td>{label}</td>{body}</tr>" not in report:
            raise ValueError(f"Review the {label} figures in the illustrated report")
    lines = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1360 960">',
             '<title>Cambridge gravity mains by depth evidence, December 2026</title>',
             '<rect width="1360" height="960" fill="#102c38"/>',
             '<path fill="#193e4c" stroke="#61818b" stroke-width="1.7" fill-rule="evenodd" d="' +
             "".join(map(path, index["outline"])) + '"/>']
    for i, (color, width) in enumerate([("#809dae", 1.55), ("#ffcf6a", 2.2), ("#43e7c3", 2.5), ("#ff8396", 4)]):
        lines.append(f'<path stroke="{color}" stroke-width="{width}" fill="none" stroke-linecap="round" d="' +
                     "".join(bins[i]) + '"/>')
    lines.extend(['<g fill="#f8f7ec" font-family="sans-serif" font-size="21">',
                  '<path d="M52 87V40m-9 17 9-17 9 17M44 895v10h264v-10" fill="none" stroke="#f8f7ec" stroke-width="3"/>',
                  '<text x="44" y="114">N</text><text x="43" y="885">1 mile</text></g>', '</svg>'])
    return "\n".join(lines)+"\n"


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true", help="Update both graphics and review lists")
    p.add_argument("--inputs", type=Path, help="Compare a downloaded input folder with the map")
    p.add_argument("--projects", action="store_true", help="Recheck DPW segments online")
    p.add_argument("--drawings", action="store_true", help="Recheck all selected CAD archives online")
    args = p.parse_args()
    index = read(GRID / "index.json")
    if args.inputs:
        source_check(args.inputs, index)
    if args.projects:
        with urlopen(read(ROOT / "layers/grid-references/provenance.json")["projectQuery"], timeout=90) as f:
            projects(json.load(f))
    if args.drawings:
        drawings()
    pack = read(GRID / "core.json.gz")
    for file, build in (("utility-review.csv", findings), ("depth.svg", graphic),
                        ("ground-review.csv", ground), ("ground.svg", ground_chart)):
        data = build(index, pack)
        dest = HERE / file
        if args.write:
            dest.write_text(data, encoding="utf-8")
        elif dest.read_text(encoding="utf-8") != data:
            raise ValueError("Review changes before regenerating " + file)


if __name__ == "__main__":
    main()
