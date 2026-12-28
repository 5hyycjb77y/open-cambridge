"""Fit small illustrated roof details to the measured Cambridge roof triangles.

Run from the project root using the model kit environment. See README.md for
input preparation. No network access or changes to the municipal models.
"""

import argparse
from collections import Counter, defaultdict
from hashlib import sha256
import json
import math
from pathlib import Path
import struct
import sys

import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import shapely as geo

from laser import HERE, ROOFS, inventory

sys.path.insert(0, str(HERE.parents[1] / "building-models"))
from check import top


def models(rows, *, with_walls=False):
    folder = Path("walk/tiles")
    for tile in json.loads((folder / "index.json").read_bytes())["tiles"]:
        data = (folder / tile["file"]).read_bytes()
        if sha256(data).hexdigest() != tile["sha256"]:
            raise ValueError(tile["file"])
        i = 4
        for _ in range(struct.unpack_from("<I", data)[0]):
            row, floor, n, m = struct.unpack_from("<IfII", data, i)
            i += 16
            if row in rows:
                v = np.frombuffer(data, "<f4", 3*n, i).reshape(-1, 3).astype("d")
                f = np.frombuffer(data, "<u4", 3*m, i+12*n).reshape(-1, 3)
                low = v[:, 2].min()
                base = low if low > floor + .5 else floor
                q = v[f]
                area = np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0])[:, 2]
                ok = (q[:, :, 2].max(axis=1) > base+4) & (abs(area) > .0001)
                if with_walls:
                    yield row, v, f[ok], base, f
                else:
                    yield row, v, f[ok], base
            i += 12*(n+m)


def axes(az):
    c, s = math.cos(az/1000), math.sin(az/1000)
    return np.array([[c, s], [s, -c]])


def rectangle(box):
    x, y, az, length, width = box
    u, v = length/20, width/20
    corners = np.array([[-u, v], [u, v], [u, -v], [-u, -v]])
    return geo.Polygon(corners @ axes(az) + [x/10, y/10])


def plane(faces, box, base=0., margin=0., *, rack=False):
    """Require continuous support over the *whole* final rectangle.

    Work in the bank's horizontal axes. A point grid could straddle a
    small opening or miss one raised triangle cutting through a corner.
    """
    x, y, az, length, width = box
    l, w = length/20 + margin, width/20 + margin
    q = geo.box(-l, -w, l, w)
    xy = (faces[:, :, :2] - [x/10, y/10]) @ axes(az).T
    polys = geo.polygons(xy)
    hits = np.where(geo.intersects(polys, q))[0]
    if not len(hits):
        return
    planes = np.linalg.solve(
        np.dstack((xy[hits], np.ones((len(hits), 3)))), faces[hits, :, 2, None]
    )[:, :, 0]
    ix = np.where(geo.intersects_xy(polys[hits], 0., 0.))[0]
    if not len(ix):
        return
    ref = planes[ix[np.argmax(planes[ix, 2])]]
    # Test the quantized gradients and height used by the rendering code.
    a, b = (int(round(x*10000)) for x in ref[:2])
    level = int(round((ref[2]-base)*100))
    fit = np.array([a/10000, b/10000, base+level/100])
    supports = []
    pieces = []
    limit = .038
    # One observed module may sit across a shallow change in drainage
    # slope. Fit a single rigid rack there. Never extend this exception
    # to whole banks, skylights or a chimney. A candidate must still
    # have full coverage and clear the *entire* top surface, even at a
    # small interior triangle. Keep the backing embedded on both sides.
    if rack and math.hypot(a, b) < 1600:
        for k, p in zip(hits, planes):
            part = q.intersection(polys[k])
            pts = geo.get_coordinates(part)
            if not len(pts):
                continue
            z = pts @ p[:2] + p[2]
            delta = z - (pts @ ref[:2] + ref[2])
            if delta.max() < -.7:
                continue
            if np.max(abs(delta)) > .7 or np.linalg.norm(p[:2]) > .16:
                return
            pieces.append(np.column_stack((pts, z)))
        if not pieces:
            return
        pts = np.vstack(pieces)
        xy = np.column_stack((pts[:, :2], np.ones(len(pts))))
        # Minimize maximum separation. Triangle subdivision should
        # not give one corner more weight than the other three.
        limits = np.column_stack((np.vstack((xy, -xy)), -np.ones(2*len(xy))))
        rhs = np.r_[pts[:, 2], -pts[:, 2]]
        result = linprog([0, 0, 0, 1], limits, rhs, bounds=(None, None), method="highs")
        if not result.success or result.x[3] > .085:
            return
        coeff = result.x
        a, b = (int(round(x*10000)) for x in coeff[:2])
        level = int(round(100*(coeff[2] - base)))
        fit = np.array([a/10000, b/10000, base+level/100])
        limit = .093
    for k, p in zip(hits, planes):
        part = q.intersection(polys[k])
        pts = geo.get_coordinates(part)
        if not len(pts):
            continue
        delta = pts @ (p-fit)[:2] + (p-fit)[2]
        if delta.max() > limit:
            return
        if delta.min() >= -limit:
            supports.append(part)
    if supports and q.difference(geo.union_all(supports)).area < 1e-5:
        return a, b, level


