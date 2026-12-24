"""Rebuild compact Open Cambridge street surfaces and navigation from City GIS."""
import argparse
import collections
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
import sys
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "vendor"))
import numpy as np
import shapefile
import shapely as geom
from shapely.geometry import shape

ORIGIN = 761000, 2963000
GRID = 0.1
TILE = 500
LAYER = {
    "HYDRO_WaterBodies": ("2021-07-27", 74, "6589a8b6773d6326e86f7b229098e5ab7157c402fb28e57776e41910d0510249"),
    "TRANS_Centerlines": ("2026-10-29", 2644, "0ad6890f293ee5199a4387030626ff25160cd280d4343df510b0d37824c3dd71"),
    "BASEMAP_Roads": ("2025-11-04", 205, "b26f8776c914a45cc89aaea5bc5a99e73bc6c336b7c605e6e0385c8c17c8c5cf"),
    "BASEMAP_Sidewalks": ("2026-02-13", 17085, "d1b933dbd5999d465c83a31aef7c9603e14e031cc8aaba55186cb5b1471acaf6"),
    "BASEMAP_ParkingLots": ("2025-07-07", 1533, "92ce0566505d9289ef31c0bd5636991969c09eacedd80e00c2fdbddd56ecbae8"),
    "BASEMAP_Driveways": ("2026-02-13", 8381, "7a9d957610234075332d09c952c0ef3f83ee69ad96e6422588c075a61b09210e"),
    "BASEMAP_PublicFootpaths": ("2025-08-05", 471, "f712846add33ca9bbd73f5fa254146245a18bbe2df6ba4cfe4f773e53b68cfc0"),
    "BASEMAP_Curbs": ("2025-08-05", 9681, "8b0e78602b86f731f3db30e7fbebb8d4bab9f7f2dc37163474a61957fe8c0f87"),
    "ENVIRONMENTAL_StreetTrees": ("2026-11-30", 43527, "201ee1bdfb322d93fdcf255e3f9e79c3b32addb92a31ded9408bf4b226630f26"),
    "INFRA_StreetLights": ("2025-10-06", 6157, "5ddff5db17e6765a6c478408653da9b89659640dc3dda7f1cbfcc94767ffd899"),
    "TRAFFIC_PavementMarkings": ("2025-08-25", 95791, "8dd15f28b55355ad81f5f4b91d1e4c5982e6db241a90ceff2874ce215f73fc98"),
}
# Optional geometry-preserving projections of the DBF attributes produced by
# make_cache.py. Only these archives and the City's full snapshots are accepted.
SLIM = {
    "BASEMAP_Roads": "f17c1d5a4fdf40072f6d9de4f2b7f3a76dfb127a3d4d01594d4ef7c757a6f8a3",
    "BASEMAP_Sidewalks": "94232f72e107cbe29e4427cdad5c0260574428def8e26a9def0ae3b88d77eeed",
    "BASEMAP_ParkingLots": "c8a51ed669c19ec1587a5f4745a266a56fd029427f227632a0287cb77eaa770b",
    "BASEMAP_Driveways": "1777cd79ac1b26cd6324bb55cab68b16655ed5bc0306ae92145013d61110a922",
    "BASEMAP_PublicFootpaths": "71d3b9eeec3773ab6e56c723931fab089baba97602f6f484f67b11122352a75d",
    "BASEMAP_Curbs": "8fd09599ce7b18633c217abe6ba7ac12d8ed38a9f22a580288e21176974d46ed",
    "ENVIRONMENTAL_StreetTrees": "573d899c5f8075585bb433d9f5660d5059297bc4f019cc8fa2b289e15aab4c62",
    "INFRA_StreetLights": "90b71789120dba497018ad75cf0e8395cd1c761213734f54b8e9aea5de14f590",
    "TRAFFIC_PavementMarkings": "627807fa50286c3b33a87d20b9f063fc399605a48f8cc94969ae7b8cab37a9cb",
}
METADATA = "https://www.cambridgema.gov/gis/gisdatadictionary/"
DOWNLOAD = "https://gis.cambridgema.gov/download/shp/"
PAINT_WIDTH = {"PM-CROSSWALK": .65, "PM-STOPLINE": 1.1, "PM-RAISE-CW": .65,
               "PM-DIRECTIONAL": .4, "PM-LANEMARKER": .38, "PM-YIELD": .4,
               "PM-PARKING": .32, "PM-BUFFER": .4, "PM-BIKE": .35}
