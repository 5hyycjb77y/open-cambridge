"""Check dated sewer drawings against the shipped atlas. Keep the two records separate."""
import argparse
from collections import Counter, defaultdict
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

from river_positions import validate as check_positions
from sewer_city import years as check_years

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
           "dpw_manhole dpw_main link_check atlas drawing dpw_diameter_in main_year manhole_year plan_minus_gis_center_ft "
           "gis_surface_minus_pipe_ft plan_minus_gis_invert_depth_ft").split()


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
    check(r["plan_status"] in ("existing", "record", "record-existing", "markup"), label)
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
    # Compare two differences, never elevations from different sources. Keep
    # this diagnostic separate from the atlas's stricter test for drawing a pipe.
    gis_drop = contrast = None
    if (match == "match" and depth is not None and rim and invert
            and Decimal(rim) and Decimal(invert) and Decimal(rim) > Decimal(invert)):
        gis_drop = Decimal(rim) - Decimal(invert)
        contrast = depth - gis_drop
    r.update(gis_surface_minus_pipe_ft=feet(gis_drop), plan_minus_gis_invert_depth_ft=feet(contrast))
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
             dpw_diameter_in="" if not main[5] else f"{main[5]:g}",
             atlas=f"../../grid/#{cells[m]}~mains~depth~wet_gravity-{m}")


def status_check(mains, cited):
    # Closed reaches on C-32 and the retained terminal have no linked depth.
    statuses = {}
    for item in get_rows(HERE / "concord-status.csv"):
        oid = int(item["main_oid"])
        main = mains[oid]
        check(item["mapped_id"] in main[3].split(" · "), f"Check C-32 pipe {oid}")
        status = {"ABN": "Abandoned.", "IS": "In service."}[item["mapped_status"]]
        check(main[4].startswith(status), f"Changed C-32 status {oid}")
        check(oid not in statuses, f"Duplicate C-32 pipe {oid}")
        cited.update((item["source_key"], item["other_source"]))
        statuses[oid] = {k: item[k] for k in ("note_or_detail", "match_confidence", "note")}
    return statuses


def separate_studies(mains, holes, cited):
    # A generic invert at a junction cannot supply an individual branch.
    for row in get_rows(HERE / "sewer-structures.csv"):
        cited.add(row["source_key"])
        h = holes[int(row["manhole_oid"])]
        check(h[0] == "manhole" and h[3].startswith(("Sanitary", "Combined")), row["location"])
        if row["printed_id"]:
            check(h[3].endswith(" · "+row["printed_id"]), row["location"])
    for row in get_rows(HERE / "fresh-pond-structures.csv"):
        cited.add(row["source_key"])
        label = row["profile_id"]
        if row["candidate_manhole_oid"]:
            h = holes[int(row["candidate_manhole_oid"])]
            check(h[3].endswith(" · "+row["candidate_facility_id"]), label)
            for k, field in (("rim", "Surface"), ("invert", "Invert")):
                value = row["candidate_dpw_"+k+"_ft"]
                if value:
                    check(feet(value) == elevation(h[4], field+" elevation"), label)
        if row["recorded_depth_ft"]:
            depth = Decimal(row["recorded_rim_ft"]) - Decimal(row["recorded_invert_ft"])
            check(depth == Decimal(row["recorded_depth_ft"]), label)
        if row["dpw_minus_profile_invert_ft"]:
            delta = Decimal(row["candidate_dpw_invert_ft"]) - Decimal(row["recorded_invert_ft"])
            check(delta == Decimal(row["dpw_minus_profile_invert_ft"]), label)
    for row in get_rows(HERE / "fresh-pond-inlet.csv"):
        cited.add(row["source_key"])
        m, h = mains[int(row["main_oid"])], holes[int(row["manhole_oid"])]
        check(m[0] == "storm" and m[5] == float(row["diameter_in"]) and row["end"] == "end"
              and m[8][-1][-2:] == h[8][0], row["location"])


def comparison_chart(rows):
    """One dot per paired center estimate. Stack close values without shifting them horizontally."""
    differences = sorted(Decimal(r["plan_minus_gis_center_ft"]) for r in rows if r["plan_minus_gis_center_ft"])
    lanes, dots = [], []
    for value in differences:
        x = 350 + 100 * float(value)
        lane = next((i for i, end in enumerate(lanes) if x-end > 14), len(lanes))
        if lane == len(lanes):
            lanes.append(x)
        lanes[lane] = x
        color = "#ffbf68" if abs(value) > 1 else "#52dcbc"
        dots.append(f'<circle cx="{x:.1f}" cy="{245-lane*15}" r="6.5" fill="{color}"/>')
    check(len(lanes) <= 11, "Resize the comparison chart")
    ticks = [f'<text x="{350+i*100}" y="287">{i:+d}</text>' for i in range(-3, 4) if i]
    lines = [f'<path d="M{350+i*100} 90v168" stroke="#496570"/>' for i in range(-3, 4)]
    over = sum(abs(v) > 1 for v in differences)
    return "\n".join([
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 350">',
        '<title>Drawing center depth minus GIS center depth in feet</title>',
        f'<desc>{over} out of {len(differences)} differences exceed one foot in either direction.</desc>',
        '<rect width="700" height="350" rx="12" fill="#102c38"/>',
        '<g font-family="sans-serif" font-size="21" text-anchor="middle" fill="#faf9f3">',
        '<text x="350" y="42" font-size="25" font-weight="bold">Drawing estimate minus GIS estimate · ft</text>',
        f'<text x="350" y="75" fill="#ffbf68">{over} of {len(differences)} ends differ by more than a foot</text>',
        *lines, '<path d="M350 90v168M50 258h600" stroke="#fff" stroke-opacity=".85"/>',
        *dots, *ticks, '<text x="350" y="287">0</text>',
        '<text x="163" y="328">← Drawing shallower</text>',
        '<text x="543" y="328">Drawing deeper →</text>',
        '</g></svg>', ''])


