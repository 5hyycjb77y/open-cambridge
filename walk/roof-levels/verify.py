"""Score the saved outlines against EPT nodes excluded from the entire fit."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree
import shapely as geo

from build import HERE, candidates, returns, signature


def compare(points):
    tree = cKDTree(points[:, :2])
    profiles = json.loads((HERE / 'profiles.json').read_text())
    for b, site, floor in candidates():
        record = profiles.pop(str(b[4]), None)
        if not record:
            continue
        ident, date, outline, first, levels = record
        assert (ident, date, outline) == (b[0], b[6][0], signature(b[3][0]))
        assert levels[-1][0] == b[6][4]
        x, y, r, t = site.bounds
        hit = points[tree.query_ball_point([(x + r) / 2, (y + t) / 2], np.hypot(r - x, t - y) / 2)]
        hit = hit[geo.contains_xy(site.buffer(-2), hit[:, 0], hit[:, 1])]
        roof = np.full(len(hit), first, dtype=float)
        previous = site
        bottom = first
        for top, outlines in levels:
            parts = []
            for poly in outlines:
                outer, *holes = [np.array(r).reshape(-1, 2) / 10 for r in poly]
                parts.append(geo.Polygon(outer, holes))
            surface = geo.MultiPolygon(parts)
            assert top > bottom and surface.is_valid and previous.covers(surface), b[4]
            roof[geo.intersects_xy(surface, hit[:, 0], hit[:, 1])] = top
            previous, bottom = surface, top
        if len(hit):
            z = hit[:, 2] - floor
            yield b[4], b[0], len(z), round(np.abs(z - b[6][4]).mean(), 3), round(np.abs(z - roof).mean(), 3)
    assert not profiles


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    data = list(compare(returns(parser.parse_args().folder, control=True)))
    with (HERE / 'control.csv').open('w') as output:
        writer = csv.writer(output, lineterminator='\n')
        writer.writerow(['row', 'building_id', 'returns', 'flat_mae_ft', 'stepped_mae_ft'])
        writer.writerows(data)
    n = sum(r[2] for r in data)
    print(len(data), 'roofs,', n, 'additional returns')
    print('Mean absolute difference, feet', [round(float(sum(r[2]*r[i] for r in data) / n), 2) for i in (3, 4)])


if __name__ == '__main__':
    main()
