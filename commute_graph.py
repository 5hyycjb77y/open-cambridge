"""Write the street network that My commute uses to find a route.

    python3 commute_graph.py           write walk/commute-graph.json.gz
    python3 commute_graph.py --check   compare that file with the City's centerlines

Source: sources/TRANS_Centerlines.shp.zip, with the repairs in traffic/build.py.
Needs requirements.txt. viewer/commute-route.mjs explains how the file is read.
"""
import argparse
import collections
import gzip
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "traffic"))
import build  # noqa: E402  traffic/build.py

OUTPUT = ROOT / "walk/commute-graph.json.gz"
SAME = 1.5  # ft. Line ends this close are one corner
NEAR = 60  # ft. The largest gap traffic/build.py closes between two lines
# The City calls the Memorial Drive bridge over the BU Bridge rotary plain "Memorial Dr",
# like the ramps beside it. Its own name keeps walkers and bikes off it.
RENAMED = {"Memoria_Dr_1": "Memorial Dr overpass"}
# One-way lines that run against the street they belong to. Their neighbors show the way:
# Highland Ave and Pearl St would each meet head on, and traffic on River St could not
# reach Central Square. The Land Blvd and Memorial Dr lines are the southbound link and
# the eastbound river side, where the City file has both sides of the road going west.
# Checked December 28, 2026 against the one-way directions in OpenStreetMap, where both map the line.
REVERSED = {"Highlan_Ave_3", "Pearl_St_14", "River_St_15", "Land_Blv_8", "Memoria_Dr_47",
            "Memoria_Dr_6", "Memoria_Dr_8", "Memoria_Dr_12", "Memoria_Dr_16", "Memoria_Dr_18", "Memoria_Dr_20", "Memoria_Dr_53"}


def follow(points, start, end):
    """The City's own points, running from one corner to the other."""
    points = [p for i, p in enumerate(points) if not i or math.dist(p, points[i - 1]) > 0.05]
    miss = lambda ps: math.dist(ps[0], start) + math.dist(ps[-1], end)
    if miss(points[::-1]) < miss(points):
        points.reverse()
    first = math.dist(points[0], start) <= SAME
    last = math.dist(points[-1], end) <= SAME
    return [start, *points[first:len(points) - last], end]


def network():
    """Streets with every line starting and ending exactly on a corner."""
    shapes = {}
    footbridges = []
    for a, shape in build.read_shapes("TRANS_Centerlines"):
        points = [(x - build.OX, y - build.OY) for x, y in shape.points]
        shapes[a["ID"]] = points
        if "Footbridge" in a["Street"]:
            footbridges.append((a, points))
    streets = build.load_streets()
    # load_streets() leaves a few corners with two numbers at one spot, which would break
    # Beacon St, Walden St and others in half. Give each spot one number.
    spots, number = [], {}

    def corner(p, reach=SAME):
        near = min(((math.dist(p, q), i) for i, q in enumerate(spots)), default=(math.inf, 0))
        if near[0] <= reach:
            return near[1]
        spots.append(p)
        return len(spots) - 1

    for s in streets:
        for node, p in ((s["a"], s["pts"][0]), (s["b"], s["pts"][-1])):
            if node not in number:
                number[node] = corner(p)
    edges = []
    for s in streets:
        a, b, points = number[s["a"]], number[s["b"]], shapes[s["id"]]
        # One piece of Monsignor O'Brien Hwy got the same corner at both ends.
        if a == b and math.dist(points[0], points[-1]) > SAME:
            a, b = corner(points[0]), corner(points[-1])
        # A blank direction, on 51 lines, counts as two-way.
        way = int(s["dir"]) if str(s["dir"]).strip() in ("1", "-1") else 0
        edges.append((RENAMED.get(s["id"], s["street"]) or "Unnamed street", a, b,
                      -way if s["id"] in REVERSED else way, int(s["major"]), 0, points))
    # Footbridges come last, so they cannot change the repairs above.
    for a, points in footbridges:
        edges.append((a["Street"].strip(), corner(points[0], NEAR), corner(points[-1], NEAR), 0, 0, 1, points))
    one_way = {s["id"] for s in streets if str(s["dir"]).strip() in ("1", "-1")}
    if missing := (RENAMED.keys() - {s["id"] for s in streets}) | (REVERSED - one_way):
        raise SystemExit(f"The City file changed. Recheck {', '.join(sorted(missing))}")
    return [(*e[:6], follow(e[6], spots[e[1]], spots[e[2]])) for e in edges]


def pack(edges):
    names = sorted({e[0] for e in edges})
    index = {n: i for i, n in enumerate(names)}
    tenths = lambda points: [round(v * 10) for p in points for v in p]
    return {"names": names, "edges": [[index[n], a, b, way, kind, foot, tenths(points)]
                                      for n, a, b, way, kind, foot, points in edges]}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="Compare the file with the City's centerlines. Write nothing")
    args = parser.parse_args()
    graph = pack(network())
    # Compressed bytes vary between zlib versions. Compare what is inside.
    current = OUTPUT.is_file() and json.loads(gzip.decompress(OUTPUT.read_bytes())) == graph
    if args.check and not current:
        raise SystemExit(f"Stale: {OUTPUT.name}. Run python3 commute_graph.py")
    if not current:
        raw = json.dumps(graph, separators=(",", ":"), ensure_ascii=False).encode()
        OUTPUT.write_bytes(gzip.compress(raw, compresslevel=9, mtime=0))
    ways = collections.Counter(e[3] != 0 for e in graph["edges"])
    corners = {n for e in graph["edges"] for n in e[1:3]}
    print(f"{len(graph['edges'])} street lines, {ways[True]} of them one-way, {len(corners)} corners, "
          f"{sum(e[5] for e in graph['edges'])} footbridge, {OUTPUT.stat().st_size // 1024} KB.")


if __name__ == "__main__":
    main()
