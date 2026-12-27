"""Build the Magazine Beach layer. See magazine-beach.md for sources and estimates."""
import argparse
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
from random import Random
from urllib.request import urlopen
from zipfile import ZipFile

import shapefile
import shapely as s

HERE = Path(__file__).resolve().parent
# SHA-256 of each uncompressed SHP member.
LAYERS = {
    'BASEMAP_SwimmingPools': '85a9a2b1cb1d804063e74eda334356c0502427c5b508890f276550cee8b88108',
    'INFRA_ParkBenches': '0797e8b4b32907b150c51b9f73b65cb02f08cc1155ab7b35ca8a72ad82806754',
}
PARK = s.box(-1110, -8900, -430, -7050)
# Planting zones: ring, spacing, tries, trunk diameter in inches.
SHORE = (
    # Reach along the bank as (north, south), then feet back from the water.
    ((-7030, -7215), (9, 42), 27, 90, (9, 19)),   # north of the boat club
    ((-7345, -7560), (9, 42), 27, 90, (9, 19)),   # south of it
    ((-8330, -8870), (8, 60), 24, 420, (8, 21)),  # toward the BU Bridge
)
GROVE = ([(-880, -7985), (-800, -7850), (-690, -7860), (-540, -8020), (-560, -8110), (-690, -8150), (-815, -8110)],
         39, 500, (23, 38))


def shapes(name, raw):
    if raw:
        data = (raw / f'{name}.zip').read_bytes()
    else:
        with urlopen(f'https://gis.cambridgema.gov/download/shp/{name}.shp.zip', timeout=40) as r:
            data = r.read()
    shp = ZipFile(io.BytesIO(data)).read(f'{name}.shp')
    if hashlib.sha256(shp).hexdigest() != LAYERS[name]:
        raise ValueError(f'{name} revision changed')
    for shape in shapefile.Reader(shp=io.BytesIO(shp)).iterShapes():
        ring = [(x - 761000, y - 2963000) for x, y in shape.points]
        if ring and PARK.contains(s.Point(ring[0])):
            yield s.Polygon(ring)


def coords(flat):
    return [(x / 10, y / 10) for x, y in zip(flat[::2], flat[1::2])]


def shoreline(sites):
    """The Cambridge bank from the last planted point to Magazine Beach's east end.

    The water comes in tiles. Join them, then keep land on the left."""
    area = s.box(-2000, -9400, 300, -7000)
    river = s.union_all([p for r in sites['water'] if (p := s.Polygon(coords(r[0]))).intersects(area)])
    river = max(getattr(river, 'geoms', [river]), key=lambda p: p.area)
    ring = list(river.exterior.coords)[:-1]

    def index(x, y):
        return min(range(len(ring)), key=lambda i: math.dist(ring[i], (x, y)))

    a, b = index(-1041.7, -7751), index(-43.4, -8880.3)
    runs = [ring[a:b + 1] if a < b else ring[a:] + ring[:b + 1],
            (ring[b:a + 1] if b < a else ring[b:] + ring[:a + 1])[::-1]]
    return min((s.LineString(r) for r in runs), key=lambda r: r.length)


