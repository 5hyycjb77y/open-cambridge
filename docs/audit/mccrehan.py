"""Check the McCrehan basin against the same City download as Magazine Beach."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import shapefile
import shapely as geo

LAYER = "BASEMAP_SwimmingPools"
URL = f"https://gis.cambridgema.gov/download/shp/{LAYER}.shp.zip"
DIGEST = "85a9a2b1cb1d804063e74eda334356c0502427c5b508890f276550cee8b88108"
DEST = Path(__file__).resolve().parents[2] / "viewer/civic/mccrehan-basin.json"


def outline(data):
    layer = ZipFile(io.BytesIO(data)).read(f"{LAYER}.shp")
    if hashlib.sha256(layer).hexdigest() != DIGEST:
        raise ValueError("Swimming pool layer changed. Review the outlines and the Rindge aerial.")
    park = geo.box(754020, 2968910, 754290, 2969230)
    rings = (geo.Polygon(r.points) for r in shapefile.Reader(shp=io.BytesIO(layer)).iterShapes())
    # The 2018 circular pool was replaced with a spray deck. Its outline
    # remains in the source file. Only the large basin still holds water.
    former, main = sorted((p for p in rings if park.contains(p)), key=lambda p: p.area)
    if not (1795 < former.area < 1796 and 8925 < main.area < 8926):
        raise ValueError("Review the two outlines beside the bathhouse")
    coords = [[round(10 * (x - 761000)), round(10 * (y - 2963000))]
              for x, y in list(main.exterior.coords)[:-1]]
    rounded = geo.Polygon(coords)
    if not rounded.is_valid or abs(rounded.area / 100 - main.area) > 2:
        raise ValueError("Check rounding to the Walk grid")
    return coords


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--online", action="store_true", help="Read the City pool ZIP")
    source.add_argument("--zip", type=Path, help="Local copy of the same ZIP")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if args.online:
        with urlopen(URL, timeout=40) as response:
            data = response.read()
    else:
        data = args.zip.read_bytes()
    ring = outline(data)
    if args.write:
        DEST.write_text(json.dumps(ring, separators=(",", ":")) + "\n")
    if json.loads(DEST.read_text()) != ring:
        raise SystemExit("Basin is out of date")
    print(f"McCrehan, {len(ring)} vertices, {geo.Polygon(ring).area / 100:.2f} sq ft after rounding")
