"""Compare the map buildings with each other and with the City footprints. Needs shapely 2 (see requirements.txt).

Run python3 topo/match.py from the repository root after editing topo/outlines.json. It rewrites matches.csv,
year-leads.csv and filled.json. Then run topo/build.py. No network access.
"""
import csv
import gzip
import json
from collections import defaultdict
from pathlib import Path

import shapely as geo
from shapely.affinity import translate

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FOOT = 1200 / 3937
# Last year of field or photo evidence behind each date. See dates.json.
EVIDENCE = {"1943": 1943, "1949": 1949, "1956": 1956, "1970": 1971, "1978": 1979}
SAME = .5    # shared area over combined area, after a small shift
EMPTY = .3   # most of the old outline must be clear of buildings, wherever it is nudged
REACH = 10   # metres. USGS allows about 12 m of error at this scale.
LEAD = .6     # closer fit asked of a building listed in year-leads.csv
SMALL = 250  # square metres. Below this the maps use a standard square, not a footprint.


def polygon(rings):
    parts = [[(x * FOOT / 10, y * FOOT / 10) for x, y in zip(r[::2], r[1::2])] for r in rings]
    p = geo.Polygon(parts[0], parts[1:])
    return p if p.is_valid else geo.make_valid(p)


def load():
    old = json.loads((HERE / "outlines.json").read_text(encoding="utf-8"))["buildings"]
    old = {date: [(r[0], r[1], polygon(r[4])) for r in rows] for date, rows in old.items()}
    now = json.loads(gzip.decompress((ROOT / "walk/sites.dat").read_bytes()))["B"]
    now = [(b[4], b[0], geo.union_all([polygon(part) for part in b[3]])) for b in now if b[2] == "BLDG"]
    return old, now


SHIFTS = [(0, 0)] + [(r * dx, r * dy) for r in (REACH / 3, REACH * 2 / 3, REACH)
                     for dx, dy in ((1, 0), (.7, .7), (0, 1), (-.7, .7), (-1, 0), (-.7, -.7), (0, -1), (.7, -.7))]


def likeness(a, b):
    """Best shared-to-combined ratio while sliding a by up to REACH."""
    best = 0
    for dx, dy in SHIFTS:
        i = translate(a, dx, dy).intersection(b).area
        best = max(best, i / (a.area + b.area - i))
    return best


def cover(shape, tree, shapes):
    """Largest share of the outline under buildings, at any small shift."""
    near = geo.union_all([shapes[i] for i in tree.query(shape.buffer(REACH))])
    return max(translate(shape, *s).intersection(near).area for s in SHIFTS) / shape.area


def filled():
    """Land today that the 1885-86 survey drew as water, leaving out slivers within the survey's own error."""
    old = json.loads((HERE / "shoreline.json").read_text(encoding="utf-8"))["water"]
    atlas = json.loads((ROOT / "grid/index.json").read_text(encoding="utf-8"))["outline"]
    now = json.loads(gzip.decompress((ROOT / "walk/sites.dat").read_bytes()))["water"]
    city = polygon(atlas)
    old, now = (geo.union_all([polygon(p) for p in shapes]) for shapes in (old, now))
    land = old.intersection(city).difference(now.buffer(13)).buffer(-8).buffer(8)
    parts = sorted((p for p in geo.get_parts(land) if p.area > 4000), key=lambda p: -p.area)
    out = []
    for p in parts:
        p = p.simplify(1.5)
        out.append([round(p.area), [[round(v / FOOT * 10) for xy in r.coords[:-1] for v in xy]
                                    for r in (p.exterior, *p.interiors)]])
    return {"schema_version": 1, "fields": ["area_sq_m", "rings"], "land": out}


def main():
    old, now = load()
    (HERE / "filled.json").write_text(json.dumps(filled(), separators=(",", ":")) + "\n", encoding="utf-8")
    shapes = [b[2] for b in now]
    tree = geo.STRtree(shapes)
    years = {}
    with (ROOT / "data/building-dates.csv").open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            years[int(r["building_row"])] = r
    dates = sorted(old)
    rows, today = [], {}
    for date in dates:
        for name, symbol, p in old[date]:
            best = max(((likeness(p, shapes[i]), i) for i in tree.query(p.buffer(REACH))), default=(0, None))
            covered = cover(p, tree, shapes)
            result = "same" if best[0] >= SAME else "none" if covered < EMPTY else "changed"
            today[name] = (result, round(best[0], 2), now[best[1]] if best[1] is not None else None, round(covered, 2))
    # Link the same outline between dates, strongest pairs first, one shape per date.
    pairs = []
    for i, a in enumerate(dates):
        for b in dates[i + 1:]:
            t = geo.STRtree([p for *_, p in old[b]])
            for name, _, p in old[a]:
                pairs += [(s, name, old[b][j][0]) for j in t.query(p.buffer(REACH))
                          if (s := likeness(p, old[b][j][2])) >= SAME]
    group = {name: {name[:4]: name} for date in dates for name, *_ in old[date]}
    for s, a, b in sorted(pairs, key=lambda q: (-q[0], q[1], q[2])):
        if group[a] is not group[b] and not group[a].keys() & group[b].keys():
            joined = group[a] | group[b]
            for name in joined.values():
                group[name] = joined
    with (HERE / "matches.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["id", "map_date", "symbol", "area_sq_m", "today", "covered_today", "likeness", "building_row",
                    "building_id", *(f"same_{d}" for d in dates)])
        for date in dates:
            for name, symbol, p in old[date]:
                result, score, b, covered = today[name]
                hit = b if result == "same" else None
                w.writerow([name, date, symbol, round(p.area), result, covered, score, hit[0] if hit else "",
                            hit[1] if hit else "", *(group[name].get(d, "") for d in dates)])
    # A drawn building that fits today's footprint, against a later assessor year.
    first = defaultdict(list)
    for date in dates:
        for name, symbol, p in old[date]:
            result, score, b, _ = today[name]
            if score >= LEAD and p.area >= SMALL and b[2].area >= SMALL:
                first[b[0]].append((date, name, score))
    leads = []
    for row, seen in sorted(first.items()):
        r = years[row]
        built = int(r["assessed_year_built"] or 0)
        seen = [s for s in seen if built > EVIDENCE[s[0]]]
        if seen:
            leads.append([row, r["building_id"], r["primary_loc_id"], r["map_lot"], r["parcel_share_pct"], built, seen[0][0],
                          "|".join(s[1] for s in seen), max(s[2] for s in seen), r["inspect"]])
    with (HERE / "year-leads.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["building_row", "building_id", "primary_loc_id", "map_lot", "parcel_share_pct", "assessed_year_built",
                    "earliest_map_date", "map_buildings", "likeness", "inspect"])
        w.writerows(leads)
    print(len(today), "map buildings,", len({id(g) for g in group.values()}), "separate buildings,", len(leads), "year leads")


if __name__ == "__main__":
    main()
