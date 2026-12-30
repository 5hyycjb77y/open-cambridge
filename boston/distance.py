"""Bake low-detail Boston from the City's public roof parts. See DISTANCE.md."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
from itertools import chain

import numpy as np
from PIL import Image
from pyproj import Transformer
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from scipy.ndimage import gaussian_filter, map_coordinates
import shapefile
import shapely

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "walk"
ORIGIN = np.array([761000, 2963000])  # EPSG:2249 survey feet
TO_LOCAL = Transformer.from_crs(4326, 2249, always_xy=True)
RADIUS, STEP, TILE = 65536, 32, 4096
SOURCES = {
    "roofs.zip": "08913ecfc3fca995d3e858c8600b08fdedc884b3d6bbccae836dc8a83443211d",
    "USGS_1_n43w071.tif": "fe57d4c2ec340d36b29ac32183840f302d896018244fc27f2c847bb067b85de4",
    "USGS_1_n43w072.tif": "e9bc8b36308cb8d375544d6375930d776e179ae65c3a50abbe21ffe61ca97159",
    "ESA_WorldCover_10m_2021_v200_N42W072_Map.tif": "39f94d24bedbade166b5b3dd8abd1ab14e093efafcd8fbc0221d365837a56ed9",
}


def read(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def existing():
    """Reserve the actual detailed land meshes and any buildings extending beyond them."""
    protected = []
    boston = read(OUT / 'boston.json.gz')
    vertices = np.asarray(boston['points']).reshape(-1, 3)[:, :2]
    triangles = vertices[np.asarray(boston['tris']).reshape(-1, 3)]
    protected.extend(shapely.polygons(triangles))
    towns = [read(path) for path in sorted((OUT / 'neighbors').glob('*.json.gz'))]
    for d in towns:
        x, y = d['box'][:2]
        for j, start, end in np.asarray(d['runs']).reshape(-1, 3):
            protected.append(shapely.box(x + 50*start, y + 50*j, x + 50*(end+1), y + 50*(j+1)))
        protected.extend(shapely.polygons(np.asarray(d['cut']).reshape(-1, 3, 2)))
    for d in [boston, *towns]:
        for _, steps in d['buildings']:
            for _, rings in steps:
                for ring in rings:
                    protected.append(shapely.Polygon(np.asarray(ring).reshape(-1, 2) / 2))
    for building in read(OUT / 'sites.dat')['B']:
        for part in building[3]:
            protected.append(shapely.Polygon(np.asarray(part[0]).reshape(-1, 2) / 10))
    return shapely.STRtree(protected)


def relief(folder):
    """A coarse standalone backdrop. Keep a common datum with the metro relief."""
    def raster(prefix, size, elevation):
        step = 2*RADIUS/size
        grid = np.zeros((size, size), dtype=np.float32 if elevation else np.uint8)
        for name in SOURCES:
            if name.startswith(prefix):
                with rasterio.open(folder / name) as source:
                    reproject(rasterio.band(source, 1), grid, dst_crs='EPSG:2249',
                              dst_transform=from_origin(ORIGIN[0]-RADIUS, ORIGIN[1]+RADIUS, step, step),
                              init_dest_nodata=False, resampling=Resampling.bilinear if elevation else Resampling.nearest)
        return grid

    heights = np.maximum(raster('USGS', 2*RADIUS//STEP, True), 0) * (3937/1200)
    heights = gaussian_filter(heights, 64/STEP)
    # At 512 feet a cell the backdrop adds 131,072 simple triangles.
    q = np.linspace(0, heights.shape[0], 257)-.5
    ground = np.rint(map_coordinates(heights, np.meshgrid(q, q, indexing='ij'), order=1, mode='nearest'))
    cover = raster('ESA', 2048, False)
    colors = {0:'38677d', 10:'526942', 20:'829257', 30:'92a365', 40:'a8a76b',
              50:'9d988a', 60:'baa982', 70:'ced5ce', 80:'38677d', 90:'69836d', 95:'54674a', 100:'949572'}
    palette = np.zeros((256, 3), np.uint8)
    for k, color in colors.items():
        palette[k] = list(bytes.fromhex(color))
    assert set(np.unique(cover)) <= colors.keys()
    image = Image.fromarray(palette[cover]).resize((1536, 1536), Image.Resampling.BILINEAR)
    image.save(OUT / 'boston-distance.webp', quality=80, method=5)
    return ground.astype(int)


def parts(path):
    """Keep mapped building roof parts with a consistent height in feet."""
    polygons, heights = [], []
    with shapefile.Reader(str(path)) as source:
        assert len(source) == 128608
        for record in source.iterRecords(fields=['IEL_TYPE','BLDG_HGT_2','GRND_ELEV_','ROOF_ELEV_','Shape_Area']):
            if not record.Shape_Area:
                continue
            h = record.BLDG_HGT_2
            if record.IEL_TYPE.upper() != 'BLDG' or not h or not 8 <= h <= 900:
                continue
            if abs(record.ROOF_ELEV_ - record.GRND_ELEV_ - h) > 2:
                continue
            shape = source.shape(record.oid)
            coords = np.column_stack(TO_LOCAL.transform(*np.asarray(shape.points).T)) - ORIGIN
            for ring in np.split(coords, shape.parts[1:]):
                # Esri exterior rings run clockwise. Omit courtyards at this scale.
                if len(ring) < 4:
                    continue
                polygon = shapely.Polygon(ring)
                if polygon.area >= 450 and not polygon.exterior.is_ccw:
                    polygons.append(polygon)
                    heights.append(h)
    return np.array(polygons), np.asarray(heights)


def pack(folder, ground):
    index = existing()
    polygons, heights = parts(folder / 'roofs.zip')
    print('Eligible roof parts', len(polygons), flush=True)
    # Align each block with its roof, then shrink both axes to keep the
    # original area rather than filling courtyards with oversized boxes.
    boxes = shapely.oriented_envelope(polygons)
    coords = shapely.get_coordinates(boxes).reshape(-1, 5, 2)
    centers = coords[:, :4].mean(axis=1)
    sides = np.diff(coords[:, :3], axis=1)
    lengths = np.linalg.norm(sides, axis=2)
    fill = np.sqrt(np.minimum(1, shapely.area(polygons) / np.prod(lengths, axis=1)))
    dimensions = np.rint(lengths * fill[:, None])
    angle = np.rint(np.rad2deg(np.arctan2(sides[:, 0, 1], sides[:, 0, 0]))) % 180
    xy = np.rint(centers)
    # Re-check the rounded rectangles, including their full extents, against
    # all previously modeled buildings and terrain. No municipal shape is edited.
    co, si = np.cos(np.deg2rad(angle)), np.sin(np.deg2rad(angle))
    a = np.column_stack((co, si)) * dimensions[:, 0, None] / 2
    b = np.column_stack((-si, co)) * dimensions[:, 1, None] / 2
    bounds = shapely.polygons(np.stack((xy-a-b, xy+a-b, xy+a+b, xy-a+b), axis=1))
    hits = index.query(bounds, predicate='intersects')[0]
    keep = (dimensions.min(axis=1) >= 8) & (fill >= .55)
    keep[hits] = False
    assert keep.sum() > 40000
    records = np.column_stack((xy, dimensions, angle, np.rint(heights)))[keep].astype(int)
    tiles = {}
    for x, y, width, depth, angle, h in records.tolist():
        i, j = x//TILE, y//TILE
        # Order small buildings deterministically within each cell. A larger
        # projected face takes priority if a phone needs a lighter skyline.
        tiles.setdefault((i,j), []).append([x-i*TILE, y-j*TILE, width, depth, angle, h])
    def priority(record):
        x, y, width, depth, _, h = record
        seed = (x*73856093 ^ y*19349663) & 65535
        return (max(width, depth)*h + width*depth*.25) * (1 + seed/65536)
    packed = [[i,j,list(chain.from_iterable(sorted(items, key=priority, reverse=True)))] for (i,j),items in sorted(tiles.items())]
    payload = dict(tile=TILE, terrain=ground.ravel().tolist(), roofs=packed)
    path = OUT / 'boston-distance.json.gz'
    path.write_bytes(gzip.compress(json.dumps(payload, separators=(',', ':')).encode(), compresslevel=9, mtime=0))
    print('Drawn',len(records),'tiles',len(tiles),'bytes',path.stat().st_size)
    print('Bounds',records.min(axis=0),records.max(axis=0))
    for name,x,y in [('Roxbury',6452,-20731),('Dorchester',14360,-27980),('South Boston',17913,-14477),
                     ('East Boston',20537,114),('Hyde Park',-3042,-44827),('Mattapan',6672,-38222),
                     ('Brighton',-10762,-10604),('West Roxbury',-10121,-35017),('Jamaica Plain',-426,-24772)]:
        print(name, int((np.linalg.norm(records[:, :2]-[x,y], axis=1) <= 2000).sum()))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    folder = parser.parse_args().folder
    for file, digest in SOURCES.items():
        assert hashlib.sha256((folder / file).read_bytes()).hexdigest() == digest, file
    pack(folder, relief(folder))