POLYGONS = ("roads", "islands", "walks", "parking", "drives", "footpaths", "markings")


def source(folder, name, download):
    path = folder / (name + ".shp.zip")
    if not path.is_file():
        if not download:
            raise FileNotFoundError(f"Missing {path.name}. Use --fetch to download missing City sources.")
        with urllib.request.urlopen(DOWNLOAD + path.name, timeout=90) as response:
            raw = io.BytesIO(response.read())
    else:
        raw = path
    with zipfile.ZipFile(raw) as z:
        files = {name + ext: z.read(name + ext)
                 for ext in (".cpg", ".dbf", ".prj", ".shp", ".shx")}
    if hashlib.sha256(b"".join(files.values())).hexdigest() not in (LAYER[name][2], SLIM.get(name)):
        raise ValueError(name + " differs from this snapshot. Review its date and provenance.")
    crs = files[name + ".prj"]
    if b"NAD_1983_StatePlane_Massachusetts_Mainland_FIPS_2001_Feet" not in crs or b'UNIT["Foot_US",0.3048006096' not in crs:
        raise ValueError("Unexpected CRS for " + name)
    if not path.is_file():
        folder.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(".part")
        with zipfile.ZipFile(tmp, "w") as out:
            for key, data in files.items():
                out.writestr(zipfile.ZipInfo(key), data, compress_type=zipfile.ZIP_DEFLATED)
        tmp.replace(path)
    return path


def read(path, fields, stats):
    name = path.name.split(".")[0]
    with shapefile.Reader(str(path)) as r:
        if len(r) != LAYER[name][1]:
            raise ValueError("Unexpected row count for " + name)
        for record in r.iterRecords(fields=fields):
            try:
                obj = r.shape(record.oid)
            except shapefile.ShapefileException as err:
                if "non-empty" not in str(err):
                    raise
                obj = None
            if not obj or not obj.points:
                stats["empty_shapes"] += 1
                continue
            yield record, obj


def xy(x, y):
    return [round((x - ORIGIN[0]) * 10), round((y - ORIGIN[1]) * 10)]


def lines(s):
    for start, stop in zip(s.parts, [*s.parts[1:], len(s.points)]):
        p = s.points[start:stop]
        if len(p) >= 2:
            yield p


def flatline(points, tolerance=0):
    if tolerance and len(points) > 2:
        points = geom.LineString(points).simplify(tolerance).coords
    out = []
    for p in points:
        point = xy(*p[:2])
        if point != out[-2:]:
            out.extend(point)
    return out


def network(path, stats):
    nodes, rows = {}, []
    # Use matching endpoint coordinates instead of repeated municipal node numbers.
    for rec, s in read(path, ["Street", "MajorRoad"], stats):
        if not rec.Street.strip():
            stats["unnamed_segments"] += 1
            continue
        for points in lines(s):
            line = flatline(points)
            if len(line) < 4:
                raise ValueError("Unexpected collapsed centerline")
            a, b = tuple(line[:2]), tuple(line[-2:])
            rows.append([rec.Street, line, rec.MajorRoad, nodes.setdefault(a, len(nodes) + 1),
                         nodes.setdefault(b, len(nodes) + 1)])
    stats["nodes"] = len(nodes)
    return rows


def polys(g):
    if not g.is_empty:
        if g.geom_type == "Polygon":
            yield g
        elif g.geom_type in {"MultiPolygon", "GeometryCollection"}:
            for child in g.geoms:
                yield from polys(child)


