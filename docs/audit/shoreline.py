"""Check the 1885–86 water and selected land overlays using the local City files."""
import argparse
from collections import Counter
import json
from pathlib import Path

import shapefile
from shapely import Polygon, union_all
from shapely.affinity import affine_transform, translate
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parents[2]
FOOT = 1200 / 3937  # US survey foot in metres


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def polygon(rings):
    """Convert flat arrays of tenths of a foot to local metres."""
    def points(r):
        if len(r) % 2:
            raise ValueError("Unpaired coordinate")
        return [(x * FOOT / 10, y * FOOT / 10) for x, y in zip(r[::2], r[1::2])]

    p = Polygon(points(rings[0]), [points(r) for r in rings[1:]])
    if not p.is_valid:
        raise ValueError(f"Invalid ring near {p.bounds}")
    return p


def check(condition, message):
    if not condition:
        raise ValueError(message)


def compare():
    survey = read("topo/shoreline.json")
    check((survey["usgs_scan"], survey["surveyed"], survey["crs"]) ==
          ("352499", "1885-86", "EPSG:2249"), "Review survey or coordinate system")
    x0, y0 = survey["origin_east_north"]
    check((x0, y0) == (761000, 2963000), "Review local origin")
    old = union_all([polygon(g) for g in survey["water"]])
    city = polygon(read("grid/index.json")["outline"])
    selected = read("topo/filled.json")["land"]
    pieces = [polygon(g) for _, g in selected]
    shown = union_all(pieces)
    check(len(pieces) == 20 and len(survey["water"]) == 15, "Review polygon counts")
    check(abs(sum(p.area for p in pieces) - shown.area) < 1, "Overlapping highlights")
    # Stored labels and areas computed from the displayed rings differ slightly.
    for (label, _), part in zip(selected, pieces):
        check(abs(label - part.area) < 25, f"Review highlighted area {label}")
    check(sum(label for label, _ in selected) == 1265759, "Review area labels")

    wet, water, types = [], [], Counter()
    with shapefile.Reader(str(ROOT / "sources/HYDRO_WaterBodies.shp.zip")) as reader:
        for feature in reader.iterShapeRecords():
            key = feature.record["TYPE"]
            types[key] += 1
            region = shape(feature.shape.__geo_interface__)
            check(region.is_valid, f"Invalid City polygon {feature.record.oid}")
            local = affine_transform(region, [FOOT, 0, 0, FOOT, -x0 * FOOT, -y0 * FOOT])
            (wet if key in ("WETAREA", "FWETAREA") else water).append(local)
    check(types == {"FWETAREA": 6, "WETAREA": 19, "WATER": 3, "POND": 26,
                    "RETENT": 15, "STREAM": 5}, "Review City water categories")
    open_water, wetlands = union_all(water), union_all(wet)
    check(shown.intersection(open_water).area < 1, "Highlights intersect open water")
    raw = old.intersection(city).difference(open_water)
    ha = 10000
    results = {
        "Selected area by ring": shown.area / ha,
        "Selected wet areas": shown.intersection(wetlands).area / ha,
        "All differences excluding open water": raw.area / ha,
        "All differences excluding open water and wet areas": raw.difference(wetlands).area / ha,
        "Outside selected polygons": raw.difference(shown).area / ha,
        "Selected outside direct overlay": shown.difference(raw).area / ha,
    }
    expected = (126.57, 0.85, 147.18, 145.62, 20.64, 0.03)
    for (label, area), target in zip(results.items(), expected):
        check(round(area, 2) == target, f"Review {label} at {area:.4f} ha")
        print(f"{label}: {area:.2f} ha")
    # Uniform shifts illustrate how much a positional offset can matter.
    for distance, bounds in [(13, (144.66, 150.54)), (31, (143.41, 156.15))]:
        areas = [translate(old, dx * distance, dy * distance).intersection(city)
                 .difference(open_water).area / ha
                 for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]]
        check((round(min(areas), 2), round(max(areas), 2)) == bounds, "Review shifts")
        print(f"Moving old water {distance} m: {min(areas):.2f} to {max(areas):.2f} ha")
    return city, open_water.intersection(city), raw, shown


def diagram(city, water, raw, shown):
    """Simplified display only. The comparison above uses unsimplified rings."""
    def path(shape, color):
        def coords(ring):
            return "M" + " ".join(f"{470+x/10:.1f},{353-y/10:.1f}" for x, y in ring.coords) + "Z"

        geom = shape.simplify(3)
        parts = [geom] if geom.geom_type == "Polygon" else geom.geoms
        drawing = "".join(coords(p.exterior) + "".join(map(coords, p.interiors))
                          for p in parts if p.geom_type == "Polygon" and p.area > 10)
        return f'<path fill="{color}" fill-rule="evenodd" d="{drawing}"/>'

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 700" role="img" aria-labelledby="label desc">
<title id="label">Cambridge water in the 1885–86 survey compared with City GIS</title>
<desc id="desc">Twenty highlighted areas total about 127 hectares. A direct overlay also catches many narrow strips and small inlets. The largest highlighted area is on the MIT riverfront.</desc>
<rect width="940" height="700" fill="#fffdf7"/>
{path(city, "#efebe0")}
{path(water, "#97cddd")}
{path(raw, "#cf622d")}
{path(shown, "#086c62")}
<g font-family="system-ui,sans-serif" fill="#1d3141">
<text x="28" y="37" font-size="24" font-weight="700">Where the 1885–86 survey showed water</text>
<g font-size="18">
<rect x="511" y="86" width="20" height="20" fill="#086c62"/><text x="543" y="102">20 areas highlighted on the map</text>
<rect x="511" y="121" width="20" height="20" fill="#cf622d"/><text x="543" y="137">Additional areas in a direct overlay</text>
<rect x="511" y="156" width="20" height="20" fill="#97cddd"/><text x="543" y="172">City water features, 2021 layer</text>
</g>
<path d="M195 210H287 M800 418L795 345 M769 496L717 438H686 M627 564L594 535H572" stroke="#253b47" fill="none" stroke-width="1.5"/>
<g font-weight="600" font-size="17" paint-order="stroke" stroke="#fffdf7" stroke-width="4">
<text x="294" y="216">Alewife</text>
<text x="794" y="335" text-anchor="middle">Miller’s River</text>
<text x="680" y="443" text-anchor="end">Kendall to East Cambridge</text>
<text x="566" y="540" text-anchor="end">MIT riverfront</text>
</g>
<path d="M32 610v8h100v-8" fill="none" stroke="#253b47" stroke-width="3"/>
<text x="82" y="603" text-anchor="middle" font-size="16">1 km</text>
<text x="28" y="666" font-size="16">USGS Boston sheet 352499 and Cambridge GIS · Small gaps may reflect map alignment or tides.</text>
</g></svg>
"""


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate shoreline.svg")
    args = parser.parse_args()
    data = compare()
    if args.write:
        Path(__file__).with_suffix(".svg").write_text(diagram(*data), encoding="utf-8")
