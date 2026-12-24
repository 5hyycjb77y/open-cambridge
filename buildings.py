"""Convert Cambridge GIS's building shapefile to an array of compact, unclosed 2D rings."""
import argparse
import hashlib
import io
import json
import math
from collections import Counter
from pathlib import Path
import sys
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "vendor"))
import shapefile
from shapely import set_precision
from shapely.geometry import shape

OUT = ROOT / "buildings.json"
BUILDINGS = "BASEMAP_Buildings"
# Digest the five required shapefile members in filename order. Ignore archive
# timestamps, optional indexes, and the City's administrative metadata.
DIGESTS = {
    BUILDINGS: "eda4cc484d1bf1695363c5d62d50713c3adcac7eac0a06eebfe199ce532db07a",
    "HYDRO_WaterBodies": "6589a8b6773d6326e86f7b229098e5ab7157c402fb28e57776e41910d0510249",
    "TRANS_Centerlines": "0ad6890f293ee5199a4387030626ff25160cd280d4343df510b0d37824c3dd71",
}


def get_archive(layer, refresh=False):
    expected = DIGESTS[layer]
    path = ROOT / "sources" / (layer + ".shp.zip")
    download = refresh or not path.is_file()
    if download:
        url = "https://gis.cambridgema.gov/download/shp/" + path.name
        with urllib.request.urlopen(url, timeout=90) as response:
            source = io.BytesIO(response.read())
    else:
        source = path
    with zipfile.ZipFile(source) as bundle:
        files = {layer + ext: bundle.read(layer + ext)
                 for ext in (".cpg", ".dbf", ".prj", ".shp", ".shx")}
        needs_repack = sorted(bundle.namelist()) != sorted(files)
    digest = hashlib.sha256(b"".join(files[k] for k in sorted(files))).hexdigest()
    if digest != expected:
        raise ValueError(f"{layer} source changed. Review the new data before updating this snapshot.")
    prj = files[layer + ".prj"].decode("ascii")
    if ("NAD_1983_StatePlane_Massachusetts_Mainland_FIPS_2001_Feet" not in prj
            or 'UNIT["Foot_US",0.3048006096' not in prj):
        raise ValueError("Unexpected projection. Verify EPSG:2249 before proceeding.")
    if download or needs_repack:
        path.parent.mkdir(exist_ok=True)
        tmp = path.with_suffix(".part")
        with zipfile.ZipFile(tmp, "w") as bundle:
            for name in sorted(files):
                bundle.writestr(zipfile.ZipInfo(name), files[name], compress_type=zipfile.ZIP_DEFLATED)
        tmp.replace(path)
    return path


def polygons(geometry):
    parts = geometry.geoms if geometry.geom_type == "MultiPolygon" else [geometry]
    return [[[round(value, 1) for point in ring.coords[:-1] for value in point[:2]]
             for ring in [part.exterior, *part.interiors]] for part in parts]


def convert(archive):
    counts = Counter()
    types = Counter()
    ids = Counter()
    rows = []
    heights = []
    with shapefile.Reader(str(archive)) as reader:
        print("Source rows", len(reader), "bounds", tuple(reader.bbox))
        # Match DBF and geometry by their original physical row, even if rows are skipped.
        for rec in reader.iterRecords(fields=["BldgID", "TYPE", "TOP_GL"]):
            n = rec.oid + 1
            bid = (rec.BldgID or "").strip()
            kind = (rec.TYPE or "").strip()
            if not bid and not kind:
                # The 2026 archive contains one unlabelled, zero-area PolygonZ with no points.
                if reader.record(rec.oid, fields=["Shape_area"]).Shape_area != 0:
                    raise ValueError(f"Unidentified footprint at source row {n}")
                print("Skipped empty row", n)
                continue
            if not bid or not kind:
                raise ValueError(f"Missing identifier or type at source row {n}")
            geom = shape(reader.shape(rec.oid).__geo_interface__)
            if geom.geom_type not in ("Polygon", "MultiPolygon") or not geom.is_valid:
                raise ValueError(f"Inspect input geometry at source row {n}")
            counts["raw"] += 1
            counts["raw under 1 sq ft"] += int(geom.area < 1)
            # Preserve tiny valid triangles. Apply topology-aware snapping only when
            # independent rounding creates a self-intersection or collapsed component.
            rounded = set_precision(geom, 0.1, mode="pointwise")
            if not rounded.is_valid:
                counts["snap repairs attempted"] += 1
                rounded = set_precision(geom, 0.1, mode="valid_output")
            if rounded.is_empty:
                print("Collapsed at 0.1 ft", n, bid, geom.area, "sq ft")
                continue
            if not rounded.is_valid or rounded.area <= 0:
                raise ValueError(f"Invalid quantized footprint at source row {n}")
            coords = polygons(rounded)
            counts["polygons"] += len(coords)
            counts["multipart"] += int(len(coords) > 1)
            counts["holes"] += sum(len(p) - 1 for p in coords)
            # Drop consecutive duplicate vertices introduced by coordinate rounding.
            for part in coords:
                for ring in part:
                    xy = list(zip(ring[::2], ring[1::2]))
                    pts = [p for j, p in enumerate(xy) if p != xy[j-1]]
                    if len(pts) < 3:
                        raise ValueError(f"Ring too small at source row {n}")
                    ring[:] = [value for pair in pts for value in pair]
            top = rec.TOP_GL
            if top is None or not math.isfinite(top) or top <= 0:
                top = None
            else:
                heights.append((top, bid, n))
            ids[bid] += 1
            types[kind] += 1
            rows.append([bid, top, kind, coords, n])
    print("Output", len(rows), "rows,", len(ids), "distinct IDs")
    print("Duplicate IDs", {i: c for i, c in ids.items() if c > 1})
    print("Types", dict(types))
    print("Counts", dict(counts))
    print("Positive heights", len(heights), "nulls", len(rows) - len(heights),
          "min", min(heights), "max", max(heights))
    content = json.dumps(rows, separators=(",", ":"), allow_nan=False).encode()
    tmp = OUT.with_suffix(".part")
    tmp.write_bytes(content)
    tmp.replace(OUT)
    print("Output SHA-256", hashlib.sha256(content).hexdigest(), len(content), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--refresh", action="store_true", help="Re-fetch and verify this city snapshot.")
    convert(get_archive(BUILDINGS, parser.parse_args().refresh))