def rectangles(p):
    """Inset survey rectangles. For an L or a stepped outline, try bands
    along its major edge. Every fitted band must be inside the source.
    """
    simple = ROOFS["fit"](p)
    if simple:
        yield simple[1]
        return
    ring = np.array(p.exterior.coords)
    edge = np.diff(ring, axis=0)
    dx, dy = edge[np.argmax(np.linalg.norm(edge, axis=1))]
    az = round(1000*(math.atan2(dy, dx) % math.pi))
    basis = axes(az)
    flat = geo.Polygon(ring @ basis.T)
    ys = sorted(set(np.round((ring @ basis.T)[:, 1], 1)))
    # Suppress tiny bands caused by rounding in the original outline.
    bands = []
    for t in ys:
        if not bands or t - bands[-1] >= .45:
            bands.append(t)
    left, _, right, _ = flat.bounds
    for low, high in zip(bands, bands[1:]):
        if high-low < 2.2:
            continue
        cut = flat.intersection(geo.box(left-1, low+.09, right+1, high-.09))
        for part in geo.get_parts(cut):
            if part.area < 8 or part.geom_type != "Polygon":
                continue
            result = ROOFS["fit"](geo.Polygon(np.array(part.exterior.coords) @ basis))
            if result and p.covers(rectangle(result[1])):
                yield result[1]


def solar(folder, buildings, selected):
    bank = defaultdict(list)
    hosts = geo.STRtree([ROOFS["footprint"](b) for b in buildings])
    for _, fid, p, height in ROOFS["survey"](folder, "SolarPanels"):
        hits = hosts.query(p, predicate="intersects")
        if len(hits) != 1 or not hosts.geometries[hits[0]].covers(p):
            continue
        b = buildings[hits[0]]
        if b[4] not in selected or not height or height < 7 or b[7] and (b[7][3] or 0) > 2018:
            continue
        for box in rectangles(p):
            # Reserve half an inch around the fitted rim before checking
            # the minimum module size, lidar density and full roof plane.
            if not p.covers(extent(box, .05)):
                box = [*box[:3], box[3]-2, box[4]-2]
            if box[4] >= 16 and box[3] >= 29 and p.covers(extent(box, .05)):
                bank[b[4]].append((fid, height, box))
    return bank


def extent(box, margin):
    return rectangle(box).buffer(margin, join_style="mitre")