def slices(g):
    # Divide long surfaces recursively so a local view need not triangulate the
    # entire city's connected pavement. Artificial seams must never be stroked.
    xmin, ymin, xmax, ymax = g.bounds
    if max(xmax - xmin, ymax - ymin) <= TILE:
        yield g
        return
    horizontal = xmax - xmin >= ymax - ymin
    a, b = (xmin, xmax) if horizontal else (ymin, ymax)
    mid = round((a + b) / 2)
    boxes = ((xmin - 1, ymin - 1, mid if horizontal else xmax + 1, ymax + 1 if horizontal else mid),
             (mid if horizontal else xmin - 1, ymin - 1 if horizontal else mid, xmax + 1, ymax + 1))
    for box in boxes:
        cut = geom.clip_by_rect(g, *box)
        if not cut.is_valid:
            cut = geom.make_valid(cut)
        for part in polys(cut):
            yield from slices(part)


def rings(g):
    return [[v for p in ring.coords[:-1] for v in xy(*p[:2])]
            for ring in (g.exterior, *g.interiors)]


def add_surface(g, tolerance, target, stats):
    if not g.is_valid:
        stats["source_repairs"] += 1
        g = geom.make_valid(g)
    # Preserve holes (e.g. islands and tree pits). Discard point/line debris.
    for original in polys(g):
        simple = original.simplify(tolerance, preserve_topology=True)
        for s in slices(simple):
            snapped = geom.set_precision(s, GRID)
            for part in polys(snapped):
                if part.area < .2:
                    stats["tiny_pieces"] += 1
                    continue
                if not part.is_valid:
                    raise ValueError("Invalid municipal surface after snapping")
                target.append(rings(part))


def paint(path, stats):
    shapes = []
    # Painted crosswalk stripes and stopping bars are mostly closed outlines.
    # Open features are strokes. The source supplies neither paint color nor width.
    for rec, s in read(path, ["TYPE"], stats):
        kind = rec.TYPE
        width = PAINT_WIDTH.get(kind)
        if not width:
            stats["omitted_types"] += 1
            continue
        for points in lines(s):
            line = geom.LineString(points)
            if line.length < .5 or (kind == "PM-BIKE" and line.length < 8):
                stats["small_strokes"] += 1
                continue
            if line.is_ring and len(points) > 3 and kind not in {"PM-BIKE", "PM-PARKING"}:
                polygon = geom.Polygon(points)
                if polygon.area <= 125:
                    shapes.append(polygon.simplify(.1))
                    continue
            shapes.append(line.simplify(.22).buffer(width / 2, cap_style="flat", join_style="mitre"))
    snapped = geom.set_precision(shapes, GRID)
    if not np.all(geom.is_valid(snapped)):
        raise ValueError("Invalid paint after snapping")
    return [rings(g) for multi in snapped for g in polys(multi) if g.area > .1]


def lawn_pieces(roads, water, stats):
    # The raised ground is a visual filler. Carve the mapped pavement and water
    # from it tile by tile. These pieces do not represent surveyed vegetation.
    def unpack(poly):
        outer, *holes = [np.asarray(r).reshape((-1,2)) / 10 + ORIGIN for r in poly]
        return geom.Polygon(outer, holes)
    footprints = [unpack(poly) for poly in roads]
    for rec, s in read(water, ["TYPE"], stats):
        if rec.TYPE in ("WETAREA", "FWETAREA"):
            stats["omitted_wetlands"] += 1
            continue
        waterbody = shape(s.__geo_interface__)
        if not waterbody.is_valid:
            waterbody = geom.make_valid(waterbody)
        footprints.extend(slices(geom.set_precision(waterbody, GRID)))
    tree = geom.STRtree(footprints)
    xmin, ymin, xmax, ymax = geom.total_bounds(footprints)
    for x in range(math.floor(xmin/TILE)*TILE - 1000, math.ceil(xmax) + 1000, TILE):
        for y in range(math.floor(ymin/TILE)*TILE - 1000, math.ceil(ymax) + 1000, TILE):
            tile = geom.box(x, y, x+TILE, y+TILE)
            cut = [footprints[i] for i in sorted(tree.query(tile))]
            land = geom.difference(tile, geom.union_all(cut, grid_size=GRID), grid_size=GRID) if cut else tile
            for p in polys(land):
                if p.area > .2:
                    yield rings(p)


