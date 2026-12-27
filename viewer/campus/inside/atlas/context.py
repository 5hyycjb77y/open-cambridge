"""Project city layers and campus markers into the walk's local metre frame."""

import gzip
import json
import math

from pyproj import Transformer, network
from shapely import Polygon, box, get_parts

US_FOOT = 1200 / 3937


def map_context(root, inside):
    """Match inside/build.py before adding metadata and background layers."""
    routes = json.loads((inside / "routes.json").read_bytes())
    rows = json.loads((inside / "buildings.json").read_bytes())
    east, north = routes["origin"]
    x0, z0 = routes["nodes"]["m7"][:2]
    x1, z1 = routes["nodes"]["m8"][:2]
    yaw = math.atan2(z1 - z0, x1 - x0)
    c, s = math.cos(yaw), math.sin(yaw)

    # Positions east and south of the graph's origin, then rotate so the
    # Infinite Corridor runs left to right. Keep the original marker intact.
    def local(u, v):
        x, z = (u - east) * US_FOOT - x0, (north - v) * US_FOOT - z0
        return round(c * x + s * z, 2), round(c * z - s * x, 2)

    network.set_network_enabled(False)
    project = Transformer.from_crs(4326, 2249, always_xy=True)
    for row in rows:
        row["xz"] = local(*project.transform(row["lon"], row["lat"]))

    # Streets, water and building ring vertices use the Walk tile frame.
    walk = root / "walk"
    metadata = json.loads((walk / "street-sources.json").read_bytes())
    assert metadata["crs"] == "EPSG:2249"
    e0, n0 = metadata["origin_ft"]
    units = metadata["xy_units_per_us_survey_foot"]

    def vertex(x, y):
        return local(x / units + e0, y / units + n0)

    def clip(parts, bounds, min_area, tolerance):
        # Cheap rejection in native Walk coordinates before projecting rings.
        u0, v0, u1, v1 = bounds.bounds
        corners = [
            (
                (east - e0 + (x0 + u * c - v * s) / US_FOOT) * units,
                (north - n0 - (z0 + u * s + v * c) / US_FOOT) * units,
            )
            for u in (u0, u1)
            for v in (v0, v1)
        ]
        xs, ys = zip(*corners)
        xmin, ymin, xmax, ymax = min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1
        shapes = []
        for poly in parts:
            if not poly or len(poly[0]) < 6:
                continue
            xs, ys = poly[0][::2], poly[0][1::2]
            if max(xs) < xmin or min(xs) > xmax or max(ys) < ymin or min(ys) > ymax:
                continue
            rings = [[vertex(x, y) for x, y in zip(r[::2], r[1::2])] for r in poly]
            g = Polygon(rings[0], rings[1:])
            if not g.is_valid:
                g = g.buffer(0)
            for piece in get_parts(g.intersection(bounds)):
                if piece.area <= min_area or piece.geom_type != "Polygon":
                    continue
                simple = piece.simplify(tolerance)
                shapes.append([list(r.coords)[:-1] for r in [simple.exterior, *simple.interiors]])
        return shapes

    streets = json.loads(gzip.decompress((walk / "streets.json.gz").read_bytes()))
    floor_bounds = box(-100, -250, 670, 220)
    ground = {
        key: clip(streets[key], floor_bounds, 1, 0.23)
        for key in ("roads", "islands", "walks", "footpaths", "drives")
    }
    ground["trees"] = []
    for x, y, r in streets["trees"]:
        u, v = vertex(x, y)
        if -100 < u < 670 and -250 < v < 220:
            ground["trees"].append((u, v, r))

    sites = json.loads(gzip.decompress((walk / "sites.dat").read_bytes()))
    footprints = (rings for _, _, kind, parts, *_ in sites["B"] if kind == "BLDG" for rings in parts)
    campus_bounds = box(-1490, -735, 1350, 390)
    base = {
        key: clip(parts, campus_bounds, 8, 0.57)
        for key, parts in [
            ("land", footprints),
            ("streets", streets["roads"]),
            ("rivers", sites["water"]),
        ]
    }
    return rows, ground, base
