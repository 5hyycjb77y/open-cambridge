"""Extract compact campus surroundings from the walk snapshot, in its original units."""
import gzip
import json
from pathlib import Path
import struct

root = Path(__file__).resolve().parents[2]
streets = json.load(gzip.open(root/'walk/streets.json.gz'))
sites = json.load(gzip.open(root/'walk/sites.dat'))
targets = [(7428, 'harvard', '318-24'), (17052, 'mit', '668-32')]


def box(r):
    return [min(r[::2]), min(r[1::2]), max(r[::2]), max(r[1::2])]


def extract(row, site, expected_id):
    anchor, = [b for b in sites['B'] if b[4] == row]
    assert anchor[0] == expected_id
    a, b, c, d = box(anchor[3][0][0])
    u, v = (a+c)/2, (b+d)/2

    def near(coords, radius=6600):
        x, y, xx, yy = box(coords)
        return x < u+radius and xx > u-radius and y < v+radius and yy > v-radius

    out = {}
    for name, records in streets.items():
        key = {'curbs': lambda r: r, 'trees': lambda r: r[:2], 'lights': lambda r: r,
               'paths': lambda r: r[1]}.get(name, lambda r: r[0])
        out[name] = [r for r in records if near(key(r))]
    blocks = []
    tiles = set()
    for bid, h, kind, polys, n, links, model, *_ in sites['B']:
        if kind != 'BLDG' or not any(near(p[0], 5500) for p in polys):
            continue
        if model and n != row:
            tiles.add(model[3])
        blocks.append(dict(id=bid, peak=h, row=n, rings=polys))
    by_id = {s['row']:s for s in blocks if s['row'] != row}
    for tile in sorted(tiles):
        data = (root/'walk/tiles'/f'{tile}.bin').read_bytes()
        offset = 4
        for _ in range(struct.unpack_from('<I', data)[0]):
            ix, floor, n, m = struct.unpack_from('<IfII', data, offset)
            offset += 16
            if ix in by_id:
                xyz = struct.unpack_from(f'<{3*n}f', data, offset)
                low = min(xyz[2::3])
                base = low if low > floor + .5 else floor
                vertices = [round(val if j%3 != 2 else max(-.15, val-base), 2)
                            for j, val in enumerate(xyz)]
                idx = struct.unpack_from(f'<{3*m}I', data, offset+12*n)
                assert max(idx) < n
                by_id[ix].update(vertices=vertices, indices=idx)
            offset += 12*(n+m)
        assert offset == len(data)
    data = dict(row=row, streets=out, buildings=blocks)
    raw = json.dumps(data, separators=(',',':')).encode('utf8')
    # Omit gzip time and OS-specific metadata for deterministic rebuilds.
    payload = bytearray(gzip.compress(raw, compresslevel=9, mtime=0))
    payload[9] = 255
    (root/'campus'/f'{site}.dat').write_bytes(payload)
    print(site, len(blocks), 'buildings,', len(payload), 'bytes')


if __name__ == '__main__':
    for target in targets:
        extract(*target)