def build(raw):
    random = Random(30417)
    city = json.loads(gzip.decompress((HERE / 'streets.json.gz').read_bytes()))
    sites = json.loads(gzip.decompress((HERE / 'sites.dat').read_bytes()))
    park = json.loads((HERE / 'memorial-park.json').read_text())
    path = json.loads((HERE / 'memorial-paths.json').read_text())['bikePath']
    drive = json.loads((HERE / 'memorial-ground.json').read_text())['drive']
    bike = s.union_all([s.LineString([p[:2] for p in line]) for line in (path, drive)])
    [pool] = shapes('BASEMAP_SwimmingPools', raw)

    paved = s.STRtree([s.Polygon(coords(r[0]), list(map(coords, r[1:])))
                       for k in ('roads', 'walks', 'footpaths', 'parking', 'drives') for r in city[k]])
    houses = s.STRtree([s.Polygon(coords(r[0])) for b in sites['B'] for r in b[3]])
    water = s.union_all([p for r in sites['water'] if (p := s.Polygon(coords(r[0]))).intersects(PARK.buffer(500))])

    def near(tree, p, size):
        return bool(tree.query(p, predicate='dwithin', distance=size).size)

    benches, tables = [], []
    for shape in shapes('INFRA_ParkBenches', raw):
        c = shape.centroid
        box = list(shape.minimum_rotated_rectangle.exterior.coords)
        sides = sorted((math.dist(box[i], box[i + 1]), i) for i in range(2))
        i = sides[1][1]
        angle = math.atan2(box[i + 1][1] - box[i][1], box[i + 1][0] - box[i][0])
        # Outlines wider than a park seat are drawn as picnic tables.
        (tables if sides[0][0] > 2.2 else benches).append((c, angle))
    # A bench faces the pool or the river, whichever is nearer.
    seats = []
    for c, angle in benches:
        if bike.distance(c) < 9:
            continue
        target = min((pool, water), key=c.distance)
        q = s.shortest_line(c, target).coords[-1]
        # The model's back is on its +z side, so its front looks north at angle 0.
        front = (-math.sin(angle), math.cos(angle))
        if front[0] * (q[0] - c.x) + front[1] * (q[1] - c.y) < 0:
            angle += math.pi
        seats.append((c, angle))

    fixtures = s.STRtree([c for c, _ in benches + tables])
    old = [(x / 10, y / 10) for k in ('trees', 'illustrative', 'lamps') for x, y, _ in park[k]]
    old += [(x / 10, y / 10) for x, y, _ in city['trees'] if PARK.buffer(60).contains(s.Point(x / 10, y / 10))]
    standing = s.STRtree(s.points(old))
    planted = []

    def plant(p, spacing, size):
        if (water.distance(p) < 6 or bike.distance(p) < 15 or pool.distance(p) < 45 or near(paved, p, 4)
                or near(houses, p, 21) or near(fixtures, p, 7) or near(standing, p, 24)
                or any(p.distance(q) < spacing for q, _ in planted)):
            return
        planted.append((p, random.randint(*size)))

    ring, spacing, tries, size = GROVE
    grove = s.Polygon(ring)
    for _ in range(tries):
        p = s.Point(random.uniform(-880, -540), random.uniform(-8150, -7850))
        if grove.contains(p):
            plant(p, spacing, size)
    for (north, south), (lo, hi), spacing, tries, size in SHORE:
        for _ in range(tries):
            y = random.uniform(south, north)
            edge = s.LineString([(-1400, y), (0, y)]).difference(water)
            # The land starts where the easternmost piece of this row begins.
            bank = max(getattr(edge, 'geoms', [edge]), key=lambda g: g.bounds[2]).bounds[0]
            plant(s.Point(bank + random.uniform(lo, hi), y), spacing, size)

    def tenths(p):
        return [round(p.x * 10), round(p.y * 10)]

    def rows(items):
        return [[*tenths(c), round(math.remainder(a, math.tau) * 1000)] for c, a in items]

    return dict(
        pool=[tenths(s.Point(p)) for p in s.geometry.polygon.orient(pool).exterior.coords[:-1]],
        benches=rows(seats),
        tables=rows(tables),
        trees=[[*tenths(p), d] for p, d in planted],
        shore=[[round(x, 1), round(y, 1)] for x, y in shoreline(sites).simplify(0.7).coords],
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument('--raw', type=Path, help='directory with <layer>.zip archives')
    source.add_argument('--fetch', action='store_true', help='read City GIS downloads directly')
    beach = build(parser.parse_args().raw)
    print({key: len(value) for key, value in beach.items()})
    (HERE / 'magazine-beach.json').write_text(json.dumps(beach, separators=(',', ':')) + '\n')
