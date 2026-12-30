"""Fit stepped solids for distant roofs in Illustrated Walk. See README.md."""
import argparse
import csv
import gzip
import json
from pathlib import Path

import laspy
import numpy as np
from pyproj import Transformer
import rasterio.features as features
import scipy.ndimage as nd
from scipy.signal import find_peaks
from scipy.spatial import cKDTree
import shapely as geo
from shapely.affinity import affine_transform

from source import BOX, ORIGIN, sources

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CELL = 4  # feet
TENTH = 0.1


def returns(folder, control=False):
    """Class 6 first returns, local State Plane feet, absolute NAVD88 feet."""
    transform = Transformer.from_crs(3857, 2249, always_xy=True)
    chunks = []
    for tile in sources(folder, control=control):
        points = laspy.read(tile)
        use = (np.asarray(points.return_number) == 1) & (np.asarray(points.classification) == 6)
        if not use.any():
            continue
        x, y = transform.transform(np.asarray(points.x)[use], np.asarray(points.y)[use])
        x -= ORIGIN[0]
        y -= ORIGIN[1]
        inside = (x >= BOX[0]) & (x <= BOX[2]) & (y >= BOX[1]) & (y <= BOX[3])
        z = np.asarray(points.z)[use] * 3937 / 1200
        chunks.append(np.c_[x[inside], y[inside], z[inside]])
    return np.concatenate(chunks)


def candidates():
    def rows(name):
        with (ROOT / name).open() as handle:
            return list(csv.DictReader(handle))
    dates = {int(r["building_row"]): r for r in rows('data/building-dates.csv')}
    models = {int(r["row"]): r for r in rows('walk/tiles/models.csv')}
    permits = {r["mbl"] for r in rows('data/building-permits.csv')}
    houses = json.loads((ROOT / 'walk/house-models/index.json').read_text())['rows']
    with gzip.open(ROOT / 'walk/sites.dat') as f:
        sites = json.load(f)
    for b in sites['B']:
        id_, _, kind, polygons, row, lots, model, *_ = b
        if kind != 'BLDG' or len(polygons) != 1 or not model or model[0] >= '2021' or model[4] < 30:
            continue
        if b[9] or str(row) in houses or any(sites['P'][i][1] in permits for i, _ in lots):
            continue
        other = dates[row]
        if other["assessed_year_built"] >= "2021" or other["project_completed"] >= "2021" or other["map_lot"] in permits:
            continue
        assert models[row]["building_id"] == other["building_id"] == id_
        outer, *holes = [np.array(r).reshape(-1, 2) / 10 for r in polygons[0]]
        site = geo.Polygon(outer, holes)
        x, y, east, north = site.bounds
        if x < BOX[0] or y < BOX[1] or east > BOX[2] or north > BOX[3]:
            continue
        if site.is_valid and site.area >= 3200:
            yield b, site, float(models[row]['ground_ft'])


def signature(poly):
    """Match the current footprint, including courtyards, before using a profile."""
    value = 2166136261
    for ring in poly:
        for n in [len(ring), *ring]:
            value = ((value ^ n) * 16777619) & 0xffffffff
    return value


