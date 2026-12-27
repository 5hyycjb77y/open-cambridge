"""Build the shared traffic geography from the pinned City street snapshot."""

import argparse
from collections import Counter, defaultdict
import json
from math import dist
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import streets
from shapely.geometry import LineString


CONNECTORS = {
    "Antrim St", "Ash St", "Beacon St", "Belmont St", "Blanchard Rd",
    "Cameron Ave", "Columbia St", "Coolidge Ave", "DeWolfe St", "Ellery St",
    "Fawcett St", "Fayette St", "Fulkerson St", "Grove St", "Hawthorn St",
    "Inman St", "Lee St", "Plympton St", "Somerville Ave", "Third St",
    "Vassal Ln", "Wadsworth St", "Windsor St",
}
APPROACHES = set("""
    Bennett_St_1 Univers_Rd_2 Peabody_St_3 Massach_Ave_50 Kirklan_St_13
    Gerrys-Lnd_3 Gerrys_Lnd_2 Memoria_Dr_46 Memoria_Dr_47
    Sidney_St_Ext_1 Sidney_St_15 Green_St_4 Green_St_5 Green_St_6
    Green_St_7 Green_St_8 Green_St_9 Pleasan_St_17
    North_First_St_1-1 North_First_St_1 Museum_Way_1 Museum_Way_2
    Webster_Ave_10 Webster_Ave_11 Warren_St_1 Lambert_St_1 Springf_St_1
    Homer_Ave_1 Thorndi_St_1 New_St_1 New_St_2 Pearl_St_23 Pearl_St_22
    Trowbri_St_1A Trowbri_St_1 Trowbri_St_2 Trowbri_St_3 Trowbri_St_4
""".split())

STUDIES = {
    ("Broadway", "Trowbridge St"): "broadway-trowbridge",
    ("Broadway", "Ellery St"): "broadway-ellery",
    ("Broadway", "Fayette St"): "broadway-fayette",
    ("Broadway", "Inman St"): "broadway-inman",
    ("Broadway", "Prospect St"): "broadway-prospect",
    ("Broadway", "Columbia St"): "broadway-columbia",
    ("Broadway", "Windsor St"): "broadway-windsor",
    ("Cambridge St", "Prospect St"): "cambridge",
    ("Cambridge St", "Warren St"): "cambridge-warren",
    ("Cambridge St", "Lambert St"): "cambridge-lambert",
    ("Cambridge St", "Columbia St"): "cambridge-webster",
    ("Cambridge St", "Windsor St"): "cambridge-windsor",
    ("Hampshire St", "Prospect St"): "hampshire",
    ("Broadway", "Hampshire St"): "broadway-hampshire",
    ("Broadway", "Portland St"): "broadway-portland",
    ("Kirkland St", "Quincy St"): "kirkland-quincy",
}

GROUPS = (
    ("Broadwa_27",), ("Cambrid_St_13",), ("Cambrid_St_10",),
    ("Broadwa_45",), ("Sparks_St_7",), ("Mt-A_St_42",),
    ("Massach_Ave_117",), ("Ames_St_1",), ("Wadswor_St_1",),
    ("Green_St_8",), ("Binney_St_7",), ("Waterho_St_4",),
    ("Main_St_17", "Main_St_18"),
    ("Cambrid_St_1", "Cambrid_St_1-2", "Monsign-O_Hwy_5"),
    ("Cambrid_St_54", "Cambrid_St_55", "Massach_Ave_47"),
    ("Land_Blv_1", "Land_Blv_2", "Land_Blv_8"),
    ("Gerrys-Lnd_3", "Gerrys_Lnd_2", "Gerrys-L_Rd_4", "Eliot_Cir_1"),
    ("Brookli_St_1", "Brookli_St_2", "Brookli_St_23", "Brookli_St_24", "Brookli_St_25"),
    ("Concord_Tpk_1", "Concord_Tpk_2", "Concord_Tpk_4", "Concord_Tpk_5",
     "Concord_Tpk_6", "Concord_Tpk_9", "Concord_Tpk_12", "Concord_Tpk_13",
     "Alewife-B_Pkwy_5", "Alewife-B_Pkwy_6", "Alewife-B_Pkwy_7", "Alewife-B_Pkwy_8",
     "Alewife-B_Pkwy_9", "Alewife-B_Pkwy_10", "Alewife-B_Pkwy_11", "Alewife-B_Pkwy_19"),
)