def fit_array(q, box, height, faces, base, points, bias, *, rack=False, glass=False):
    # The .069 ft rim is extruded along the surface normal. Its horizontal
    # projection is at most .069/2 * 1.22 ft beyond the reference rectangle.
    support = plane(faces, box, base, .05)
    if support is None and rack:
        support = plane(faces, box, base, .05, rack=True)
    if support is None:
        return
    a, b, level = support
    length, width = box[3:]
    amp = (length*abs(a) + width*abs(b))/200000
    if np.hypot(a, b) > 12200 or (height is not None and abs(height-level/100) > amp+2.25):
        return
    # The survey is older than the scan. Require a compatible surface
    # under the array, allowing for its thickness and modest datum error.
    pts = points[geo.contains_xy(q, points[:, 0], points[:, 1])]
    if len(pts) < max(5, q.area*.18):
        return
    uv = (pts[:, :2] - np.array(box[:2])/10) @ axes(box[2]).T
    err = pts[:, 2] - (uv @ np.array([a, b])/10000 + base + level/100 + bias)
    if glass:
        # For a continuous raised return, compare to the actual top of
        # the rendered panel (.201 + .054 in roofs.mjs). No adjustment
        # to the roof plane, its bias or the support under the rim.
        # Only an individually read grid can request this check. Require
        # dense, consistently positive support over the entire bank.
        if height is not None or rack or len(err) < max(16, q.area*.45):
            return
        lo, hi = np.percentile(err, [5, 95])
        if lo < .25 or hi-lo > .6 or np.max(err) > 1.6:
            return
        if any(np.sum((uv[:, 0]*x >= 0) & (uv[:, 1]*y >= 0)) < 3
               for x in (-1, 1) for y in (-1, 1)):
            return
        err = err - .255
    if (np.mean(abs(err) < 1.5) < .78 or np.median(abs(err)) > .92 or
            np.sum(err > 2.) > 1 or np.max(err) > 3.8):
        return
    return [*box, a, b, level]


def grid_boxes(grid):
    """Observed occupied cells in a rectified aerial, in local horizontal feet.

    Join adjacent cells within a row, longest first. If a run straddles
    planes its shorter prefixes can still be fitted to one face at a time.
    """
    az = grid["angle"]
    w, d = grid["size"]
    dx, dy = grid["pitch"]
    if not 1.45 <= w <= dx or not 1.45 <= d <= dy:
        raise ValueError("Check panel size and spacing")
    for j, line in enumerate(grid["rows"]):
        if set(line) - set("1."):
            raise ValueError("Unknown cell marking")
        for i, mark in enumerate(line):
            if mark == ".":
                continue
            candidates = []
            for count in range(len(line[i:].split(".")[0]), 0, -1):
                uv = [(i+(count-1)/2)*dx, j*dy]
                xy = np.array(grid["origin"]) + uv @ axes(az)
                box = [*np.rint(xy*10).astype(int).tolist(), az,
                       round(10*(w+dx*(count-1))), round(10*d)]
                candidates.append((count, box))
            yield candidates


def recent_banks(grids, faces, base, points, bias, g, placed):
    """Aerials provide plan locations only. Require mesh and laser support."""
    for grid in grids:
        skip = 0
        for choices in grid_boxes(grid):
            if skip:
                skip -= 1
                continue
            for count, box in choices:
                bounds = extent(box, .05)
                if not g.covers(bounds) or any(bounds.intersects(r) for r in placed):
                    continue
                fit = fit_array(rectangle(box), box, None, faces, base, points, bias,
                                rack=count == 1 and bool(grid.get("rack")),
                                glass=grid.get("surface") == "glass")
                if fit:
                    placed.append(bounds)
                    skip = count-1
                    yield [-2026, *fit, count, 1]
                    break


