"""Estimate illustrated roof colors from paired City surveys.

Run from the repository root after laser.py, roof_fit.py and aerial.py.
This reads local files only. The viewer gets small color samples, never imagery.
"""

import argparse
import json
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np
import shapely as geo
from aerial import ORIGIN, RES, WIDTH, address, group_by_cell
from roof_fit import HERE, extent, inventory, models, solar, supported_roof, top
from scipy.spatial import cKDTree


def patch(im, bounds, x, y):
    west, south, east, north = bounds
    c = np.floor((x + ORIGIN[0] - west) / RES).astype(int)
    r = np.floor((north - ORIGIN[1] - y) / RES).astype(int)
    assert np.min(r) >= 2 and np.min(c) >= 2 and np.max(r) < WIDTH - 2 and np.max(c) < WIDTH - 2
    # Centers and two-foot spans orthogonal to one another. Avoid high
    # local contrast at chimneys, leafy branches and points of glare.
    dx = np.array([-2, 0, 2, -2, 0, 2, -2, 0, 2])
    dy = np.array([-2, -2, -2, 0, 0, 0, 2, 2, 2])
    taps = im[r[:, None] + dy, c[:, None] + dx, ::-1].astype("f")
    color = np.median(taps, axis=1)
    lum = taps.mean(axis=2)
    rough = np.median(abs(lum - np.median(lum, axis=1)[:, None]), axis=1)
    return color, rough


def groups(b, survey, v, f, base, cache):
    above = supported_roof(b, v, f, base, cache)
    if not above:
        return
    g, p, ok, err, bias = above
    core = g.buffer(-3.6)
    if core.area < 115:
        return
    for box in survey:
        if core.intersects(panel := extent(box, 2.2)):
            core = core.difference(panel)
    if core.area < 115:
        return
    pts = p[ok][abs(err) < 1.16]
    pts = pts[geo.contains_xy(core, pts[:, 0], pts[:, 1])]
    if len(pts) < 115:
        return
    xy = pts[:, :2]
    # Use the same normal thresholds as wallPlanes. A white flat ell is
    # poor evidence for a tiled roof, even when attached to the same house.
    q = v[f]
    normal = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])
    vertical = abs(normal[:, 2]) / np.linalg.norm(normal, axis=1)
    z = np.column_stack(
        [top(v, f[use], xy) for use in ((vertical > 0.23) & (vertical <= 0.988), vertical > 0.988)]
    )
    highest = np.argmax(z, axis=1)
    placed = abs(z.max(axis=1) + bias - pts[:, 2]) < 1.16
    for part in (0, 1):
        keep = placed & (highest == part)
        local = xy[keep]
        if len(local) < 105:
            continue
        if not keep.all():
            local = local[cKDTree(xy[~keep]).query(local)[0] > 2.8]
        if len(local) < 105:
            continue
        # At most one vote per one-foot cell.
        _, idx = np.unique(np.floor(local).astype(int), axis=0, return_index=True)
        if len(idx) >= 84:
            yield part, local[idx]


def measure(c, rough):
    r, g, b = c.T
    bright = c.mean(axis=1)
    clean = (bright >= 29) & (bright <= 251) & (rough <= 10) & (2 * g - r - b < 13) & (b - r < 41)
    sample = c[clean]
    if len(sample) < 54 or np.mean(clean) < 0.38:
        return
    y = sample.mean(axis=1)
    lo, mid, hi = np.percentile(y, [20, 69, 91])
    radius = max(10, 0.13 * mid)
    group = sample[np.abs(y - mid) < radius]
    if len(group) < 36 or len(group) < 0.23 * len(c):
        return
    value = np.median(group, axis=0)
    return [*np.rint(value).astype(int).tolist(), int(lo), int(hi), len(sample), len(group)]


def field(B, S, keys, cache, panels, flights):
    frames = defaultdict(list)
    for n, entries in solar(panels, B, S).items():
        frames[n].extend(box for _, _, box in entries)
    for n, (_, _, items) in json.loads((HERE / "roofs.json").read_text()).items():
        frames[int(n)].extend(rec[1:6] for rec in items if rec[0] < 0)
    rows = {n for group in keys.values() for n in group}
    points = {}
    for n, v, f, base in models(rows):
        parts = dict(groups(S[n], frames[n], v, f, base, cache))
        if parts:
            points[n] = parts
    data = {}
    for cell, ids in keys.items():
        images = []
        for year in (2026, 2021):
            bounds, url, name = address(cell, year)
            im = cv2.imread(str(flights / name))
            if im is None or im.shape != (WIDTH, WIDTH, 3):
                raise ValueError(name)
            images.append(im)
        for n in ids:
            if n not in points:
                continue
            for part, xy in points[n].items():
                stats = [measure(*patch(im, bounds, *xy.T)) for im in images]
                data[f"{n}{'f' if part else 'p'}"] = [len(xy), *stats]
        del images
    return data


