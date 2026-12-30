"""Derive a conservative sRGB swatch for Walk's generic distance shells.

python3 walk/aerial-roofs/sample.py /path/to/downloads [--fetch]
See README.md for the imagery, units and limits. No network during a normal build.
"""
from argparse import ArgumentParser
import csv
import gzip
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

import numpy as np
from pyproj import Transformer
import rasterio
import shapefile
import shapely as shp
from shapely.geometry import Polygon

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
URL = 'https://s3.dualstack.us-east-1.amazonaws.com/download.massgis.digital.mass.gov/images/coq2025_jp2/'
FT = 1200 / 3937
ORIGIN = np.array([761000, 2963000])
TO_IMAGE = Transformer.from_crs(2249, 6348, always_xy=True)


def swatch(pixels):
    """Reject ambiguous coverage before estimating the dominant sunlit finish."""
    if len(pixels) < 100:
        return
    r, g, b, ir = pixels.astype(np.float32).T
    y = .2126 * r + .7152 * g + .0722 * b
    # Vegetation (including leaf-off shadows with green understory), glare
    # and blue-black shadows are poor predictors of a diffuse roof tint.
    valid = ((ir - r) < .25 * (ir + r)) & (y > 38) & (y < 245)
    valid &= (b < r * 1.38 + 8) & (g < .5 * (r + b) + 19)
    if valid.sum() < max(80, .55 * len(pixels)):
        return
    mid = np.percentile(y[valid], 60)
    cluster = valid & (np.abs(y - mid) < 27)
    if cluster.sum() < .36 * len(pixels):
        return
    rgb = np.median(pixels[cluster, :3], axis=0)
    # Avoid inventing a color between unrelated finishes on a divided lot.
    agree = np.max(np.abs(pixels[:, :3] - rgb), axis=1) < 27
    if (agree & valid).sum() < .35 * len(pixels):
        return
    return bytes(np.rint(rgb).astype(np.uint8)).hex()


def inside(poly, data, transform):
    """Sample native half-resolution cells. Reject clipped insets at tile seams."""
    left, bottom, right, top = poly.bounds
    x, y = ~transform @ (left, top)
    xx, yy = ~transform @ (right, bottom)
    if x < 0 or y < 0 or xx > data.shape[2] or yy > data.shape[1]:
        return
    i = np.arange(int(x), int(np.ceil(xx)))
    j = np.arange(int(y), int(np.ceil(yy)))
    east = transform.c + transform.a * (i + .5)
    north = transform.f + transform.e * (j + .5)
    mask = shp.contains_xy(poly, east, north[:, None])
    return swatch(data[:, j[0]:j[-1]+1, i[0]:i[-1]+1][:, mask].T)


def outlines():
    with gzip.open(ROOT / 'walk/sites.dat') as source:
        city = json.load(source)
    with (ROOT / 'data/building-dates.csv').open(newline='') as f:
        dates = {int(r['building_row']): r for r in csv.DictReader(f)}
    footprints = shapefile.Reader(str(ROOT / 'sources/BASEMAP_Buildings.shp.zip'), encodingErrors='replace')
    coverage = json.loads((ROOT / 'buildings/coverage.json').read_text())
    skip = set(coverage['layers']['protected']) | set(coverage['layers']['aerial'])
    for item in city['B']:
        identifier, height, kind, polygons, row = item[:5]
        if kind != 'BLDG' or not identifier or not height or row in skip or (len(item) > 9 and item[9]):
            continue
        record = dates[row]
        source = footprints.record(row - 1)
        if identifier != record['building_id'] or source.BldgID.strip() != identifier:
            raise ValueError(f'Wrong snapshot at row {row}')
        if max(int(record[k] or 0) for k in ('assessed_year_built', 'project_completed')) >= 2025:
            continue
        if record['model_source_date'] >= '2025' or (source.created_da and source.created_da.year >= 2025):
            continue
        def ring(coords):
            xy = np.reshape(coords, (-1, 2)) / 10 + ORIGIN
            return np.column_stack(TO_IMAGE.transform(*xy.T))
        parts = [Polygon(ring(p[0]), [ring(h) for h in p[1:]]) for p in polygons]
        # Ground ortho, not true ortho. Step away from edges further on tall
        # buildings, where parallax can expose walls, trees and neighboring lots.
        outline = shp.union_all([shp.make_valid(p) for p in parts])
        core = outline.buffer(-max(1.5, (height or 0) * FT * .12))
        if not core.is_empty and core.area >= 9:
            yield row, identifier, core


def images(folder, fetch):
    for line in (HERE / 'source.sha256').read_text().splitlines():
        digest, name = line.split()
        path = folder / name
        if fetch and not path.exists():
            with urlopen(URL + 'oq25_' + path.stem + '.zip', timeout=120) as response:
                with ZipFile(BytesIO(response.read())) as archive:
                    path.write_bytes(archive.read(next(n for n in archive.namelist() if Path(n).name == name)))
        if sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Check the edition of {path.name}')
        yield path


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--out', type=Path, default=HERE / 'colors.json')
    args = parser.parse_args()
    if args.fetch:
        args.folder.mkdir(exist_ok=True, parents=True)
    rows = list(outlines())
    bounds = np.array([poly.bounds for _, _, poly in rows])
    result = {}
    for path in images(args.folder, args.fetch):
        with rasterio.open(path) as src:
            if src.crs.to_epsg() != 6348 or src.count != 4 or src.res != (.15, .15):
                raise ValueError(f'Unexpected raster {path.name}')
            l, b, r, t = src.bounds
            selected = np.flatnonzero((bounds[:, 0] >= l) & (bounds[:, 1] >= b) &
                                      (bounds[:, 2] <= r) & (bounds[:, 3] <= t))
            if not len(selected):
                continue
            data = src.read(out_shape=(4, src.height // 2, src.width // 2))
            transform = src.transform @ rasterio.Affine.scale(2)
            for index in selected:
                row, identifier, poly = rows[index]
                color = inside(poly, data, transform)
                if color:
                    result[row] = identifier, color
            print(path.name, len(selected), len(result), flush=True)
    lines = [f'"{row}/{identifier}":"{color}"' for row, (identifier, color) in sorted(result.items())]
    args.out.write_text('{\n' + ',\n'.join(lines) + '\n}\n')
    print(f'{len(result)} colors from {len(rows)} eligible insets')


if __name__ == '__main__':
    main()
