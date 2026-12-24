"""Join mapped porches, stairs and decks to Cambridge building footprints."""
import argparse
import csv
import gzip
import hashlib
import io
import json
from collections import Counter
from pathlib import Path
import sys
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent if HERE.name == "walk" else HERE
sys.path.insert(0, str(ROOT / "vendor"))
import numpy as np
import shapefile
import shapely as g

ORIGIN = (761000, 2963000)
LAYERS = {
    "Buildings": (18236, "eda4cc484d1bf1695363c5d62d50713c3adcac7eac0a06eebfe199ce532db07a"),
    "Porches": (4838, "0b312f4e83f187368b645a8291fd0e0983ad522a5693624e2dcb18e073717fc9"),
    "Decks": (6611, "14e0a703eafbc78b4508d8c4a13c32e81729e692625755b869330f7e11eca6da"),
    "Stairs": (18411, "9f0e117fdd23babec817610bef414ca2771e783de1ccbb9a0945af9c0290b9a6"),
    "MiscStructures": (637, "22d9599a0d7730594bc30394d6d46320e210dcef3abb8b7d5c31c8e1ac8ee3d5"),
    "Walls": (7624, "6840fa57f0d959fa6b7a9bdc1bb8879e0ce5b6b4f3f47962a8bc3ef8f13562a2"),
    "Fences": (23153, "f142ab2e4860cdcddb3ba3a340ae494a51572c02d1210fee64303c2127cba8cb"),
}
URL = "https://gis.cambridgema.gov/download/shp/"
META = "https://www.cambridgema.gov/gis/gisdatadictionary/basemap/basemap_"


def archive(folder, layer, fetch):
    name = "BASEMAP_" + layer
    path = folder / (name + ".shp.zip")
    src = path
    if not path.exists():
        if not fetch:
            raise FileNotFoundError(f"Missing {path.name}. Use --fetch for missing public GIS files.")
        with urllib.request.urlopen(URL + path.name, timeout=90) as r:
            src = io.BytesIO(r.read())
    with zipfile.ZipFile(src) as z:
        files = {name + ext: z.read(name + ext) for ext in [".cpg", ".dbf", ".prj", ".shp", ".shx"]}
    if hashlib.sha256(b"".join(files.values())).hexdigest() != LAYERS[layer][1]:
        raise ValueError("Review the changed City source before rebuilding " + name)
    crs = files[name + ".prj"]
    if b"NAD_1983_StatePlane_Massachusetts_Mainland_FIPS_2001_Feet" not in crs or b'UNIT["Foot_US",0.3048006096' not in crs:
        raise ValueError("Unexpected map units")
    if not path.exists():
        folder.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(path, "w") as z:
            for key, value in files.items():
                z.writestr(zipfile.ZipInfo(key), value, compress_type=zipfile.ZIP_DEFLATED)
    return path


def features(files, layer, cols):
    with shapefile.Reader(str(files[layer])) as reader:
        if len(reader) != LAYERS[layer][0]:
            raise ValueError("Unexpected row count for " + layer)
        for r in reader.iterRecords(fields=cols):
            if layer == "Buildings" and r.TYPE != "BLDG":
                continue
            try:
                s = reader.shape(r.oid)
            except shapefile.ShapefileException as err:
                if layer != "Walls" or "non-empty" not in str(err):
                    raise
                continue
            if not s.points:
                continue
            poly = g.force_2d(g.geometry.shape(s.__geo_interface__))
            if not poly.is_valid:
                poly = g.make_valid(poly)
            for part in g.get_parts(poly):
                if part.geom_type not in ("Polygon", "LineString") or part.is_empty:
                    continue
                yield r.oid + 1, part, r


def flat(coords):
    pts = np.rint((np.asarray(coords)[:, :2] - ORIGIN) * 10).astype(np.int32)
    return pts.ravel().tolist()


def host_index(buildings, attachments, attached_to, polys):
    # A unique candidate within 1.25 ft of the measured footprint qualifies.
    # Stairs may touch an already matched porch or deck instead of a building.
    owners = [set() for _ in polys]
    pi, bi = buildings.query(polys, predicate="dwithin", distance=1.25)
    for i, j in zip(pi, bi):
        owners[i].add(int(j))
    direct = [bool(c) for c in owners]
    if attachments is not None:
        pi, ai = attachments.query(polys, predicate="dwithin", distance=.75)
        for i, j in zip(pi, ai):
            owners[i].add(attached_to[j])
    return owners, direct