def roof_light(box, faces, base, points, bias, g, placed, *, twin=None):
    """A small glazed hatch seen in two surveys, with laser support.

    Some laser shots penetrate the glass. Use only the cluster at the
    roof and fit the curb to the plane at its final, quantized position.
    """
    footprint = extent(box, .08)
    if not g.covers(footprint) or any(footprint.intersects(r) for r in placed):
        return
    fit = plane(faces, box, base, .08)
    if not fit or math.hypot(*fit[:2]) > 10000:
        return
    # Do not count adjacent glazing as the roof around a curb. Verify
    # that the companion is close, clear and on the same roof plane.
    if twin is not None:
        other = extent(twin, .08)
        if box[2] != twin[2] or not 0 < footprint.distance(other) < .65:
            return
        neighbor = plane(faces, twin, base, .08)
        offset = (np.array(twin[:2]) - box[:2]) @ axes(box[2]).T / 10
        predicted = fit[2]/100 + offset @ np.array(fit[:2])/10000
        if (not neighbor or math.dist(fit[:2], neighbor[:2]) > 100
                or abs(predicted - neighbor[2]/100) > .06):
            return
    if math.hypot(*fit[:2]) > 2400:
        # On a pitched roof, an apparent light could sit over a dormer
        # or straddle two planes in the scan. Check the adjacent return
        # heights against the same slope before seating its curb.
        strip = footprint.buffer(2.3).difference(footprint)
        if twin is not None:
            strip = strip.difference(other)
        ring = points[geo.contains_xy(strip, points[:, 0], points[:, 1])]
        axis = (ring[:, :2] - np.array(box[:2])/10) @ axes(box[2]).T
        delta = ring[:, 2] - (base+bias+fit[2]/100 + axis @ np.array(fit[:2])/10000)
        if len(ring) < 15 or np.mean(abs(delta) < .55) < .8:
            return
    pts = points[geo.contains_xy(footprint, points[:, 0], points[:, 1])]
    uv = (pts[:, :2] - np.array(box[:2])/10) @ axes(box[2]).T
    h = pts[:, 2] - (base+bias+fit[2]/100 + uv @ np.array(fit[:2])/10000)
    near = h[(h > -.45) & (h < 2.65)]
    if len(near) < max(4, .48*len(h)) or np.any(h > 3.2):
        return
    height = round(100*np.clip(np.median(near), .38, 1.36))
    placed.append(footprint)
    return [-1, *box, *fit, height]


def observed_stack(reading, faces, base, points, bias, g, placed):
    """A stack seen in a photograph and two aerials, with a measured roof seat.

    Its top is an estimate from the facade. Require elevated returns at
    that location, including on a pitch where the upper curb is close to
    the ridge and some of the returns fall on the flashing.
    """
    *box, height = reading
    if not (12 <= box[3] <= 60 and 12 <= box[4] <= 60):
        return
    footprint = extent(box, .17)
    if not g.covers(footprint) or any(footprint.intersects(r) for r in placed):
        return
    fit = plane(faces, box, base, .17)
    if not fit:
        return
    a, b, level = fit
    span = (box[3]*abs(a) + box[4]*abs(b))/200000
    rise = (height-level)/100
    if rise-span < 1.62 or rise > 8.55:
        return
    q = points[geo.contains_xy(footprint, points[:, 0], points[:, 1])]
    uv = (q[:, :2]-np.array(box[:2])/10) @ axes(box[2]).T
    z = q[:, 2]-base-bias
    caps = z[z > level/100 + uv @ np.array([a,b])/10000 + 1]
    if len(caps) < 4 or np.ptp(caps) > .78 or abs(np.median(caps)-height/100) > 1.5:
        return
    placed.append(footprint)
    return [0, *box, *fit, height, len(caps)]


