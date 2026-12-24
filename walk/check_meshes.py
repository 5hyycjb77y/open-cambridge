"""Audit the serialized tile files, model registry and FY2027 visual hints."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import struct
import numpy as np

ROOT = Path(__file__).resolve().parent


def audit(buildings, folder):
    if not __debug__:
        raise RuntimeError('Run the checker without Python optimization so assertions are enabled.')
    pins = json.loads((ROOT/'mesh_sources.json').read_text())
    assert hashlib.sha256(buildings.read_bytes()).hexdigest() == pins['buildings_sha256']
    features = {b[4]:b for b in json.loads(buildings.read_text())}
    index = json.loads((folder/'index.json').read_text())
    assert index['version'] == 1 and index['origin'] == [761000, 2963000]
    assert len(index['tiles']) == len(pins['tiles'])
    assert {tile['id'] for tile in index['tiles']} == set(pins['tiles'])
    assert sum(t['bytes'] for t in index['tiles']) == index['stats']['bytes']
    with (folder/'models.csv').open(encoding='utf8', newline='') as f:
        models = list(csv.DictReader(f))
    register = {int(item['row']):item for item in models}
    assert len(register) == len(models) == len({item['model_id'] for item in models})
    rows, vertices, faces, nonflat, degenerate = set(), 0, 0, 0, 0
    for tile in index['tiles']:
        content = (folder/tile['file']).read_bytes()
        assert len(content) == tile['bytes']
        assert hashlib.sha256(content).hexdigest() == tile['sha256']
        count, = struct.unpack_from('<I',content)
        assert count == tile['count']
        pos = 4
        for i in range(count):
            key,ground,n,m = struct.unpack_from('<IfII',content,pos)
            pos += 16
            assert key not in rows and key in features and key in register
            rows.add(key)
            info = register[key]
            assert info['tile'] == tile['id'] and info['building_id'] == features[key][0]
            assert float(info['iou']) >= (.65 if info['method']=='id+overlap' else .85)
            assert abs(float(info['ground_ft'])-ground) < .0001
            xyz = np.frombuffer(content,'<f4',3*n,pos).reshape(-1,3)
            pos += n * 12
            tri = np.frombuffer(content,'<u4',3*m,pos).reshape(-1,3)
            pos += m * 12
            assert n>0 and m>0 and np.isfinite(xyz).all() and tri.max() < n
            assert np.all(xyz[:,:2] >= tile['bbox'][:2]) and np.all(xyz[:,:2] <= tile['bbox'][2:])
            assert abs(float(xyz[:,2].max())-ground-float(info['peak_above_ground_ft'])) < .001
            q = xyz[tri].astype('f8')
            normal = np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
            length = np.linalg.norm(normal,axis=1)
            nonflat += int(np.any((normal[:,2]>.1*length) & (normal[:,2]<.999*length)))
            degenerate += int(sum(length<1e-7))
            vertices += n
            faces += m
        assert pos == len(content)
    assert rows == set(register)
    assert len(rows) == index['stats']['matched']
    assert vertices == index['stats']['vertices'] and faces == index['stats']['triangles']
    hints = json.loads((folder/'facades.json').read_text())
    for row,values in hints.items():
        assert features[int(row)][2]=='BLDG' and len(values)==4
        mat, style, stories, year = values
        assert mat in {None,'brick','shingle','clapboard','siding','stucco','concrete','glass','metal','stone'}
        assert stories is None or 0 < stories <= 50
        assert year is None or 1600 <= year <= 2026
    assert len(hints) == 7160 and sum(int(k) in rows for k in hints) == 6929
    assert [sum(item[i] is not None for item in hints.values()) for i in range(4)] == [7114,7151,7160,7154]
    print('Tiles', len(index['tiles']), 'models',len(rows),'vertices',vertices,'triangles',faces)
    print('Sloped upward facets on',nonflat,'models. Tiny or degenerate triangles',degenerate)
    print('Median IoU',np.median([float(r['iou']) for r in models]))
    print('Median centroid distance in feet',np.median([float(r['centroid_gap_ft']) for r in models]))
    print('Visual hints',len(hints),'of which matched to models',sum(int(k) in rows for k in hints))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--buildings',type=Path,default=ROOT.parent/'buildings.json')
    ap.add_argument('--tiles',type=Path,default=ROOT/'tiles')
    args=ap.parse_args()
    audit(args.buildings,args.tiles)
