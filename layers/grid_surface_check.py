"""Compare DPW surface fields with two earlier ground models. Never change a reading.

Run python3 -m layers.grid_surface_check ../inputs --raster ../usgs2021.bsq
with the pinned street and water inputs. Add --write only to regenerate the screen.
Use python3 -m layers.terrain --fetch ../usgs2021.bsq for the raster.
"""
from argparse import ArgumentParser
from collections import Counter, defaultdict
from hashlib import sha256
import json
from math import floor, hypot
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "layers/grid-references/surface-screen.json"
TERRAIN = ROOT / "data/terrain.json"
CITY = ("ELEVATION_DTM_Points", "ELEVATION_SpotElevations", "ELEVATION_DTM_Breaklines")
WET = ("manholes", "catch")
RADIUS = 20
# The City flood guide and the River Street survey use slightly different offsets.
# Check both. Never assume either one was actually used for a particular asset.
BASES = (11.65, 11.66)
EPS = 1e-9  # Avoid rounding a boundary case into a conflict.


def raster_sample(z, r, east, north):
    """Bilinear sample of the unfilled USGS export and local range, in feet."""
    i, j = (east - r["west"]) / r["step"], (r["north"] - north) / r["step"]
    u, v = floor(i), floor(j)
    if not (0 <= u < r["cols"] - 1 and 0 <= v < r["rows"] - 1):
        raise ValueError("Outside terrain raster")
    a, b = i-u, j-v
    p, q, s, t = map(float, (z[v][u], z[v][u+1], z[v+1][u], z[v+1][u+1]))
    return ((p*(1-a) + q*a)*(1-b) + (s*(1-a) + t*a)*b,
            max(p, q, s, t) - min(p, q, s, t))


def classify(rim, city, usgs, distance, spread):
    """Require stable nearby terrain. A mismatch is a review lead only."""
    if distance > RADIUS or spread > 1 + EPS or abs(city - usgs) > 1 + EPS:
        return "insufficient"
    differences = (rim - city, rim - usgs)
    if all(abs(d - offset) > 5 + EPS for d in differences for offset in BASES):
        return "conflict" if all(abs(d) > 5 + EPS for d in differences) else "datum"
    if all(abs(d - BASES[0]) <= 1 + EPS for d in differences):
        return "within_one"
    return "other"


def targets(directory, raw):
    """Keep in-boundary in-service points with usable DPW surface readings."""
    from .fetch_grid_streets import BOUNDARY_SHA, check
    from .grid_water import _number, _read
    from .terrain import ORIGIN, RASTER, read_raster
    import shapefile
    import shapely as geo

    raster = read_raster(raw)
    boundary = directory / "city.nosync/BOUNDARY_CityBoundary.zip"
    check(boundary, BOUNDARY_SHA)
    with shapefile.Reader(str(boundary)) as reader:
        city = geo.make_valid(geo.force_2d(geo.geometry.shape(reader.shape(0).__geo_interface__)))
    geo.prepare(city)
    points, hashes = [], {"boundary": BOUNDARY_SHA}
    for key in WET:
        meta, rows = _read(directory / "city-wet", key)
        hashes["wet_" + key] = meta["sha256"]
        for item in rows:
            a, g = item["attributes"], item["geometry"]
            x, y, rim = g["x"], g["y"], a["SURFACEELEVATION"]
            if (a["LIFECYCLESTATUS"] != "IS" or not _number(rim) or not rim
                    or not city.covers(geo.Point(x, y))):
                continue
            z, spread = raster_sample(raster, RASTER, x - ORIGIN[0], y - ORIGIN[1])
            points.append(dict(layer=key, oid=a["OBJECTID"], x=x, y=y, rim=rim,
                               usgs=z, spread=spread, distance=RADIUS+1))
    return points, hashes


def nearest(directory, points, hashes):
    """Stream City's PointZ and PolyLineZ vertices. Equal distances keep file order."""
    import shapefile
    from .fetch_grid_streets import inputs, check

    boxes = defaultdict(list)
    for p in points:
        u, v = floor(p["x"]/RADIUS), floor(p["y"]/RADIUS)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                boxes[u+i, v+j].append(p)
    files = {f.stem: (directory/f, expected) for f, expected, _ in inputs() if f.stem in CITY}
    for key in CITY:
        file, digest = files[key]
        check(file, digest)
        hashes[key] = digest
        with shapefile.Reader(str(file)) as reader:
            for row, shape in enumerate(reader.iterShapes(), 1):
                for vertex, ((x, y), z) in enumerate(zip(shape.points, shape.z, strict=True), 1):
                    near = boxes.get((floor(x/RADIUS), floor(y/RADIUS)), ())
                    for p in near:
                        d = hypot(x-p["x"], y-p["y"])
                        if d <= RADIUS and d < p["distance"]:
                            p.update(distance=d, city=z, source=key, row=row, vertex=vertex)


def build(directory, raster):
    raw = raster.read_bytes()
    sha = sha256(raw).hexdigest()
    if sha != json.loads(TERRAIN.read_bytes())["source"]["sha256"]:
        raise ValueError("Review the changed elevation raster before comparing surfaces")
    points, hashes = targets(directory, raw)
    nearest(directory, points, hashes)
    flagged = []
    groups = {}
    for key in WET:
        count, offsets = Counter(), []
        for p in points:
            if p["layer"] != key:
                continue
            reason = classify(p["rim"], p.get("city", 0), p["usgs"], p["distance"], p["spread"])
            count[reason] += 1
            if reason != "insufficient":
                offsets.append(p["rim"] - p["usgs"])
            if reason in ("conflict", "datum"):
                rec = {k: p[k] for k in ("layer", "oid", "source", "row", "vertex")}
                rec.update({k: round(float(p[k]), 4) for k in ("rim", "city", "usgs", "distance", "spread")})
                flagged.append(dict(**rec, reason=reason))
        groups[key] = dict(counts=dict(count), median_offset_ft=round(median(offsets), 3))
    return dict(version=1, sources=hashes, raster=sha, counts=groups, review=flagged)


def load_screen(sources, *, wet_only=False):
    """Do not apply review results to a different version of the source tables."""
    data = json.loads(OUT.read_bytes())
    if data["version"] != 1 or data["raster"] != json.loads(TERRAIN.read_bytes())["source"]["sha256"]:
        raise ValueError("Review the terrain source and regenerate the surface screen")
    wet = {"wet_" + name for name in WET}
    required = {"boundary", *CITY, *wet}
    if set(data["sources"]) != required:
        raise ValueError("Missing or unexpected ground source")
    for key in sorted(wet if wet_only else required):
        if sources.get(key, {}).get("sha256") != data["sources"][key]:
            raise ValueError(f"Source {key} changed. Review and rerun layers.grid_surface_check")
    result = {}
    for row in data["review"]:
        i = row["layer"], row["oid"]
        if i in result or i[0] not in WET or row["reason"] not in ("datum", "conflict"):
            raise ValueError("Duplicate or unexpected surface review record")
        result[i] = row
    return result


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("directory", type=Path)
    p.add_argument("--raster", type=Path, required=True)
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    data = build(args.directory, args.raster)
    print(data["counts"])
    if args.write:
        OUT.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    elif json.loads(OUT.read_bytes()) != data:
        raise ValueError("Ground checks differ from the shipped review")


if __name__ == "__main__":
    main()