def ridge_cap(box, faces, base, points, bias, g, placed):
    """A small cap crossing two roof faces, seen on both aerials.

    Fit the two skirts separately. Only accept a continuous, almost
    level ridge inside the box with laser support on both sides.
    """
    if not (24 <= box[3] <= 64 and 14 <= box[4] <= 36):
        return
    bounds = extent(box, .18)
    if not g.covers(bounds) or any(bounds.intersects(r) for r in placed):
        return
    center, basis = np.array(box[:2])/10, axes(box[2])
    xy = (faces[:, :, :2] - center) @ basis.T
    w, d = np.array(box[3:])/20 + .18
    area = geo.box(-w, -d, w, d)
    pieces = geo.intersection(geo.polygons(xy), area)
    hits = np.flatnonzero(geo.area(pieces) > 1e-7)
    if len(hits) != 2 or area.difference(geo.union_all(pieces[hits])).area > 1e-6:
        return
    fits = np.linalg.solve(np.dstack((xy[hits], np.ones((2, 3)))),
                           faces[hits, :, 2, None] - base)[:, :, 0]
    (right, ry, r), (left, ly, l) = sorted(fits.tolist())
    if not (-1 < right < -.22 and .22 < left < 1 and max(abs(ry), abs(ly)) < .006):
        return
    x = round((r-l)/(left-right), 2)
    peak = round(l + x*left, 2)
    if abs(x) > .31*w:
        return
    grades = [round(left, 4), round(right, 4)]
    for i, (slope, across, level) in zip(hits, fits):
        u, v = geo.get_coordinates(pieces[i]).T
        expected = peak + np.minimum((u-x)*grades[0], (u-x)*grades[1])
        if np.max(abs(u*slope + v*across + level - expected)) > .025:
            return
    pts = points[geo.contains_xy(bounds, points[:, 0], points[:, 1])]
    z = pts[:, 2] - base - bias
    keep = z > peak + .55
    sides = ((pts[keep, :2]-center) @ basis.T)[:, 0]
    if keep.sum() < 6 or np.ptp(z[keep]) > .85 or min(sides) > x-.6 or max(sides) < x+.6:
        return
    high = round(float(np.median(z[keep])), 2)
    if not .88 <= high-peak <= 5:
        return
    low = peak - max((w+x)*left, (w-x)*-right)
    placed.append(bounds)
    return [0, *box, 0, 0, round(low*100), round(high*100), int(keep.sum()),
            [x, peak, *grades]]


def lights_and_stacks(record, faces, base, points, bias, g, placed):
    boxes = record.get("lights", [])
    profiles = record.get("profiles", [None] * len(boxes))
    if len(profiles) != len(boxes) or any(s not in (None, "split", "ridge") for s in profiles):
        raise ValueError("Check roof light profiles")
    twins = {}
    for i, j in record.get("pairs", []):
        if (not isinstance(i, int) or not isinstance(j, int) or
                not 0 <= i < j < len(boxes) or i in twins or j in twins):
            raise ValueError("Invalid roof light pair")
        twins[i], twins[j] = boxes[j], boxes[i]
    parts, trial = [], placed.copy()
    for i, box in enumerate(boxes):
        light = roof_light(box, faces, base, points, bias, g, trial, twin=twins.get(i))
        if not light:
            raise ValueError(f"Check light {box} at {record['id']}")
        if profiles[i]:
            if light[6:8] != [0, 0] or min(box[3:]) < 34 or (profiles[i] == "ridge" and box[3] > box[4]):
                raise ValueError("Check the curb under the roof light")
            light.append(profiles[i])
        parts.append(light)
    for reading in record.get("stacks", []):
        stack = observed_stack(reading, faces, base, points, bias, g, trial)
        if not stack:
            raise ValueError(f"Check stack {reading} at {record['id']}")
        parts.append(stack)
    if "ridgeCap" in record:
        cap = ridge_cap(record["ridgeCap"], faces, base, points, bias, g, trial)
        if not cap:
            raise ValueError(f"Check ridge cap at {record['id']}")
        parts.append(cap)
    placed[:] = trial
    return parts


def clusters(xy):
    pairs = cKDTree(xy).query_pairs(1.83, output_type="ndarray")
    if not len(pairs):
        return
    graph = coo_matrix((np.ones(len(pairs)), pairs.T), shape=(len(xy), len(xy)))
    _, ids = connected_components(graph, directed=False)
    for i in np.flatnonzero(np.bincount(ids) >= 5):
        yield ids == i