def results(rows, refs, statuses):
    yield HERE / "sewer-comparison.svg", comparison_chart(rows)
    out = StringIO()
    writer = csv.DictWriter(out, FIELDS+DERIVED, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    yield READINGS, out.getvalue()
    keys = [k for k in FIELDS + DERIVED if k not in {"drawing", "dpw_surface_ft"}]
    pack = [{k: r[k] for k in keys if r[k]} for r in rows]
    def module(data):
        return "[\n" + ",\n".join(json.dumps(d, ensure_ascii=False) for d in data) + "\n]"
    yield BUNDLE, ("// Generated by docs/audit/sewer_plans.py from dated public drawings.\n"
                   "export const sewerSources = " + json.dumps(refs, indent=2, ensure_ascii=False)
                   + ";\nexport const sewerStatus = " + json.dumps(statuses, indent=2, ensure_ascii=False)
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
    dates = check_years(rows, mains, holes)
    seen = set()
    diameters = defaultdict(set)
    for r in rows:
        if r["diameter_in"]:
            diameters[r["main_oid"]].add(Decimal(r["diameter_in"]))
    frequency = Counter((r["main_oid"], r["end"]) for r in rows)
    for r in rows:
        key = (r["main_oid"], r["end"], r["source_key"])
        check(key not in seen, f"Resolve duplicate reading {key}")
        seen.add(key)
        reading(r, refs[r["source_key"]], mains, holes, cells, raw)
        if frequency[key[:2]] > 1 or len(diameters[key[0]]) > 1:
            r["plan_center_ft"] = ""
        r["main_year"] = dates["gravity", int(r["main_oid"])]
        r["manhole_year"] = dates["manholes", int(r["manhole_oid"])]
        r["plan_minus_gis_center_ft"] = ""
        if r["plan_center_ft"] and r["gis_center_ft"]:
            diff = Decimal(r["plan_center_ft"]) - Decimal(r["gis_center_ft"])
            r["plan_minus_gis_center_ft"] = feet(diff)
    print(len(frequency), "distinct mapped ends,", len({r["url"] for r in refs.values()}),
          "source files,", len({(r["drawing"], r["sheet"]) for r in rows}), "sheets")
    cited = {r["source_key"] for r in rows}
    for report in (HERE / "huron-conflicts.csv", HERE / "concord-conflicts.csv"):
        for c in get_rows(report):
            cited.update((c["source_key_1"], c["source_key_2"]))
            check(c["value_1"] != c["value_2"], f"Review {c['printed_id']}")
            cases = [r for r in rows if r["manhole_oid"] == c["manhole_oid"]]
            if c["field"] == "rim_ft" and "proposed" not in (c["status_1"], c["status_2"]):
                check(cases and all(not r["rim_ft"] for r in cases), f"Disputed rim {c['printed_id']}")
    separate_studies(mains, holes, cited)
    statuses = status_check(mains, cited)
    check(set(refs) == cited, f"Check drawing keys {set(refs) ^ cited}")
    check_positions(holes, rows)
    for path, content in results(rows, refs, statuses):
        if args.write:
            path.write_text(content, encoding="utf-8")
        else:
            check(path.read_bytes() == content.encode(), f"Rebuild {path.name}")
    print(len(rows), "readings at", len({r["manhole_oid"] for r in rows}), "manholes on",
          len({r["main_oid"] for r in rows}), "mains")
    contrasts = [r for r in rows if r["plan_minus_gis_invert_depth_ft"]]
    print(len(contrasts), "rim-to-invert checks,", len({(r["main_oid"], r["end"]) for r in contrasts}),
          "ends,", sum(abs(Decimal(r["plan_minus_gis_invert_depth_ft"])) > 1 for r in contrasts), "over 1 ft")
    compared = [abs(Decimal(r["plan_minus_gis_center_ft"])) for r in rows if r["plan_minus_gis_center_ft"]]
    print(len(compared), "center comparisons,", sum(delta > 1 for delta in compared), "over 1 ft")
    for field in ("plan_depth_ft", "plan_center_ft"):
        valid = list({(r["main_oid"], r["end"]): r for r in rows if r[field]}.values())
        paired = Counter(r["main_oid"] for r in valid)
        print(field, len(valid), "including", sum(n == 2 for n in paired.values()), "pairs,",
              sum(not r["dpw_pipe_invert_ft"] for r in valid), "without GIS pipe invert,",
              sum(not r["gis_center_ft"] for r in valid), "without GIS center")


if __name__ == "__main__":
    main()
