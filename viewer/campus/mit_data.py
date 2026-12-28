"""Extract the MIT roof tiers from the local city snapshot."""

from pathlib import Path
import gzip, json, struct
from shapely import Polygon, make_valid, union_all
from shapely.geometry import MultiPolygon, GeometryCollection

ROOT = Path(__file__).resolve().parents[2]


# Inverse of the fitted transform in west-plan.mjs. x runs along Amherst Alley.
def plan(e, n):
    return (0.327541546 * e + 0.14924268 * n + 1116.60912, 0.149350267 * e - 0.327599821 * n - 2003.32139)


def parts(shape):
    if isinstance(shape, (MultiPolygon, GeometryCollection)):
        for part in shape.geoms:
            yield from parts(part)
    elif isinstance(shape, Polygon) and shape.area > 0.15:
        yield shape


def coords(poly):
    return [
        [[round(x, 2), round(z, 2)] for x, z in list(r.coords)[:-1]]
        for r in [poly.exterior, *poly.interiors]
    ]


# Individual display tiers fitted to roof breaks in the existing F-4 models.
# Units are plan points above each model's ground (2.778 US survey feet each).
WEST_TIERS = {
    3906: ("714-5", [11.8, 15.3, 20.5, 22.5, 23.7]),
    3861: ("699-18", [18.6, 19.9, 22, 25.7, 27.86]),
    4052: ("705-1", [19.1, 22, 29.2, 32.6, 35.8, 39, 42.17]),
    17510: ("702-2", [16.4, 17.8, 20.9, 23.94]),
    15701: ("742-1", [6.9, 8.5, 21.8, 24.2, 26.2, 26.7]),
    15706: ("737-2", [2.7, 6.4, 23.8, 26, 28.2]),
    3477: ("747-7", [7.7, 12.4, 15.3, 19.6, 22, 24.9]),
    17186: ("747-1", [4.9, 18, 54.1, 56.8, 61.7]),
    3659: ("703-6", [25.6, 27.5, 36.4, 39.4]),
    17179: ("703-2", [8, 11.6, 20.2, 25.3, 29.9, 32.15]),
    3741: ("728-1", [5.5, 7.4, 28.4, 31, 33, 35.5]),
    3474: ("747-8", [79.9, 87.8]),
    3478: ("747-6", [54.4, 61.3]),
    16937: ("737-1", [18.1, 19.2, 21.9]),
    3666: ("728-3", [5.8, 27.9, 30.6, 33.1]),
}


# Draw roof breaks in plan units. The domes and the Green Building are built
# using individual radial profiles and the elevations from the same tile.
EAST_TIERS = {
    3970: ("668-50", [8.8, 20.4, 22, 27, 31.08]),
    4207: ("672-6", [20.9, 27.1, 31.6, 34.2, 36.6, 38.4]),
    14016: ("680-14", [4, 18.4, 37.9, 41.7, 46.12]),
    14109: ("620-74", [8.7, 16.8, 23, 26.3, 83.2, 87.09]),
    17471: ("620-10", [15.5, 20.4, 98.7, 105, 106.93]),
    17773: ("643-6", [13.1, 18.8, 65.1, 71.29]),
    15502: ("643-8", [13.3, 19.8, 91.5, 96, 98.62]),
    17906: ("667-3", [37.3, 43.7, 47.7, 51.1]),
}


def roof_levels(rows, selection, tile):
    """Project each elevated face once, then join it to all tiers below it."""
    out = {}
    with (ROOT / f"walk/tiles/{tile}.bin").open("rb") as f:
        count, = struct.unpack("<I", f.read(4))
        for _ in range(count):
            row, ground, nv, nt = struct.unpack("<IfII", f.read(16))
            if row not in selection:
                f.seek(12 * (nv + nt), 1)
                continue
            bid, levels = selection[row]
            b = rows[row]
            if b[0] != bid or b[2] != "BLDG" or len(b[3]) != 1 or b[6][3] != tile:
                raise ValueError(f"Recheck MIT footprint {bid} at row {row}")
            points = [(*plan(e, n), (h - ground) / 2.778)
                      for e, n, h in struct.iter_unpack("<fff", f.read(12 * nv))]
            layers = {y: [] for y in levels}
            for face in struct.iter_unpack("<III", f.read(12 * nt)):
                tri = [points[i] for i in face]
                y = sum(p[2] for p in tri) / 3
                poly = Polygon([p[:2] for p in tri])
                if y > 1 and poly.area > 0.01:
                    layers[min(levels, key=lambda h: abs(h - y))].append(poly)
            tiers = []
            roofs = []
            for y in reversed(levels):
                if not layers[y]:
                    continue
                roofs.extend(layers[y])
                outline = union_all(roofs).buffer(.04, join_style="mitre").buffer(-.04, join_style="mitre")
                polygons = [coords(p) for p in parts(outline.simplify(.12)) if p.area > 1]
                if polygons:
                    tiers.append([y, polygons])
            out[row] = [bid, tiers[::-1]]
    if set(out) != set(selection):
        raise ValueError("Missing MIT roof model")
    return out


def extract():
    sites = json.load(gzip.open(ROOT / "walk/sites.dat"))
    rows = {b[4]: b for b in sites["B"]}
    for name, selection, tile in [("west", WEST_TIERS, "F-4"), ("east", EAST_TIERS, "G-4")]:
        roofs = roof_levels(rows, selection, tile)
        (Path(__file__).parent / f"{name}-roofs.json").write_text(
            json.dumps(roofs, separators=(",", ":"), sort_keys=True) + "\n"
        )

if __name__ == "__main__":
    extract()