def projections(points, difference, g, faces, base, bias):
    """Small raised returns are silhouette hints. Do not infer their use."""
    high = (difference > 1.95) & (difference < 12)
    if high.sum() < 5:
        return
    upper = points[high]
    with np.errstate(invalid="ignore", divide="ignore"):
        corners = np.array(g.minimum_rotated_rectangle.exterior.coords)
    x, y = corners[1]-corners[0]
    az = round((math.atan2(y, x) % math.pi)*1000)
    basis = axes(az)
    for group in clusters(upper[:, :2]):
        cluster = upper[group]
        z = cluster[:, 2]
        if np.quantile(z, .88)-np.quantile(z, .12) > .48:
            continue
        xy = cluster[:, :2] @ basis.T
        w, d = np.ptp(xy, axis=0)
        if min(w, d) < .62 or max(w, d) > 3.82 or max(w, d) > 3*min(w, d):
            continue
        cap = np.median(z)
        if np.quantile(abs(z-cap), .8) > .29:
            continue
        center = np.rint((xy.min(0) + xy.max(0)) @ basis * 5).astype(int)
        box = [int(center[0]), int(center[1]), az, round(w*10)+6, round(d*10)+6]
        if not g.covers(extent(box, .17)) or len(z) < rectangle(box).area*.65:
            continue
        support = plane(faces, box, base, .17)
        if support is None:
            continue
        a, b, level = support
        height = round((cap-bias-base)*100)
        span = (box[3]*abs(a) + box[4]*abs(b))/200000
        rise = (height-level)/100
        if rise - span < 1.62 or rise > 8.55 or rise < 2.53:
            continue
        # Require a dense, nearly level top separated on all sides.
        around = abs((points[:, :2]-center/10) @ basis.T) - np.array(box[3:])/20
        gap = around.max(axis=1)
        ring = (gap > .45) & (gap < 3.85)
        if np.sum(ring) < 12 or np.mean(abs(difference[ring]) < 1.18) < .76:
            continue
        if np.sum((gap < -.12) & (points[:, 2] < cap-1.3)) > 1:
            continue
        if np.sum((gap > .25) & (gap < 1.75) & (difference > 1.75)) > 1:
            continue
        if np.sum((gap < 2.15) & (points[:, 2] > cap+.86)):
            continue
        yield [*box, a, b, level, height, len(z)]


def supported_roof(b, v, f, base, cache):
    """Return the scan and its vertical bias for a compatible City mesh."""
    if b[7] and (b[7][3] or 0) > 2021:
        return
    g = ROOFS["footprint"](b).buffer(-.75)
    p = np.load(cache / "houses" / f"{b[4]}.npy")
    p = p[(p[:, 2] > base+6) & geo.contains_xy(g, p[:, 0], p[:, 1])]
    if len(p) < 225:
        return
    z = top(v, f, p[:, :2])
    ok = np.isfinite(z)
    if np.mean(ok) < .9:
        return
    delta = p[ok, 2]-z[ok]
    bias = np.median(delta)
    err = delta-bias
    if abs(bias) > 3.5 or np.median(abs(err)) > .81 or np.mean(abs(err) < 1.6) < .65:
        return
    return g, p, ok, err, bias


def panel_bands(rec, originals, faces, base, points, bias, g, placed):
    """Read a complete rectangular grid on each existing tilted rack.

    Keep its surveyed centre, angle and height check. When a full rim
    would overhang the mesh, try a concentric inset up to 0.4 ft per
    edge. Require support for the whole band, including its trim.
    """
    original = {fid: (height, box) for fid, height, box in originals}
    bands = rec["bands"]
    if (rec["grids"] or len(original) != len(originals)
            or sorted(fid for fid, _, _ in bands) != sorted(original)):
        raise ValueError("Each measured rack needs exactly one grid")
    for fid, cols, rows in bands:
        height, (x, y, angle, length, width) = original[fid]
        if not all(type(k) is int and k > 0 for k in (cols, rows)):
            raise ValueError("Invalid panel count")
        for trim in range(9):
            box = [x, y, angle, length-trim, width-trim]
            if min(box[3]/cols, box[4]/rows) < 14.5:
                raise ValueError(f"Recheck panel spacing at rack {fid}")
            bounds = extent(box, .05)
            if not g.covers(bounds) or any(bounds.intersects(r) for r in placed):
                continue
            fit = fit_array(rectangle(box), box, height, faces, base, points, bias)
            if fit is None:
                continue
            placed.append(bounds)
            yield [-2026, *fit, cols, rows]
            break
        else:
            raise ValueError(f"Unseated rack {fid}")