def assign(files):
    homes = list(features(files, "Buildings", ["TYPE", "TOP_GL"]))
    tree = g.STRtree([h[1] for h in homes])
    lookup, results, audit = {}, {}, []
    platforms, attached = [], []
    for key, arch, fields in [
        ("porches", "Porches", ["Shape_area"]),
        ("decks", "Decks", ["ELEV_GL"]),
        ("steps", "Stairs", ["STAIR_TYPE"]),
    ]:
        rows = list(features(files, arch, fields))
        parts = [r[1] for r in rows]
        extra = g.STRtree(platforms) if key == "steps" else None
        candidates, direct = host_index(tree, extra, attached, parts)
        # Snap only at export. Matching always uses the unrounded city shapes.
        snapped = g.set_precision(parts, .1)
        stats = Counter()
        seen = Counter()
        for i, (idx, part, rec) in enumerate(rows):
            seen[idx] += 1
            line = [arch, idx, seen[idx], round(part.area, 3)]
            shape = snapped[i]
            host = index = gap = height = ""
            if part.area < 5:
                decision = "small"
            elif shape.is_empty or shape.geom_type != "Polygon" or len(shape.interiors):
                decision = "complex"
            elif not candidates[i]:
                decision = "detached"
            elif len(candidates[i]) != 1:
                decision = "ambiguous"
            else:
                j = next(iter(candidates[i]))
                bid, b, attr = homes[j]
                dist = part.distance(b)
                if dist > 10:
                    decision = "distant"
                elif part.intersection(b).area > part.area * .25:
                    decision = "interior_overlap"
                else:
                    decision = "direct" if direct[i] else "via_platform"
                    host, gap = bid, round(dist, 3)
                    entry = lookup.setdefault(bid, {})
                    rings = entry.setdefault(key, [])
                    index = len(rings)
                    rings.append(flat(shape.exterior.coords[:-1]))
                    if key in ("porches", "decks"):
                        platforms.append(part)
                        attached.append(j)
                    if key == "decks":
                        measured = rec.ELEV_GL or 0
                        height = round(measured, 1) if 0 < measured <= (attr.TOP_GL or 0) + 3 else 0
                        entry.setdefault("deckHeights", []).append(height)
            stats[decision] += 1
            audit.append([*line, decision, host, index, gap, height])
        results[key] = dict(stats, parts=len(rows), buildings=sum(key in x for x in lookup.values()))
        print(key, results[key], flush=True)
    return dict(sorted(lookup.items())), results, audit


def extras(files):
    data = {"walls": [], "fences": [], "structures": []}
    for name in ("Walls", "Fences"):
        target = data[name.lower()]
        fields = ["TYPE", "Width"] if name == "Walls" else ["TYPE"]
        for idx, line, rec in features(files, name, fields):
            line = g.set_precision(line.simplify(.2), .1)
            if not line.is_empty and line.length >= 1:
                width = rec.Width if name == "Walls" else 0
                target.append([idx, rec.TYPE, width, flat(line.coords)])
    for idx, p, rec in features(files, "MiscStructures", ["TYPE", "TOP_GL"]):
        for q in g.get_parts(g.set_precision(p, .1)):
            if q.geom_type == "Polygon" and q.area > 0:
                rings = [flat(r.coords[:-1]) for r in (q.exterior, *q.interiors)]
                data["structures"].append([idx, rec.TYPE, round(max(rec.TOP_GL or 0, 0), 1), rings])
    return data


def pack(out, name, data):
    raw = data if isinstance(data, bytes) else json.dumps(data, allow_nan=False, separators=(",", ":")).encode()
    packed = gzip.compress(raw, compresslevel=7, mtime=0)
    (out / name).write_bytes(packed)
    return {"sha256_uncompressed": hashlib.sha256(raw).hexdigest(), "bytes_gzip": len(packed)}


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--sources", type=Path, default=ROOT / "sources")
    args.add_argument("--out", type=Path, default=HERE)
    args.add_argument("--fetch", action="store_true", help="Download missing public shapefiles")
    opt = args.parse_args()
    opt.out.mkdir(parents=True, exist_ok=True)
    files = {key: archive(opt.sources, key, opt.fetch) for key in LAYERS}
    lookup, stats, audit = assign(files)
    records = {"porches.json.gz": pack(opt.out, "porches.json.gz", lookup)}
    buf = io.StringIO()
    csvwriter = csv.writer(buf, lineterminator="\n")
    csvwriter.writerow(["source_layer", "feature_row", "part", "area_ft2", "result", "building_row",
                        "ring_index", "gap_to_building_ft", "deck_elevation_ft"])
    csvwriter.writerows(audit)
    records["porch-matches.csv.gz"] = pack(opt.out, "porch-matches.csv.gz", buf.getvalue().encode())
    context = extras(files)
    records["ancillaries.json.gz"] = pack(opt.out, "ancillaries.json.gz", context)
    sources = [
        dict(layer="BASEMAP_" + layer, rows=count, metadata=META+layer.lower(), download=URL+files[layer].name,
             last_modified="2026-10-28" if layer=="Buildings" else "2020-04-15", sha256_selected_members=digest)
        for layer, (count,digest) in LAYERS.items()
    ]
    info = dict(publisher="City of Cambridge, Massachusetts GIS", sources=sources,
                license="https://opendatacommons.org/licenses/pddl/1-0/",
                source_digest="SHA-256 over uncompressed cpg, dbf, prj, shp and shx, in order",
                crs="EPSG:2249", origin_feet=ORIGIN, xy_units_per_us_survey_foot=10,
                buildings=len(lookup), matches=stats, context={k:len(v) for k,v in context.items()},
                outputs=records)
    (opt.out / "porch-sources.json").write_text(json.dumps(info, indent=2) + "\n")
    print(len(lookup), "buildings", info["context"], records)


if __name__ == "__main__":
    main()
