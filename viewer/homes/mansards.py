"""Find repeated small caps on steep roof faces. Check the aerial review
and the complete 3D sweep before adding an illustrative dormer. Run from
the repository root with the same inputs as roof_fit.py.
"""

import argparse
import json
import math
from collections import Counter
from pathlib import Path

import numpy as np
import shapely as geo
from roof_fit import HERE, ROOFS, extent, inventory, models, top


def steep_faces(vertices, triangles):
    """Local coordinates run along the eave, out, and up. Join facets
    sharing a slope, never spanning a hole in the resulting polygon."""
    faces = vertices[triangles]
    normals = np.cross(faces[:, 1]-faces[:, 0], faces[:, 2]-faces[:, 0])
    length = np.maximum(1e-8, np.linalg.norm(normals[:, :2], axis=1))
    pitch = length/abs(normals[:, 2])
    out = normals[:, :2]/length[:, None]*np.sign(normals[:, 2, None])
    for i in np.where((pitch >= 1.75) & (pitch < 6.5) & (length >= 12))[0]:
        pts = faces[i]
        low = pts[:, 2].min()
        if np.ptp(pts[:, 2]) < 3.36:
            continue
        x = pts[pts[:, 2].argmin(), :2]
        n = out[i]
        v = np.array([-n[1], n[0]])
        offset = faces[:, :, 2]-low + ((faces[:, :, :2]-x) @ n)*pitch[i]
        on = (np.max(abs(offset), axis=1) < .14) & (out @ n > .998)
        if np.any(np.where(on)[0] < i):
            continue
        q = faces[on].reshape((-1, 3))
        s = (q[:, :2]-x) @ v
        bottom = q[:, 2].min()
        height, width = np.ptp(q[:, 2]), np.ptp(s)
        if not (5.6 <= height <= 12.8 and width >= 13):
            continue
        start = x + min(s)*v + (low-bottom)/pitch[i]*n
        xy = np.c_[(q[:, :2]-start) @ v, q[:, 2]-bottom]
        shell = geo.union_all([geo.Polygon(r) for r in xy.reshape(-1, 3, 2)
                               if geo.Polygon(r).area > .1])
        if not shell.is_empty and shell.area >= width*height*.6:
            yield start, n, v, bottom, height, width, pitch[i], shell


def cap_shape(x, z, mid):
    """Fit two eaves and an apex. Limit the centre adjustment by the
    spacing of the returns. Prefer a level cap to a weak pitch estimate."""
    def fit(c):
        a = np.c_[np.ones(len(x)), -abs(x-c)]
        peak, k = np.linalg.lstsq(a, z, rcond=None)[0]
        residual = z - (peak-k*abs(x-c))
        return np.sqrt(np.mean(residual**2)), c, peak, k

    rmse, center, height, pitch = min(fit(mid+j) for j in np.linspace(-.48, .48, 17))
    if (rmse < .24 and .145 <= pitch <= .96 and
            np.count_nonzero(x < center-.39) >= 2 and np.count_nonzero(x > center+.39) >= 2):
        return center, height, pitch
    if np.std(z) < .185:
        return mid, np.median(z), 0.


def scan(plane, points, bias):
    """Look along a strip through the eave, leaving gaps in the returns
    between caps. High points farther up the slope can connect very
    distinct peaks. The laser measures roof positions, not the glazing."""
    start, n, v, base, height, width, pitch, _ = plane
    x = (points[:, :2]-start) @ v
    y = (points[:, :2]-start) @ n
    z = points[:, 2]-bias-base
    mask = ((x > .4) & (x < width-.4) & (y+z/pitch >= .58) &
            (y > -.92) & (y < 1.43) & (z > 4.5) & (z < height+.31))
    caps = np.c_[x[mask], y[mask], z[mask]]
    if len(caps) < 6:
        return
    caps = caps[np.argsort(caps[:, 0])]
    pending = np.split(caps, 1+np.flatnonzero(np.diff(caps[:, 0]) > 1.82))
    while pending:
        group = pending.pop()
        if len(group) < 6:
            continue
        along, out, up = group.T
        left, right = along[0], along[-1]
        if right-left > 7.45:
            # Two close dormers can appear as one broad patch. Only
            # separate them at a real void in the strip.
            gap = np.diff(along)
            if gap.max() > 1.34:
                pending.extend(np.split(group, [gap.argmax()+1]))
            continue
        back, front = np.percentile(out, [10, 90])
        if not (3.19 <= right-left <= 7.45 and -.68 <= front <= 1.36 and front-back >= .38):
            continue
        shape = cap_shape(along, up, (left+right)*.5)
        if not shape:
            continue
        center, peak, k = shape
        area = (x > left-.24) & (x < right+.24) & (y > back-.05) & (y < front+.68)
        if peak < 5.05 or np.any(z[area] > peak+.8):
            continue
        yield center, right-left, front, peak, len(group), k