def cells(site, hits, floor):
    # Turn the grid to the building's own axes. A line and its perpendicular
    # have the same phase after multiplying their bearings by four.
    v = np.diff(np.array(site.exterior.coords), axis=0)
    angle = np.angle(np.sum(np.hypot(*v.T) ** 2 * np.exp(4j * np.arctan2(v[:, 1], v[:, 0])))) / 4
    a, b = np.cos(angle), np.sin(angle)
    rotation = np.array([[a, -b], [b, a]])
    start = np.floor((np.array(site.exterior.coords) @ rotation).min(axis=0) / CELL) - 2
    x, y = ((hits[:, :2] @ rotation / CELL - start).astype(int)).T
    shape = (y.max() + 3, x.max() + 3)
    key = y * shape[1] + x
    # A wall can produce a column of returns. Choose an upper quartile
    # per occupied cell and weight every cell equally, regardless of density.
    order = np.lexsort((hits[:, 2], key))
    ids, left, count = np.unique(key[order], return_index=True, return_counts=True)
    chosen = order[left + count * 3 // 4]
    values = hits[chosen, 2] - floor
    i, j = x[chosen], y[chosen]
    # Neither withheld fold contributes points to the fit.
    fold = (3 * i + 2 * j) % 7
    centers = ((np.c_[i, j] + start + .5) * CELL) @ rotation.T
    origin = (start * CELL) @ rotation.T
    world = [a * CELL, -b * CELL, b * CELL, a * CELL, *origin]
    image = np.full(shape, np.nan)
    train = fold >= 2
    image[j[train], i[train]] = values[train]
    return image, world, fold, centers, values


def modes(z, peak):
    # Find supported *flat* levels. Smooth at two feet, prefer well
    # separated modes and retain the City's exact maximum height.
    hist = np.bincount(np.clip(np.rint(z).astype(int), 0, int(peak + 12)))
    signal = nd.gaussian_filter1d(np.r_[hist.astype(float), np.zeros(8)], 2)
    peaks, _ = find_peaks(signal, distance=8, prominence=max(1, len(z) * .002))
    decks = []
    for p in peaks:
        if p < 12 or p > peak - 7:
            continue
        band = z[np.abs(z - p) <= 3]
        if len(band) >= max(15, .05 * len(z)):
            decks.append((len(band), round(float(np.median(band)), 1)))
    if not decks or np.sum(z >= peak - 7) < .035 * len(z):
        return []
    return sorted(v for _, v in sorted(decks, reverse=True)[:4]) + [peak]


def outlines(mask, world, under):
    # Fit aligned rectangles and Ls. Remove narrow returns and stray
    # components before trimming the outside edges back to the roof below.
    mask = nd.binary_opening(nd.binary_closing(mask, np.ones((3, 3))), np.ones((3, 3)))
    pieces = []
    for mapping, _ in features.shapes(mask.astype('u1'), mask=mask):
        region = affine_transform(geo.geometry.shape(mapping), world)
        if region.area >= 150:
            pieces.append(region.simplify(4 if region.area >= 2000 else 2.6))
    if not pieces:
        return
    # Leave a small inset for quantization. It keeps a rounded edge from
    # projecting beyond the supporting wall or into a courtyard.
    safe = under.buffer(-.2, join_style='mitre')
    trimmed = geo.intersection(geo.union_all(pieces), safe, grid_size=TENTH)
    polygons = [p for p in geo.get_parts(trimmed) if p.area >= 150]
    if not polygons:
        return
    return geo.orient_polygons(geo.union_all(polygons))


def fit(site, image, world, peak):
    known = np.isfinite(image)
    z = image[known]
    if len(z) < 80 or np.abs(np.quantile(z, .98) - peak) > max(10, .07 * peak):
        return
    decks = modes(z, peak)
    if not decks:
        return
    # Fill only a narrow gap where the grid meets an edge or a held-out
    # cell. Larger empty regions are left as the lower roof.
    dist, nearest = nd.distance_transform_edt(~known, return_indices=True)
    smoothed = nd.median_filter(image[tuple(nearest)], size=3)
    levels = [(decks[0], site)]
    for low, high in zip(decks, decks[1:]):
        mask = (smoothed > (low + high) * .5) & (dist <= 1.8)
        upper = outlines(mask, world, levels[-1][1])
        if upper is None:
            return
        if upper.area > levels[-1][1].area * .96:
            levels[-1] = (high, levels[-1][1])
        else:
            levels.append((high, upper))
    if len(levels) > 1:
        return levels


def encoded(shape):
    def ring(r):
        return np.rint(np.asarray(r.coords)[:-1] * 10).astype(int).ravel().tolist()
    return [[ring(p.exterior), *map(ring, p.interiors)] for p in geo.get_parts(shape)]


def fit_rows(points):
    tree = cKDTree(points[:, :2])
    data = {}
    checks = []
    candidates_seen = 0
    for b, site, floor in candidates():
        candidates_seen += 1
        x, y, r, t = site.bounds
        hit = points[tree.query_ball_point([(x + r) / 2, (y + t) / 2], np.hypot(r - x, t - y) / 2)]
        hit = hit[geo.contains_xy(site.buffer(-2), hit[:, 0], hit[:, 1])]
        if len(hit) < 160:
            continue
        peak = b[6][4]
        image, world, fold, centers, observed = cells(site, hit, floor)
        levels = fit(site, image, world, peak)
        if not levels:
            continue
        predicted = np.full(len(observed), levels[0][0], dtype=float)
        for h, outline in levels[1:]:
            predicted[geo.intersects_xy(outline, *centers.T)] = h
        old = np.abs(peak - observed)
        new = np.abs(predicted - observed)
        screen = fold == 1
        if screen.sum() < 18 or new[screen].mean() > old[screen].mean() * .7 or np.median(new[screen]) > 5:
            continue
        row = b[4]
        data[row] = [b[0], b[6][0], signature(b[3][0]), levels[0][0],
                     [[h, encoded(p)] for h, p in levels[1:]]]
        # Reserve fold zero for the report only. It never selects a roof.
        test = fold == 0
        checks.append((row, b[0], len(levels), round(site.area), len(hit), int(screen.sum()),
                       int(test.sum()), round(old[test].mean(), 3), round(new[test].mean(), 3)))
    print(candidates_seen, 'eligible footprints,', len(checks), 'step profiles')
    return data, checks


def write(points):
    data, checks = fit_rows(points)
    (HERE / 'profiles.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    with (HERE / 'checks.csv').open('w') as output:
        writer = csv.writer(output, lineterminator='\n')
        writer.writerow(['row', 'building_id', 'levels', 'area_sqft', 'inset_returns', 'screen_cells',
                         'test_cells', 'flat_mae_ft', 'stepped_mae_ft'])
        writer.writerows(checks)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    write(returns(parser.parse_args().folder))
