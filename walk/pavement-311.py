"""Build from a saved projection of Cambridge Open311. See pavement-311.md."""
import gzip
import json
import sys
from pathlib import Path

from pyproj import Transformer
from shapely import Point, Polygon, STRtree
from shapely.ops import nearest_points

streets = json.loads(gzip.decompress(Path('walk/streets.json.gz').read_bytes()))
project = Transformer.from_crs(4326, 2249, always_xy=True)

def ring(coords):
    return [(x / 10, y / 10) for x, y in zip(coords[::2], coords[1::2])]

def surfaces(key):
    # Keep the entire painted disc clear of driveways, lawns and gutters.
    polygons = (Polygon(ring(outer), [ring(h) for h in holes]) for outer, *holes in streets[key])
    return STRtree([p.buffer(-1.6) for p in polygons])

layers = [surfaces('roads'), surfaces('walks')]
marks = []
seen = set()
for row in sorted(json.loads(Path(sys.argv[1]).read_text()),
                  key=lambda r: (r['ticket_created_date_time'], r['ticket_id']), reverse=True):
    if not row.get('lat') or not row.get('lng'):
        continue
    x, y = project.transform(float(row['lng']), float(row['lat']))
    at = Point(x - 761000, y - 2963000)
    sidewalk = int(row['issue_type'] == 'Sidewalk Defect')
    layer = layers[sidewalk]
    p = nearest_points(at, layer.geometries[layer.nearest(at)])[1]
    if p.distance(at) > 18:
        continue
    cell = (round(p.x / 9), round(p.y / 9), sidewalk)
    if cell in seen:
        continue
    seen.add(cell)
    # Closed and archived reports become subtle repair seams, never active holes.
    repaired = row['ticket_status'] not in ('Open', 'Acknowledged')
    marks.append([round(p.x * 10), round(p.y * 10), sidewalk + 2 * repaired, int(row['ticket_id'])])

Path('viewer/pavement-311.json').write_text(json.dumps(marks, separators=(',', ':')) + '\n')
print(len(marks), [sum(m[2] == k for m in marks) for k in range(4)])
