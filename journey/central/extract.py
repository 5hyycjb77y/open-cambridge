"""Rebuild the contemporary Central Square pocket from checked-in municipal layers."""
import gzip, json, math
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[1]
streets = json.load(gzip.open(root/'walk/streets.json.gz'))
ft = 1200/3937
# Node 782, EPSG:2249. +X grid east, +Z grid south. Surface = local Y 0.
x0, y0 = 763187.6, 2958493.
node = [21876,-45070]
assert any(r[0]=='Prospect St' and r[1][:2]==node and r[3]==782 for r in streets['paths'])

def points(r, building=False):
    if building:
        return [[round((x-x0)*ft,3),round((y0-y)*ft,3)] for x,y in zip(r[::2],r[1::2])]
    return [[round((x-node[0])*ft/10,3),round((node[1]-y)*ft/10,3)] for x,y in zip(r[::2],r[1::2])]

def near(r):
    return any(math.hypot(x,z)<112 for x,z in r)

def inside(x,z,r):
    return sum((b>z)!=(d>z) and x<(c-a)*(z-b)/(d-b)+a
               for (a,b),(c,d) in zip(r,r[1:]+r[:1]))%2

data = dict(origin2249=[x0,y0],eye=[0,1.65,16.5],fov=62,headings=[0,90,180,270],buildings=[])
for key in ['walks','markings','islands']:
    data[key]=[[points(r) for r in p] for p in streets[key] if near(points(p[0]))]
for key in ['trees','lights']:
    data[key]=[points(p[:2])[0]+p[2:] for p in streets[key] if near(points(p[:2]))]
for name,h,kind,polys,row in json.load(open(root/'buildings.json')):
    for poly in polys:
        if near(points(poly[0],True)):
            data['buildings'].append([name,row,round(h*ft,2) if h else None,kind,[points(r,True) for r in poly]])
def walk(x,z):
    return any(sum(inside(x,z,r) for r in p)%2 for p in data['walks']) and not any(inside(x,z,b[-1][0]) for b in data['buildings'])
print([(z,[x for x in range(-6,7) if walk(x,z)]) for z in [15,16,16.5,17,18,19]])
assert walk(0,16.5)
(here/'modern.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print({k:len(v) for k,v in data.items() if isinstance(v,list)})
# As in viewer/houses.js, flatten the city ground while preserving roof steps.
import struct
wanted = {b[1] for b in data['buildings']}
meshes = {}
for tile in sorted((root/'walk/tiles').glob('*.bin')):
    buf = tile.read_bytes()
    pos = 4
    for _ in range(struct.unpack_from('<I',buf)[0]):
        row, floor, n, m = struct.unpack_from('<IfII',buf,pos)
        pos += 16
        if row in wanted:
            xyz = struct.unpack_from(f'<{3*n}f',buf,pos)
            indices = struct.unpack_from(f'<{3*m}I',buf,pos+12*n)
            assert max(indices) < n and row not in meshes
            low = min(xyz[2::3])
            base = low if low > floor+.5 else floor
            coords = []
            for east,north,z in zip(xyz[::3],xyz[1::3],xyz[2::3]):
                coords.extend([round((east-node[0]/10)*ft,3),
                               round(max(-.15,z-base)*ft,3),
                               round((node[1]/10-north)*ft,3)])
            meshes[row] = dict(tile=tile.name, vertices=coords, indices=indices)
        pos += 12*(n+m)
    assert pos == len(buf)
(here/'solids.json').write_text(json.dumps(meshes,separators=(',',':'))+'\n')
