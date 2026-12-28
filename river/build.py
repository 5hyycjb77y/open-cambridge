#!/usr/bin/env python3
"""Make river/basin.json and river/conditions.json. Needs numpy.

    python3 river/build.py [USGS.json WIND.csv]

basin.json comes from the City water outline already in walk/sites.dat: how the
water spreads between the banks, and a centerline with the room on each side.
conditions.json condenses ten years of USGS daily flow and three years of hourly
Boston wind. Give both downloads to rebuild it. README.md has their addresses.
"""
import base64, collections, csv, gzip, json, math, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CELL = 32                      # Feet, while solving.
X0, X1, Y0, Y1 = -8192, 13312, -10752, 0
OUT = (-6144, 12288, 96)       # West and east edges and cell size of the saved field.


def outline():
    for poly in json.loads(gzip.open(ROOT / "walk/sites.dat").read())["water"]:
        x = poly[0][::2]
        if min(x) < -55000 and max(x) > 90000:
            return [np.array(r, float).reshape(-1, 2) / 10 for r in poly]


def raster(rings, xs, ys):
    """Even and odd crossings along each row of cell centers."""
    mask = np.zeros((len(ys), len(xs)), bool)
    for ring in rings:
        a, b = ring, np.roll(ring, -1, 0)
        for j, y in enumerate(ys):
            hit = (a[:, 1] > y) != (b[:, 1] > y)
            p, q = a[hit], b[hit]
            for x in p[:, 0] + (y - p[:, 1]) * (q[:, 0] - p[:, 0]) / (q[:, 1] - p[:, 1]):
                mask[j] ^= xs > x
    return mask


def stream(rings):
    """Stream function: 0 on the Cambridge bank, 1 on the Boston bank.

    Its slope is the share of the flow in each foot of width, so the water keeps
    moving past narrow places faster than wide ones and never crosses a bank.
    Islands are ignored here and masked afterward.
    """
    xs = np.arange(X0 + CELL / 2, X1, CELL)
    ys = np.arange(Y0 + CELL / 2, Y1, CELL)
    water = raster(rings[:1], xs, ys)
    ring = rings[0]
    west, east = int(np.argmin(ring[:, 0])), int(np.argmax(ring[:, 0]))
    order = np.arange(len(ring))
    first = (order > min(west, east)) & (order < max(west, east))
    # The Cambridge arc is the one that passes Riverside Boat Club.
    near = int(np.argmin(np.hypot(*(ring - (-985, -7268)).T)))
    boston = (first != first[near]).astype(float)
    psi = np.full(water.shape, 0.5)
    rim = ~water & (np.roll(water, 1, 0) | np.roll(water, -1, 0) | np.roll(water, 1, 1) | np.roll(water, -1, 1))
    for j, i in zip(*np.nonzero(rim)):
        psi[j, i] = boston[np.argmin(np.hypot(ring[:, 0] - xs[i], ring[:, 1] - ys[j]))]
    red = np.add.outer(np.arange(len(ys)), np.arange(len(xs))) % 2 == 0
    masks = [water & red, water & ~red]
    for _ in range(3000):
        for m in masks:
            mean = (np.roll(psi, 1, 0) + np.roll(psi, -1, 0) + np.roll(psi, 1, 1) + np.roll(psi, -1, 1)) / 4
            psi[m] += 1.93 * (mean[m] - psi[m])
    return xs, ys, water & raster(rings, xs, ys), psi


def sampler(xs, ys, grid):
    def at(x, y):
        u, v = (x - xs[0]) / CELL, (y - ys[0]) / CELL
        i, j = int(u), int(v)
        f, g = u - i, v - j
        return (1 - g) * ((1 - f) * grid[j, i] + f * grid[j, i + 1]) + g * ((1 - f) * grid[j + 1, i] + f * grid[j + 1, i + 1])
    return at


def smooth(a, sigma):
    r = int(3 * sigma)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    return np.stack([np.convolve(np.pad(c, r, mode="reflect", reflect_type="odd"), k, "valid") for c in a.T], 1)


def centerline(rings, xs, ys, water, psi, vx, vy):
    """Follow the middle of the flow downstream, then measure to each bank."""
    fx, fy, value = (sampler(xs, ys, g) for g in (vx, vy, psi))
    i = int((-7900 - X0) / CELL)
    j = np.argmin(abs(psi[:, i] - 0.5) + ~water[:, i])
    p = np.array([-7900.0, ys[j]])
    line = [p]
    while p[0] < 10500 and len(line) < 4000:
        d = np.array([fx(*p), fy(*p)])
        d /= np.hypot(*d)
        p = p + d * 10
        n = np.array([-d[1], d[0]])          # Left of the flow, toward Cambridge.
        p = p + n * np.clip((value(*p) - 0.5) * 200, -4, 4)
        line.append(p)
    line = smooth(np.array(line), 14)
    along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))])
    s = np.arange(0, along[-1], 40)
    line = np.stack([np.interp(s, along, line[:, k]) for k in (0, 1)], 1)
    t = np.gradient(line, axis=0)
    t /= np.hypot(*t.T)[:, None]
    a = np.concatenate(rings)
    b = np.concatenate([np.roll(r, -1, 0) for r in rings])
    def reach(p, n):
        e = b - a
        det = n[0] * e[:, 1] - n[1] * e[:, 0]
        det[det == 0] = 1e-9
        w = a - p
        far = (w[:, 0] * e[:, 1] - w[:, 1] * e[:, 0]) / det
        on = (w[:, 0] * n[1] - w[:, 1] * n[0]) / det
        return far[(far > 0) & (on >= 0) & (on <= 1)].min(initial=3000)
    rows = []
    for p, d in zip(line, t):
        n = np.array([-d[1], d[0]])
        rows.append([round(p[0], 1), round(p[1], 1), round(reach(p, n)), round(reach(p, -n))])
    return rows