def crosscheck_outlines(rec, originals, fitted):
    """One replacement bank per unseated survey band. No mixed versions."""
    if not originals or rec.get("surveyIds") != sorted({fid for fid, _, _ in originals}):
        return False
    if len(originals) != len(fitted) or not {"2023", "2026"} <= rec.get("surveys", {}).keys():
        return False
    available = [rectangle(bank[1:6]) for bank in fitted if bank[0] == -2026]
    for _, _, box in originals:
        prior = rectangle(box)
        matches = [i for i, bank in enumerate(available)
                   if prior.hausdorff_distance(bank) < 2.5 and
                   prior.intersection(bank).area > .6*max(prior.area, bank.area)]
        if len(matches) != 1:
            return False
        available.pop(matches[0])
    return not available


def build(cache, folder):
    buildings, selected = inventory()
    outlines = solar(folder, buildings, selected)
    arrays = {int(k): v for k, v in json.loads((HERE / "evidence/arrays.json").read_text()).items()}
    for row, rec in arrays.items():
        if selected[row][0] != rec["id"] or bool(outlines[row]) != bool(rec.get("surveyIds")):
            raise ValueError(f"Reconcile aerial {row} with City outlines and building ID")
    result, summary = {}, Counter()
    for row, v, f, base in models(selected):
        b = selected[row]
        scan = supported_roof(b, v, f, base, cache)
        if scan is None:
            continue
        g, p, ok, err, bias = scan
        summary["compatible roofs"] += 1
        placed, items = [], []
        faces = v[f]
        for fid, height, box in outlines[row]:
            q = extent(box, .05)
            if any(q.intersects(r) for r in placed):
                continue
            packed = fit_array(rectangle(box), box, height, faces, base, p, bias)
            if packed:
                placed.append(q)
                items.append([fid, *packed])
        if row in arrays:
            rec = arrays.pop(row)
            banks = (list(panel_bands(rec, outlines[row], faces, base, p, bias, g, placed))
                     if "bands" in rec else list(recent_banks(rec["grids"], faces, base, p, bias, g, placed)))
            if items or (outlines[row] and not crosscheck_outlines(rec, outlines[row], banks)):
                raise ValueError(f"Check existing City solar on {row} before using aerial measurements")
            items.extend(banks)
            cells = sum(s.count("1") for grid in rec["grids"] for s in grid["rows"])
            cells += sum(cols*rows for _, cols, rows in rec.get("bands", []))
            fitted = sum(item[9]*item[10] for item in items if item[0] < 0)
            if fitted != cells or not (cells or rec.get("lights") or rec.get("stacks") or rec.get("ridgeCap")):
                raise ValueError(f"Recheck {row} aerial. Supported {fitted} of {cells} cells.")
            summary["aerial cells"] += fitted
            items.extend(lights_and_stacks(rec, faces, base, p, bias, g, placed))
            summary["roof lights"] += len(rec.get("lights", []))
        for stack in projections(p[ok], err, g, faces, base, bias):
            q = extent(stack[:5], .17)
            if any(q.intersects(r) for r in placed):
                continue
            placed.append(q)
            items.append([0, *stack])
        if items:
            result[row] = [b[0], b[6][3], items]
            ids = {item[0] for item in items if item[0] > 0}
            summary["solar roofs"] += int(any(item[0] not in (-1, 0) for item in items))
            summary["solar outlines"] += len(ids)
            summary["banks"] += sum(item[0] not in (-1, 0) for item in items)
            summary["projections"] += sum(not item[0] for item in items)
    if arrays:
        raise ValueError(f"Missing roof support at {list(arrays)}")
    print(len(result), "roof illustrations", dict(summary))
    encode = lambda value: json.dumps(value, separators=(",", ":"), allow_nan=False)
    return "{\n" + ",\n".join(f'  "{n}": {encode(result[n])}' for n in sorted(result)) + "\n}\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("survey", type=Path, help="Folder containing RooftopSolarPanels.zip")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    generated = build(args.cache, args.survey)
    target = HERE / "roofs.json"
    if args.write:
        target.write_text(generated)
    elif generated != target.read_text():
        raise SystemExit("Review changed home roof placement")