DIRECTIONS = {"0": "both", "1": "forward", "-1": "reverse", "": "unknown"}
FORWARD_EXCEPTIONS = {
    "Massach_Ave_119", "Memoria_Dr_6", "Memoria_Dr_8", "Memoria_Dr_12", "Memoria_Dr_16",
}
BROADWAY_DETOUR = {"Broadwa_3", "Broadwa_4"}
DIRECTION_FILLS = {
    "Broadwa_1": ("both", "inventory"),
    "Broadwa_2": ("reverse", "detour"),
    "Cambrid_St_1-1": ("both", "obrien"),
    "Cambrid_St_32": ("both", "inventory"),
    "Cambrid_St_32-1": ("both", "inventory"),
    "Chauncy_St_2": ("reverse", "inventory"),
    "Main_St_1": ("both", "inventory"),
    "Main_St_2": ("both", "inventory"),
    "Massach_Ave_11": ("both", "inventory"),
    "Massach_Ave_18": ("both", "inventory"),
    "Memoria_Dr_4": ("both", "inventory"),
    "Memoria_Dr_48": ("forward", "ramps"),
    "Memoria_Dr_51": ("reverse", "ramps"),
    "Monsign-O_Hwy_5-1": ("both", "obrien"),
    "Monsign-O_Hwy_6": ("both", "obrien"),
    "Monsign-O_Hwy_13": ("both", "obrien"),
    "Mt-A_St_1": ("reverse", "auburn"),
    "Mt-A_St_43": ("reverse", "auburn"),
    "North_First_St_1-1": ("both", "obrien"),
    "Putnam_Ave_6": ("both", "inventory"),
    "Rindge_Ave_18": ("both", "inventory"),
}


def local(point):
    return [v / 10 for v in streets.xy(*point)]


def centerlines():
    path = streets.source(ROOT / "sources", "TRANS_Centerlines", False)
    fields = ["ID", "Street", "Direction", "MajorRoad"]
    for rec, shape in streets.read(path, fields, Counter()):
        if not (rec.MajorRoad or rec.Street in CONNECTORS or rec.ID in APPROACHES):
            continue
        line, *rest = streets.lines(shape)
        for part in rest:
            if part[0] != line[-1]:
                raise ValueError(f"Disconnected multipart street: {rec.ID}")
            line.extend(part[1:])
        direction = "forward" if rec.ID in FORWARD_EXCEPTIONS else DIRECTIONS[rec.Direction]
        if rec.ID in BROADWAY_DETOUR:
            if direction != "both":
                raise ValueError(f"Recheck temporary Broadway detour for {rec.ID}")
            direction = "reverse"
        if rec.ID in DIRECTION_FILLS:
            if direction != "unknown":
                raise ValueError(f"Recheck supplemental direction for {rec.ID}")
            direction = DIRECTION_FILLS[rec.ID][0]
        points = streets.flatline(line)
        xy = [[x / 10, y / 10] for x, y in zip(points[::2], points[1::2])]
        yield tuple(line[0]), tuple(line[-1]), dict(
            id=rec.ID, name=rec.Street, xy=xy, direction=direction, roadClass=rec.MajorRoad)


def check_central(edges):
    transit = json.loads((ROOT / "data/central-transit.json").read_text(encoding="utf-8"))
    intersections = {node["node"]: node for node in transit["intersections"]}
    for link in transit["roads"]:
        a, b, road = edges[link["id"]]
        for point, node in ((a, link["from_node"]), (b, link["to_node"])):
            site = intersections[node]
            if road["name"] not in site["name"].split(" & ") or dist(local(point), site["point"]) > 4:
                raise ValueError(f"Central Square crosswalk mismatch at City intersection {node}")


def reporting_groups(edges):
    groups, markers = {}, {}
    for group in GROUPS:
        ends = frozenset(p for key in group for p in edges[key][:2])
        if len(group) == 1:
            line = LineString(edges[group[0]][2]["xy"])
            midpoint = line.interpolate(0.5, normalized=True)
            markers[ends] = [round(v, 1) for v in midpoint.coords[0]]
        else:
            markers[ends] = local(tuple(sum(axis) / len(ends) for axis in zip(*sorted(ends))))
        for point in ends:
            if point in groups:
                raise ValueError(f"Overlapping reporting groups at {point}")
            groups[point] = ends
    return groups, markers


def build_network():
    edges = {road["id"]: (a, b, road) for a, b, road in centerlines()}
    check_central(edges)
    groups, markers = reporting_groups(edges)
    incident = defaultdict(list)
    for a, b, road in edges.values():
        if a in groups and b in groups[a]:
            continue
        for point in (a, b):
            incident[groups.get(point, (point,))].append(road)
    junctions, ids = [], {}
    for ends, legs in incident.items():
        names = Counter(leg["name"] for leg in legs)
        if len(legs) < 3 or len(names) < 2:
            continue
        study = next((slug for pair, slug in STUDIES.items() if names.keys() >= set(pair)), None)
        x, y = markers[ends] if ends in markers else local(ends[0])
        key = f"j{round(x * 10)}_{round(y * 10)}"
        name = " & ".join(sorted(names, key=lambda n: (-names[n], n)))
        junctions.append(dict(id=key, xy=[x, y], name=name, study=study))
        for point in ends:
            ids[point] = key
    roads = []
    for a, b, road in edges.values():
        start, end = ids.get(a), ids.get(b)
        if start == end:
            start = end = None
        roads.append({**road, "from": start, "to": end})
    if len({j["id"] for j in junctions}) != len(junctions):
        raise ValueError("Duplicate junction marker")
    if Counter(j["study"] for j in junctions if j["study"]) != Counter(STUDIES.values()):
        raise ValueError("Study sites do not match the street network")
    return dict(roads=roads, junctions=junctions)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    network = build_network()
    args.output.write_text(json.dumps(network, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(network['roads'])} roads, {len(network['junctions'])} junctions")