def basin():
    rings = outline()
    xs, ys, water, psi = stream(rings)
    # Unit flow per foot of width: the stream function turned a quarter circle.
    dy, dx = np.gradient(psi, CELL)
    vx, vy = -dy, dx
    line = centerline(rings, xs, ys, water, psi, vx, vy)
    west, east, size = OUT
    k = size // CELL
    i = (west - X0) // CELL
    w = (east - west) // size
    h = (Y1 - Y0) // size
    def coarse(g):
        return g[: h * k, i : i + w * k].reshape(h, k, w, k).mean((1, 3))[::-1]
    wet = coarse(water.astype(float))
    safe = np.maximum(wet, 1e-6)
    fx, fy = coarse(vx * water) / safe, coarse(vy * water) / safe
    # Widths of 250 ft and up: a share of up to 1/250 per foot.
    scale = 127 * 250 / 1.2
    data = np.zeros((h, w, 3), np.uint8)
    data[..., 0] = np.clip(128 + fx * scale * (wet > 0.2), 0, 255).round()
    data[..., 1] = np.clip(128 + fy * scale * (wet > 0.2), 0, 255).round()
    data[..., 2] = (wet * 255).round()
    return {
        "west": west, "north": 0, "cell": size, "width": w, "height": h, "share": round(1 / scale, 9),
        "runs": runs(data), "step": 40, "center": [v for r in line for v in r],
    }


def runs(data):
    """[cells to skip, base64 of the next wet cells], in reading order."""
    flat, out, i = data.reshape(-1, 3), [], 0
    wet = flat[:, 2] > 0
    while i < len(flat):
        j = i
        while j < len(flat) and not wet[j]: j += 1
        k = j
        while k < len(flat) and wet[k]: k += 1
        if k > j: out.append([j - i, base64.b64encode(flat[j:k].tobytes()).decode()])
        i = k
    return out


def conditions(usgs, wind):
    flow = collections.defaultdict(list)
    for r in json.load(open(usgs))["value"]["timeSeries"][0]["values"][0]["value"]:
        if float(r["value"]) >= 0:
            flow[int(r["dateTime"][5:7])].append(float(r["value"]))
    hours = collections.defaultdict(list)
    for r in csv.reader(open(wind)):
        try: speed, bearing = float(r[3]), float(r[2])
        except (ValueError, IndexError): continue
        month, hour = int(r[1][5:7]), int(r[1][11:13])    # Already Boston clock time.
        gust = float(r[4]) if r[4] else None
        hours[month, hour].append((speed, bearing, gust))
    typical = []
    for m in range(1, 13):
        row = []
        for h in range(24):
            rows = [r for r in hours[m, h] if r[0] >= 3]
            # The usual quarter it blows from: the busiest 60 degrees.
            best = max(range(0, 360, 10), key=lambda a: sum(abs((r[1] - a + 180) % 360 - 180) <= 30 for r in rows))
            picked = [r for r in rows if abs((r[1] - best + 180) % 360 - 180) <= 30]
            e = sum(math.sin(math.radians(r[1])) for r in picked)
            n = sum(math.cos(math.radians(r[1])) for r in picked)
            row.append([round(float(np.median([r[0] for r in hours[m, h]])) * 0.514444, 1), round(math.degrees(math.atan2(e, n)) % 360)])
        typical.append(row)
    ratio = [r[2] / r[0] for rows in hours.values() for r in rows if r[2] and r[0] >= 8]
    return {
        "flow": [[round(float(np.percentile(flow[m], p))) for p in (10, 50, 90)] for m in range(1, 13)],
        "wind": typical, "gust": round(float(np.median(ratio)), 2),
        "days": sum(map(len, flow.values())), "hours": sum(map(len, hours.values())),
    }


if __name__ == "__main__":
    (ROOT / "river/basin.json").write_text(json.dumps(basin(), separators=(",", ":")) + "\n")
    if len(sys.argv) == 3:
        (ROOT / "river/conditions.json").write_text(json.dumps(conditions(*sys.argv[1:]), separators=(",", ":")) + "\n")
