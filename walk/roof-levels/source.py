"""Read 2021 USGS EPT nodes covering the Kendall and MIT roof study."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import time
from urllib.request import urlopen

from pyproj import Transformer

ROOT = 'https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/'
BOX = (3450, -8050, 9450, -3150)
ORIGIN = (761000, 2963000)
DEPTH = 10
MANIFEST = Path(__file__).with_name("source.sha256")


def cached(folder, path, fetch):
    out = folder / path.split("/")[-1]
    if not out.exists() and fetch:
        for pause in (2, 4, 8, None):
            try:
                with urlopen(ROOT + path, timeout=60) as src:
                    data = src.read()
                if path.endswith('.laz') and data[:4] != b'LASF':
                    raise ValueError('Bad point tile ' + path)
                out.write_bytes(data)
                break
            except OSError:
                if pause is None:
                    raise
                time.sleep(pause)
    return out


def tiles(folder, fetch=False, depth=DEPTH):
    def read(path):
        return json.loads(cached(folder, path, fetch).read_text())
    head = read("ept.json")
    x0, y0, _, x1, *_ = head['bounds']
    p = Transformer.from_crs(2249, 3857, always_xy=True)
    left, low, right, high = p.transform_bounds(*(v + ORIGIN[i % 2] for i, v in enumerate(BOX)))
    tree = read("ept-hierarchy/0-0-0-0.json")
    result = {}
    todo = [(0, 0, 0, 0)]
    while todo:
        d, i, j, k = todo.pop()
        name = f'{d}-{i}-{j}-{k}'
        width = (x1 - x0) / 2**d
        x, y = x0 + i * width, y0 + j * width
        if name not in tree or x > right or x + width < left or y > high or y + width < low:
            continue
        if tree[name] == -1:
            tree.update(read(f'ept-hierarchy/{name}.json'))
        if tree[name] > 0:
            result[name] = tree[name]
        if d < depth:
            todo.extend((d+1, 2*i+a, 2*j+b, 2*k+c) for a in (0, 1) for b in (0, 1) for c in (0, 1))
    return result


def sources(folder, fetch=False, record=False, control=False):
    nodes = tiles(folder, fetch, depth=DEPTH + int(control))
    if control:
        # A disjoint sample of finer returns from the same flight.
        nodes = {k: n for k, n in nodes.items() if k.startswith(f"{DEPTH+1}-") and
                 int(hashlib.sha256(k.encode()).hexdigest()[:8], 16) % 6 == 0}
    print(len(nodes), 'files,', sum(nodes.values()), 'returns before clipping', flush=True)

    def tile(key):
        out = cached(folder, f'ept-data/{key}.laz', fetch)
        return out, hashlib.sha256(out.read_bytes()).hexdigest()

    with ThreadPoolExecutor(6) as pool:
        files = list(pool.map(tile, sorted(nodes)))
    manifest = ''.join(f'{digest}  {file.name}\n' for file, digest in files)
    path = MANIFEST.with_name('control.sha256') if control else MANIFEST
    if record:
        path.write_text(manifest)
    elif manifest != path.read_text():
        raise ValueError("Different USGS source files. Check the edition before rebuilding.")
    return [f for f, _ in files]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--fetch', action='store_true')
    parser.add_argument('--record', action='store_true')
    parser.add_argument('--control', action='store_true')
    args = parser.parse_args()
    args.folder.mkdir(exist_ok=True, parents=True)
    sources(args.folder, args.fetch, args.record, args.control)
