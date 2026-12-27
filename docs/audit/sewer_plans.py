"""Check dated sewer drawings against the shipped atlas. Keep the two records separate."""
import argparse
from collections import Counter
import csv
from decimal import Decimal, ROUND_HALF_UP
import gzip
from hashlib import sha256
from io import StringIO
import json
from math import atan2, degrees
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
GRID = ROOT / "grid"
sys.path.insert(0, str(ROOT))
from layers.grid_water import _read

READINGS = HERE / "sewer-readings.csv"
SOURCES = HERE / "sewer-sources.csv"
BUNDLE = GRID / "sewer-plans.mjs"
BEARINGS = "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split()
FIELDS = ("source_key page sheet location plan_status printed_id manhole_oid main_oid end bearing "
          "rim_ft invert_ft diameter_in section confidence note").split()
DERIVED = ("plan_depth_ft plan_center_ft dpw_pipe_invert_ft dpw_surface_ft gis_center_ft "
           "dpw_manhole dpw_main link_check atlas drawing").split()


def check(test, message):
    if not test:
        raise ValueError(message)


def feet(value):
    return "" if value is None else str(Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def elevation(text, label):
    match = re.search(rf'{label} (-?\d+\.\d+) ft', text)
    return match[1] if match else ""


def get_rows(file):
    with file.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def sources(fetch):
    items = {}
    checked = {}
    for r in get_rows(SOURCES):
        key = r.pop("source_key")
        check(key not in items and all(r.values()), f"Duplicate or incomplete source {key}")
        url = r["url"]
        check(urlsplit(url).netloc == "www.cambridgema.gov" and url.startswith("https://"), url)
        check(re.fullmatch(r"[a-f0-9]{64}", r["sha256"]), f"Missing digest {key}")
        check(re.fullmatch(r"\d{4}(-\d{2}(-\d{2})?)?", r["date"]), f"Check issue date {key}")
        if fetch and url not in checked:
            print("Checking", url, flush=True)
            with urlopen(url, timeout=120) as stream:
                checked[url] = sha256(stream.read()).hexdigest()
        if url in checked:
            check(r["sha256"] == checked[url], f"Review changed drawing {url}")
        items[key] = r
    return items


def snapshot(folder):
    if not folder:
        return None
    index = json.loads((GRID / "index.json").read_text())["sources"]
    result = {}
    for key in ("manholes", "gravity", "sections"):
        source, rows = _read(folder / "city-wet", key)
        check(index["wet_"+key]["sha256"] == source["sha256"], f"Snapshot mismatch for {key}")
        result[key] = {r["attributes"]["OBJECTID"]: r["attributes"] for r in rows}
    return result


def reading(r, source, mains, holes, cells, raw):
    m, h = int(r["main_oid"]), int(r["manhole_oid"])
    main, hole = mains[m], holes[h]
    index = ["start", "end"].index(r["end"])
    label = f"{m} {r['end']} at {h}"
    check(main[0] in ("sewer", "combined") and hole[0] == "manhole", label)
    check(not main[9].get("clipped") and len(main[8]) == 1, f"Clipped or split {label}")
    path = main[8][0]
    x, y, u, v = path[:4] if not index else path[-2:] + path[-4:-2]
    check([x, y] == hole[8][0], f"Wrong endpoint {label}")
    heading = degrees(atan2(u-x, v-y))
    delta = (heading - BEARINGS.index(r["bearing"]) * 22.5 + 180) % 360 - 180
    check(abs(delta) <= 45, f"Check branch {label} {heading:.1f} vs {r['bearing']}")
    main_id, hole_id = main[3].split(" · ")[1], hole[3].split(" · ")[1]
    match = main[9]["ends"][index]
    if match == "match":
        check(main_id.split("_")[index] == hole_id, label)
    upstream = "Upstream" if not index else "Downstream"
    invert = elevation(main[4], upstream + " invert")
    rim = elevation(hole[4], "Surface elevation")
    if raw:
        pipe, node = raw["gravity"][m], raw["manholes"][h]
        check(pipe["FACILITYID"] == main_id and node["FACILITYID"] == hole_id, label)
        check(feet(pipe[upstream.upper()+"INVERT"]) == invert, f"Pipe invert {label}")
        check(feet(node["SURFACEELEVATION"]) == rim, f"Surface {label}")
        if main[9].get("section") == "circular":
            check(raw["sections"][m]["PIPESHAPE"] == "CIR", label)
    check(r["confidence"] in ("low", "medium", "high"), label)
    check(r["plan_status"] in ("existing", "record", "record-existing"), label)
    check(all(r[k] for k in ("location", "note", "sheet", "invert_ft")), label)
    depth = center = None
    if r["rim_ft"]:
        depth = Decimal(r["rim_ft"]) - Decimal(r["invert_ft"])
        check(0 < depth < 100, f"Check transcription {label}")
        # A plan dimension never supplies a missing GIS measurement, or vice versa.
        if (r["section"] == "circular" and r["diameter_in"] and r["confidence"] != "low"
                and match == "match" and main[9].get("section") == "circular"
                and main[5] == float(r["diameter_in"]) and not main[9].get("flags")):
            radius = Decimal(r["diameter_in"]) / 24
            check(depth > radius * 2, f"Insufficient depth {label}")
            center = depth - radius
    page = int(r["page"] or 1)
    check(page > 0, label)
    url = source["url"]
    if url.lower().endswith(".pdf"):
        url += f"#page={page}"
    else:
        check(page == 1, label)
    r.update(plan_depth_ft=feet(depth), plan_center_ft=feet(center), dpw_pipe_invert_ft=invert,
             dpw_surface_ft=rim, gis_center_ft=feet(main[6+index]), dpw_manhole=hole_id,
             dpw_main=main_id, link_check=match, drawing=url,
             atlas=f"../../grid/#{cells[m]}~mains~depth~wet_gravity-{m}")


def results(rows, refs):
    out = StringIO()
    writer = csv.DictWriter(out, FIELDS+DERIVED, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    yield READINGS, out.getvalue()
    # Only ship columns actually displayed in the atlas.
    keys = FIELDS + DERIVED[:3] + ["link_check", "atlas", "dpw_manhole", "dpw_main"]
    pack = [{k: r[k] for k in keys if r[k]} for r in rows]
    def module(data):
        return "[\n" + ",\n".join(json.dumps(d, ensure_ascii=False) for d in data) + "\n]"
    yield BUNDLE, ("// Generated by docs/audit/sewer_plans.py from dated public drawings.\n"
                   "export const sewerSources = " + json.dumps(refs, indent=2, ensure_ascii=False)
                   + ";\nexport const sewerReadings = " + module(pack) + ";\n")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--inputs", type=Path, help="Also check original DPW snapshots")
    cli.add_argument("--fetch", action="store_true", help="Recheck public drawing bytes")
    cli.add_argument("--write", action="store_true", help="Recalculate CSV columns and atlas module")
    args = cli.parse_args()
    refs, raw = sources(args.fetch), snapshot(args.inputs)
    with gzip.open(GRID / "core.json.gz") as f:
        data = json.load(f)
    mains, holes, cells = {}, {}, {}
    for row in data["rows"]:
        if row[1] == "wet_gravity":
            mains[row[2]] = row
        elif row[1] == "wet_manholes":
            holes[row[2]] = row
    for cell, ids in data["cells"].items():
        for i in ids:
            row = data["rows"][i]
            if row[1] == "wet_gravity":
                cells.setdefault(row[2], cell)
    rows = get_rows(READINGS)
    seen = set()
    frequency = Counter((r["main_oid"], r["end"]) for r in rows)
    for r in rows:
        key = (r["main_oid"], r["end"], r["source_key"])
        check(key not in seen, f"Resolve duplicate reading {key}")
        seen.add(key)
        reading(r, refs[r["source_key"]], mains, holes, cells, raw)
        if frequency[key[:2]] > 1:
            r["plan_center_ft"] = ""
    print(len(frequency), "distinct mapped ends,", len({r["url"] for r in refs.values()}),
          "source files,", len({(r["drawing"], r["sheet"]) for r in rows}), "sheets")
    check(set(refs) == {r["source_key"] for r in rows}, "Orphan drawing")
    for path, content in results(rows, refs):
        if args.write:
            path.write_text(content, encoding="utf-8")
        else:
            check(path.read_bytes() == content.encode(), f"Rebuild {path.name}")
    print(len(rows), "readings at", len({r["manhole_oid"] for r in rows}), "manholes on",
          len({r["main_oid"] for r in rows}), "mains")
    for field in ("plan_depth_ft", "plan_center_ft"):
        valid = list({(r["main_oid"], r["end"]): r for r in rows if r[field]}.values())
        paired = Counter(r["main_oid"] for r in valid)
        print(field, len(valid), "including", sum(n == 2 for n in paired.values()), "pairs,",
              sum(not r["dpw_pipe_invert_ft"] for r in valid), "without GIS pipe invert,",
              sum(not r["gis_center_ft"] for r in valid), "without GIS center")


if __name__ == "__main__":
    main()