def intersects(triangles, pitch, width, low, high, limit):
    """Clip against the whole open space from the slope to the viewer.
    A grid of samples can miss the cheek of an existing dormer."""
    offset = triangles[:, :, 1]+triangles[:, :, 2]/pitch
    mask = ((triangles[:, :, 0].max(axis=1) >= -width) &
            (triangles[:, :, 0].min(axis=1) <= width) &
            (triangles[:, :, 2].max(axis=1) >= low) &
            (triangles[:, :, 2].min(axis=1) <= high) &
            (triangles[:, :, 1].min(axis=1) <= limit) & (offset.max(axis=1) >= .10))
    for tri in triangles[mask]:
        part = list(tri)
        for normal, edge in [((1, 0, 0), -width), ((-1, 0, 0), -width),
                             ((0, 0, 1), low), ((0, 0, -1), -high),
                             ((0, -1, 0), -limit), ((0, 1, 1/pitch), .10)]:
            clipped = []
            prev = part[-1]
            a = np.dot(prev, normal)-edge
            for pt in part:
                b = np.dot(pt, normal)-edge
                if (a >= 0) != (b >= 0):
                    clipped.append(prev + (pt-prev)*a/(a-b))
                if b >= 0:
                    clipped.append(pt)
                prev, a = pt, b
            if not clipped:
                break
            part = clipped
        else:
            return True
    return False


def seat(plane, group, solids, base):
    """Test the stored, quantized dimensions, not just the ideal fit."""
    start, n, v, bottom, height, _, pitch, shell = plane
    x, width, front, cap, count, slope = group
    xy = np.rint((start+v*x)*100).astype(int)
    angle = round(math.atan2(*n)*10000)
    normal = np.array([math.sin(angle/10000), math.cos(angle/10000)])
    right = np.array([-normal[1], normal[0]])
    reference = round((bottom-base)*100)
    k = round(pitch*1000)
    top_z = round(min(cap-.11, height-.215)*100)
    d = round(min(.86, max(-.45, front-.31))*100)
    low_z = max(13, round(.11*100-d*(k/1000)))
    span = round(min(5.57, width*.91)*100)
    drop = round(slope*span/2)
    if top_z-low_z-drop < 392:
        return
    half = span/200+.21
    mask = geo.box(x-half, low_z/100-.06, x+half, top_z/100+.12)
    if not shell.covers(mask):
        return
    delta = solids[:, :, :2]-xy/100
    local = np.dstack((delta @ right, delta @ normal, solids[:, :, 2]-base-reference/100))
    if intersects(local, k/1000, half, low_z/100-.075, top_z/100+.13, d/100+1.25):
        return
    reach = (top_z/100)/(k/1000)+.26
    outline = geo.Polygon([xy/100+right*t+normal*s for t, s in
                           [(-half, -reach), (-half, d/100+.49),
                            (half, d/100+.49), (half, -reach)]])
    return [*map(int, xy), angle, reference, k, span, low_z, top_z, d, int(drop), count], outline


def build(cache, reviewed):
    _, selected = inventory()
    rows = {r: b for r, b in selected.items() if not b[8] or b[8][0] != "flat"}
    records = json.loads((HERE / "roofs.json").read_text())
    current = {}
    stats = Counter()
    for row, v, f, base, all_faces in models(rows, with_walls=True):
        b = rows[row]
        if b[7] and (b[7][3] or 0) > 2021:
            continue
        slopes = list(steep_faces(v, f))
        if not slopes:
            continue
        g = ROOFS["footprint"](b).buffer(-1)
        p = np.load(cache / "houses" / f"{row}.npy")
        p0 = p[geo.contains_xy(g, p[:, 0], p[:, 1])]
        if len(p0) < 175:
            continue
        delta = p0[:, 2]-top(v, f, p0[:, :2])
        if np.isfinite(delta).mean() < .88:
            continue
        bias = np.nanmedian(delta)
        err = abs(delta-bias)
        if abs(bias) >= 3.5 or np.nanmedian(err) >= .85 or np.mean(err < 1.6) < .63:
            continue
        candidates = []
        for plane in slopes:
            for group in scan(plane, p, bias):
                stats["clusters"] += 1
                if result := seat(plane, group, v[all_faces], base):
                    candidates.append(result)
        matches = []
        for item, area in candidates:
            # Require a companion cap with compatible height, width and
            # projection. Reject single patches, including likely chimneys.
            if not any(other is not item and abs(other[3]-item[3]) < 67 and
                       abs(other[3]+other[7]-item[3]-item[7]) < 84 and
                       abs(other[5]-item[5]) < 193 and abs(other[8]-item[8]) < 115
                       for other, _ in candidates):
                continue
            if any(area.intersects(q) for other, q in candidates if other is not item):
                continue
            if str(row) in records and any(area.intersects(extent(part[1:6], .2))
                                           for part in records[str(row)][2]):
                continue
            matches.append(item)
        if not matches:
            continue
        stats["supported"] += len(matches)
        if reviewed is not None:
            positions = reviewed.get(str(row), [])
            matches = [m for m in matches if m[:2] in positions]
            if not matches:
                continue
        stats["drawn"] += len(matches)
        current[row] = [b[0], b[6][3], sorted(matches)]
    if reviewed is not None:
        assert stats["drawn"] == sum(len(q) for q in reviewed.values()), "Recheck changed dormers"
    print(len(current), "mansards", dict(stats))
    return "{\n" + ",\n".join(f'  "{n}": '+json.dumps(current[n], separators=(",", ":"))
                               for n in sorted(current)) + "\n}\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("--candidates", type=Path, help="Write all geometric matches for aerial review")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    if args.candidates:
        args.candidates.write_text(build(args.cache, None))
    else:
        reviewed = json.loads((HERE / "evidence" / "mansards.json").read_text())
        data = build(args.cache, reviewed)
        output = HERE / "mansards.json"
        if args.write:
            output.write_text(data)
        elif output.read_text() != data:
            raise SystemExit("Review changed mansard details")