def compile_data(paths):
    stats = {name: collections.Counter() for name in LAYER}
    street = {k: [] for k in ("paths", *POLYGONS, "curbs", "trees", "lights")}
    name = "TRANS_Centerlines"
    street["paths"] = network(paths[name], stats[name])
    name = "ENVIRONMENTAL_StreetTrees"
    for rec, point in read(paths[name], ["SiteType", "diameter"], stats[name]):
        if rec.SiteType == "Tree":
            street["trees"].append([*xy(*point.points[0]), round(rec.diameter or 0, 1)])
        else:
            stats[name]["excluded_sites"] += 1
    name = "INFRA_StreetLights"
    for rec, point in read(paths[name], ["NumLamps"], stats[name]):
        street["lights"].append(xy(*point.points[0]))
    name = "BASEMAP_Curbs"
    for rec, s in read(paths[name], ["TYPE"], stats[name]):
        for pts in lines(s):
            line = flatline(pts, .26)
            if len(line) >= 4:
                street["curbs"].append(line)
    print("Centerlines, trees, lights and curbs assembled.", flush=True)
    for name, key, tol in [
        ("BASEMAP_Roads", "roads", .28), ("BASEMAP_Sidewalks", "walks", .35),
        ("BASEMAP_ParkingLots", "parking", .6), ("BASEMAP_Driveways", "drives", .45),
        ("BASEMAP_PublicFootpaths", "footpaths", .5),
    ]:
        for rec, s in read(paths[name], ["TYPE"], stats[name]):
            if rec.TYPE == "TREE-WELL":
                stats[name]["excluded_tree_wells"] += 1
                continue
            bucket = "islands" if rec.TYPE == "RD-TRAF-ISLAND" else key
            add_surface(shape(s.__geo_interface__), tol, street[bucket], stats[name])
        print(name, len(street[key]), flush=True)
    name = "TRAFFIC_PavementMarkings"
    street["markings"] = paint(paths[name], stats[name])
    name = "HYDRO_WaterBodies"
    street["lawns"] = list(lawn_pieces(street["roads"], paths[name], stats[name]))
    return street, stats


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--sources", type=Path, default=ROOT / "sources", help="City input archives (default sources/)")
    p.add_argument("--out", type=Path, default=ROOT / "walk", help="Output directory (default walk/)")
    p.add_argument("--fetch", action="store_true", help="Download missing City GIS archives")
    args = p.parse_args()
    paths = {k: source(args.sources, k, args.fetch) for k in LAYER}
    data, stats = compile_data(paths)
    raw = compact(data)
    payload = gzip.compress(raw, compresslevel=6, mtime=0)
    counts = {k: len(v) for k, v in data.items()}
    manifest = dict(
        crs="EPSG:2249", origin_ft=ORIGIN, xy_units_per_us_survey_foot=10,
        source="City of Cambridge, Massachusetts GIS", retrieved="2026-12-23",
        license="https://opendatacommons.org/licenses/pddl/1-0/",
        digest_method="SHA-256 of uncompressed cpg, dbf, prj, shp, shx concatenated in that order",
        layers=[dict(layer=k, metadata=METADATA + k.split('_')[0].lower() + "/" + k.lower(),
                     download=DOWNLOAD + k + ".shp.zip", city_last_modified=d, rows=n,
                     sha256_selected_members=h, sha256_minimal_fields=SLIM.get(k, h), notes=stats[k]) for k, (d, n, h) in LAYER.items()],
        counts=counts, json_sha256=hashlib.sha256(raw).hexdigest(), gzip_size=len(payload),
    )
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "streets.json.gz").write_bytes(payload)
    (args.out / "street-sources.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(counts, len(raw), len(payload))
    for name, values in data.items():
        print(name, len(values), len(gzip.compress(compact(values), compresslevel=6, mtime=0)))


if __name__ == "__main__":
    main()