def match(data, flat):
    count, late, early = data
    if not late or not early:
        return
    # Different exposures and blue cast in the darker end of the 2026 flight.
    # Convert to a common scale using paired, low-texture areas. Do not
    # assume a dark deck under a white coating is the same finish.
    y1 = np.mean(early[:3])
    y2 = np.mean(late[:3])
    convert = lambda x: np.interp(
        x, [30, 45, 65, 80, 100, 120, 150, 190, 245], [64, 79, 98, 111, 127, 141, 161, 191, 239]
    )
    mid = convert(y1)
    if abs(mid - y2) > min(28, 14 + mid * 0.067):
        return
    if min(y1, y2) < 40 and max(y1, y2) < 55:
        return
    if y2 > 218 and y1 < 189:
        return
    if not flat and y2 > 205:
        return
    density = min(early[-1], late[-1]) / count
    terracotta = min(early[0] - early[2], late[0] - late[2]) > 25
    if density < (0.23 if terracotta else 0.27):
        return
    if not (flat and min(y1, y2) > 210 and density >= 0.4):
        if late[4] - late[3] > 115 or early[4] - early[3] > 133:
            return
    a = np.array(early[:3], float) - y1
    b = np.array(late[:3], float) - y2
    a *= 0.84
    # Expected difference in blue cast at the two dates.
    a += np.array([-2.8, -0.7, 3.5]) * min(1, max(0, (155 - y2) / 75))
    if np.max(abs(a - b)) > 13:
        return
    color = np.rint(0.3 * (a + mid) + 0.7 * np.array(late[:3])).astype(int)
    return bytes(color.astype("uint8")).hex()


def readings(data, selected):
    colors = defaultdict(lambda: [None, None])
    for key, rec in data.items():
        n = int(key[:-1])
        flat = key[-1] == "f"
        shade = match(rec, flat)
        if shade:
            colors[n][int(flat)] = shade
    # A few checked roof changes have independent views in the intermediate
    # survey. Other uncertain surfaces retain their existing Walk material.
    for key, entry in json.loads((HERE / "evidence/finishes.json").read_text()).items():
        n = int(key)
        if entry["id"] != selected[n][0]:
            raise ValueError(f"Check roof {n}")
        for i, label in enumerate(("pitch", "flat", "slopes")):
            if label in entry:
                if entry[label] and not all(
                    entry.get(s) for s in ("2023", "2026", "bbox", "pixels")
                ):
                    raise ValueError(f"Check observations for {n}")
                if label == "slopes":
                    colors[n].append(entry[label])
                else:
                    colors[n][i] = entry[label]
    return {n: [selected[n][0], *rgb] for n, rgb in colors.items() if any(rgb)}


def pack(results):
    return (
        "{\n"
        + ",\n".join(
            f'  "{n}": ' + json.dumps(results[n], separators=(",", ":")) for n in sorted(results)
        )
        + "\n}\n"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="Laser cache")
    parser.add_argument("survey", type=Path, help="Directory containing RooftopSolarPanels.zip")
    parser.add_argument("flights", type=Path, help="Private aerial image cache")
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--report", type=Path, help="Optional local per-surface sample statistics")
    opt = parser.parse_args()
    buildings, selected = inventory()
    data = field(buildings, selected, group_by_cell(selected), opt.cache, opt.survey, opt.flights)
    if opt.report:
        opt.report.write_text(json.dumps(data))
    result = readings(data, selected)
    print(
        len(result),
        "buildings",
        sum(bool(row[1]) for row in result.values()),
        "pitched",
        sum(bool(row[2]) for row in result.values()),
        "flat",
    )
    generated = pack(result)
    target = HERE / "colors.json"
    if opt.write:
        target.write_text(generated)
    elif target.read_text() != generated:
        raise SystemExit("Review changed roof color samples")
