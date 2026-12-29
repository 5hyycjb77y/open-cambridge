"""Reproduce the small Illustrated Walk drawings from local survey inputs."""

import argparse
import json
import math
import re
import subprocess
from collections import Counter
from hashlib import sha256
from pathlib import Path

import cv2
import numpy as np
import shapely as geo
from scan_yards import HERE, ROOFS, targets

# isort: split
from aerial import WIDTH, address, group_by_cell
from drive import Drives
from facets import fit_facets
from fit import read, rectangle, rotation
from folded import fit_folds
from grade import fit_at_grade, move_eaves
from ridgeline import fit_ridgeline
from roof_colors import match, measure, patch
from roof_fit import models, plane, top
from slopes import fit_slopes

TARGET = HERE / "drawings.json"


def readings(selected):
    """Review by identity. A removed structure must not gain detail again."""
    review = json.loads((HERE / "evidence.json").read_text())
    for key, entry in review.items():
        row = selected.get(int(key))
        # An unresolved roof on a lot now excluded by another drawing
        # stays excluded. Never disregard an active reading.
        if not row and entry.get("omit"):
            continue
        if not row or (entry["id"], entry["lot"]) != (row[1], row[3]):
            raise ValueError(f"Check the outbuilding and lot for {key}")
    return {int(k): v for k, v in review.items()}


def band_color(finish):
    if len(finish) != 1 or not re.fullmatch("[0-9a-f]{6}", finish[0]):
        raise ValueError("A cover band needs its own color")
    return finish[0]


def ridge_bands(record, faces, base, center, angle):
    """Fold a cap over the shared edge of two opposing planes."""
    kind, x, y, length, width, height, *finish = record
    rgb = band_color(finish)
    vertices = np.unique(faces.reshape(-1, 3), axis=0)
    # A measured gable can lean along its length. Triangulation across
    # the plan sometimes adds vertices on the fold. Require one straight
    # crest in three dimensions, well separated from the eave vertices.
    near_top = vertices[:, 2] >= vertices[:, 2].max() - 0.45
    crest = vertices[near_top]
    if len(crest) > 2:
        # A short segment of the outline can rise almost to the ridge.
        # Keep only the vertices shared by both slopes. Allow for the
        # last bit of rounding when cutting the edge from opposite ends.
        normals = np.cross(faces[:, 1] - faces[:, 0], faces[:, 2] - faces[:, 0])
        slope = np.round(normals[:, :2] / normals[:, 2:3], 5)
        sides, index = np.unique(slope, axis=0, return_inverse=True)
        if len(sides) != 2:
            raise ValueError("Check the two ridge planes")
        keep = np.ones(len(crest), bool)
        for group in (0, 1):
            side = faces[index == group].reshape(-1, 3)
            keep &= (abs(crest[:, None, :] - side).max(axis=2) < 1e-6).any(axis=1)
        crest = crest[keep]
    if (
        len(crest) < 2
        or not (~near_top).any()
        or (vertices[near_top, 2].min() - vertices[~near_top, 2].max() < 0.5)
    ):
        raise ValueError("Check the two ends of the ridge")
    axis = np.ptp(crest[:, :2], axis=0).argmax()
    ends = crest[[crest[:, axis].argmin(), crest[:, axis].argmax()], :2]
    if tuple(ends[0]) > tuple(ends[1]):
        ends = ends[::-1]
    projection = kind in ("hood", "boxcap")
    if projection and (abs(length - width) > 0.01 or min(width, height) < 0.8):
        raise ValueError("Check the base and rise of the small ridge projection")
    middle = ends.mean(axis=0)
    direction = ends[1] - ends[0]
    sighted = (center + [x, y]) @ rotation(angle)
    run = np.linalg.norm(direction)
    along = (sighted - middle) @ direction / run if projection else 0
    middle += along * direction / run
    if np.linalg.norm(sighted - middle) > 0.15 or run < length + 0.1 + 2 * abs(along):
        raise ValueError("Recheck the ridge span against the observation")
    # Keep two extra decimals in tenths and milliradians. A cap aligned
    # to the footprint alone can leave a strip of bare roof at the fold.
    az = round(float(np.arctan2(direction[1], direction[0])) * 1000, 2)
    across = np.array([np.sin(az / 1000), -np.cos(az / 1000)])
    bands = []
    for side in (-1, 1):
        e, n = (middle + across * (side * width / 4)) * 10
        box = [
            round(float(e), 2),
            round(float(n), 2),
            az,
            round(length * 10),
            round(width * 5, 2),
        ]
        # The inner edges must actually meet. Check the full rectangles
        # including that edge without expanding them beyond the ridge.
        fit = plane(faces, box, base)
        if not fit or fit[1] * side >= 0:
            raise ValueError("Missing the two opposing roof planes")
        part = kind if projection else "band"
        bands.append([part, *box, *fit, 1, round(height * 100), rgb])
    return bands


def place(record, faces, base, center, angle):
    """Fit the full span of a reading in the rotated roof frame."""
    kind, x, y, count, depth, rise, *finish = record
    if kind == "band":
        band_color(finish)
    elif finish:
        raise ValueError("Only bands can override the roof color")
    if kind == "spot" and count != depth:
        raise ValueError("A round mark needs equal spans")
    # Fit all ribs together including the two outer half seams. Test the
    # same rounded centers, widths and directions that Walk will draw.
    if kind == "seams":
        # End seams occupy 0.166 ft together beyond their centerlines.
        # Test the rounded spacing and round the outer span outwards.
        length = math.ceil(((count - 1) * round(rise * 100) + 16.6) / 10) / 10
    elif kind == "ribs":
        length = (count - 1) * rise + 0.18
    else:
        length = count
        count = 1
    east, north = (center + [x, y]) @ rotation(angle)
    box = [
        round(east * 10),
        round(north * 10),
        round(angle / 10),
        round(length * 10),
        round(depth * 10),
    ]
    matched = plane(faces, box, base, margin=0.025)
    if not matched:
        raise ValueError(f"Reading crosses a roof boundary at {box}")
    if kind == "spot" and any(matched[:2]):
        raise ValueError("A round mark needs a level roof")
    return [kind, *box, *matched, count, round(rise * 100), *finish]


def reviewed(b, record, frames):
    _, (_, _, vertices, indices), base = frames
    v = np.array(vertices).reshape(-1, 3)
    q = v[np.array(indices).reshape(-1, 3)]
    vector = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])
    area = abs(vector[:, 2])
    slope = area / np.maximum(0.0001, np.linalg.norm(vector, axis=1))
    keep = (area > 0.0001) & (q[:, :, 2].max(axis=1) > base + 3) & (slope > 0.23)
    low = area[keep & (slope > 0.988)].sum() / area[keep].sum()
    material = record["cover"]
    flat = material in ("flat", "pyramid", "rim", "folded")
    mixed = material in ("rim", "pyramid")
    if material == "folded":
        # The barrel crown, raised shed and stepped addition each combine
        # shallow and steeper panels under the same finish.
        if not (record.get("mesh") or record.get("folds")) or not 0.08 < low < 0.92:
            raise ValueError("Check the observed folds against the displayed roof")
    elif mixed and not 0.8 < low < 0.98:
        raise ValueError("Missing the known change in roof pitch")
    elif not mixed and abs(low - int(flat)) > 0.08:
        raise ValueError("Cover disagrees with the rendered roof material")
    result = [record["color"], int(flat)]
    if mixed or material in ("sheet", "folded") or "readings" in record:
        result.append(material)
    if "readings" in record:
        g = ROOFS["footprint"](b)
        if material == "folded" or any(
            k in record for k in ("slopes", "folds", "ridgeline")
        ):
            # The measured panel direction can differ from the long
            # footprint axis, particularly over a recessed bay or a
            # skew outline like the one at 86 Wendell.
            angle = record["axis"]
            uv = geo.get_coordinates(g.exterior) @ rotation(angle).T
            center = (uv.min(axis=0) + uv.max(axis=0)) / 2
        else:
            angle, center, _ = rectangle(g)
            if angle != record["axis"]:
                raise ValueError("Footprint axis changed")
        details = []
        for reading in record["readings"]:
            args = (reading, q[keep], base, center, angle)
            if reading[0] in ("ridge", "hood", "boxcap"):
                details.extend(ridge_bands(*args))
            else:
                details.append(place(*args))
        result.append(details)
    if "tones" in record:
        # A weathered cover can have different colors on either side
        # of the ridge. Require one unambiguous tone per drawn triangle.
        normals = vector[keep]
        gradient = -normals[:, :2] / normals[:, 2, None]
        tones = record["tones"]
        masks = np.array(
            [np.linalg.norm(gradient - [e, n], axis=1) < 0.017 for e, n, _ in tones]
        )
        if (
            len(result) != 4
            or flat
            or not masks.any(axis=1).all()
            or not (masks.sum(axis=0) == 1).all()
        ):
            raise ValueError("Match each tone to a distinct roof slope")
        result.append([[*tone, 1] for tone in tones])
    return result


def sample(b, fit, model, images, bounds):
    core = ROOFS["footprint"](b).buffer(-2.35)
    pts = fit.samples
    pts = pts[geo.contains_xy(core, *pts.T)]
    _, cells = np.unique(np.floor(pts).astype(int), axis=0, return_index=True)
    if len(cells) < 84:
        return
    if model is not None:
        v, f, _ = model
        q = v[f]
        normal = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])
        area = abs(normal[:, 2])
        low = area / np.linalg.norm(normal, axis=1) > 0.988
        share = area[low].sum() / area.sum()
        if 0.08 < share < 0.92:
            return
        flat = share >= 0.92
    else:
        # Match wallPlanes' material split, including the small slopes
        # which take Walk's roll roofing rather than the shingle finish.
        c, s = np.cos(fit.angle / 10000), np.sin(fit.angle / 10000)
        run = np.ptp(geo.get_coordinates(ROOFS["footprint"](b)) @ [-s, c])
        if fit.form != "shed":
            run /= 2
        flat = bool(1 / np.hypot(1, fit.rise / 20 / run) > 0.988)
    stats = [measure(*patch(im, bounds, *pts[cells].T)) for im in images]
    value = match([len(cells), *stats], flat)
    return [value, int(flat)] if value else None


def colors(buildings, fits, meshes, flights):
    digest = sha256()
    result = {}
    groups = group_by_cell({n: buildings[n] for n in fits})
    for key in sorted(groups):
        images = []
        for year in (2026, 2021):
            bounds, _, name = address(key, year)
            data = (flights / name).read_bytes()
            digest.update(name.encode() + sha256(data).digest())
            image = cv2.imdecode(np.frombuffer(data, dtype="uint8"), cv2.IMREAD_COLOR)
            if image is None or image.shape != (WIDTH, WIDTH, 3):
                raise ValueError(name)
            images.append(image)
        for n in groups[key]:
            value = sample(buildings[n], fits[n], meshes.get(n), images, bounds)
            if value:
                result[n] = value
        del images
    print(
        len(groups) * 2,
        "aerial files",
        digest.hexdigest(),
        len(result),
        "paired colors",
    )
    return result


def walls(records, check=False):
    out = subprocess.check_output(
        ["node", "viewer/outbuildings/frames.mjs", *(["--check"] if check else [])],
        input=json.dumps(records).encode(),
    )
    return {int(key): value for key, value in json.loads(out).items()}


def check_height(peak, points, drawn):
    """Check the rendered triangles a second time, on Walk's terrain.

    The smoothed street grid may be lower than the local ground returns.
    Do not let a good relative fit move the roof away from the scan.
    """
    base, high, vertices, indices = drawn
    v = np.array(vertices).reshape(-1, 3)
    f = np.array(indices).reshape(-1, 3)
    roof = f[v[f, 2].min(axis=1) > 0]
    if not len(roof) or np.min(v[roof, 2]) + base - high < 4.75:
        return
    surface = top(v, roof, points[:, :2])
    if not np.all(np.isfinite(surface)):
        return
    z = points[:, 2] - base
    old = abs(z - peak)
    new = abs(z - surface)
    if np.median(new) + 0.06 <= np.median(old) and np.quantile(new, 0.9) <= np.quantile(
        old, 0.9
    ):
        return [np.median(old), np.median(new)]


def panel_span(ends, width):
    """Fit an estimated narrower panel inside the same paved approach."""
    if width is None:
        return ends
    points = np.array(ends).reshape(2, 2)
    center = points.mean(axis=0)
    length = np.linalg.norm(points[1] - points[0]) / 100
    if not 7.6 <= width < length:
        raise ValueError("Check the clear width of the approach")
    return (
        np.rint(center + (points - center) * width / length)
        .astype(int)
        .ravel()
        .tolist()
    )


def drawings(cache, flights):
    buildings, lots, selected = targets()
    review = readings(selected)
    meshes = {n: (v, f, base) for n, v, f, base in models(selected)}
    # First read the terrain, including the highest corner, on the
    # untouched envelope. Then render the proposed roof for an independent
    # comparison at the same seat. A new mesh must not replace a grade fit.
    graded = {
        n: [entry["surface"], 0, 0]
        for n, entry in review.items()
        if entry.get("surface") and not entry.get("omit")
    }
    original = walls(graded) if graded else {}
    fits, levels = {}, {}
    for n in selected:
        if review.get(n, {}).get("omit"):
            continue
        scan = np.load(cache / "outbuildings" / f"{n}.npy")
        if n in graded:
            if "ridgeline" in review[n]:
                fit = fit_ridgeline(
                    buildings[n],
                    scan,
                    original[n],
                    review[n]["mesh"],
                    review[n]["ridgeline"],
                )
            elif "folds" in review[n]:
                fit = fit_folds(
                    buildings[n],
                    scan,
                    original[n],
                    review[n]["form"],
                    review[n]["folds"],
                )
            elif "slopes" in review[n]:
                fit = fit_slopes(
                    buildings[n],
                    scan,
                    original[n],
                    review[n]["form"],
                    review[n]["slopes"],
                )
            elif "profile" in review[n]:
                fit = fit_facets(
                    buildings[n],
                    scan,
                    original[n],
                    review[n]["mesh"],
                    review[n]["profile"],
                )
            elif "mesh" in review[n]:
                fit = move_eaves(buildings[n], scan, original[n], review[n]["mesh"])
            else:
                fit = fit_at_grade(buildings[n], scan, original[n])
            if not fit or fit.form != review[n]["form"]:
                raise ValueError(f"Review the terrain fit for {n}")
            if fit.level:
                levels[n] = fit.level
        else:
            fit = read(buildings[n], scan, meshes.get(n))
        if fit:
            fits[n] = fit
    roof = {n: [f.form, f.angle, f.rise] for n, f in fits.items()}
    records = walls({n: [*params, None, levels.get(n)] for n, params in roof.items()})
    fits = {n: fits[n] for n in records}
    accuracy, checked, count = [], [], 0
    for n, (_, drawn, _) in records.items():
        if n in graded:
            old = original[n] if buildings[n][6] else buildings[n][1]
            pair = fits[n].check(old, records[n])
            if pair is not None:
                checked.append(pair)
                count += int(fits[n].test.sum())
        elif fits[n].rise:
            error = check_height(buildings[n][1], fits[n].returns, drawn)
            if not error:
                del fits[n]
            else:
                accuracy.append(error)
    if graded.keys() - fits.keys():
        raise ValueError(f"Missing checked roofs: {graded.keys() - fits.keys()}")
    if checked:
        print(
            len(checked),
            "changed roofs,",
            count,
            "held-out returns, median error in feet",
            np.median(checked, axis=0),
        )
    if accuracy:
        print(
            len(accuracy),
            "pitched roofs, median error in feet",
            np.median(accuracy, axis=0),
        )
    print(
        len(selected),
        "candidates",
        len(fits),
        "readings",
        Counter(f.form for f in fits.values()),
    )
    print(sum(len(f.samples) for f in fits.values()), "returns within tolerance")
    drive = Drives()
    approaches = {}
    for n in fits:
        # A narrow passage can meet the apron dimensions even when
        # the only approach runs parallel to this wall (6 Verdun St).
        if review.get(n, {}).get("panel") is False:
            continue
        frames = records[n][0]
        opening = drive.opening(
            buildings[n],
            lots[selected[n][2]],
            frames,
            review.get(n, {}).get("approach"),
        )
        if opening:
            width = review.get(n, {}).get("width")
            approaches[n] = [*roof[n], panel_span(opening, width), levels.get(n)]
    doors = walls(approaches, check=True)
    for n, record in review.items():
        if ("width" in record or "approach" in record) and n not in doors:
            raise ValueError(f"Recheck the driveway panel for {n}")
    print(len(approaches), "drive approaches", len(doors), "clear panels")
    paint = colors(buildings, fits, meshes, flights)
    for n, record in review.items():
        if not record.get("omit") and record.get("cover"):
            try:
                paint[n] = reviewed(buildings[n], record, records[n])
            except (ValueError, KeyError) as error:
                raise ValueError(f"Review row {n}: {error}") from error
    print(len(paint), "roof colors after individual review")
    rows = {}
    for n in sorted(fits):
        _, city, i, _, _, _, parent, _ = selected[n]
        rows[n] = [city, i, parent, *roof[n], paint.get(n)]
        if n in doors or n in levels:
            rows[n].append(doors.get(n))
        if n in levels:
            rows[n].append(levels[n])
        if apron := review.get(n, {}).get("apron"):
            if n not in levels or n in doors:
                raise ValueError(f"Check the surveyed apron and access for {n}")
            rows[n].append(drive.apron(buildings[n], lots[i], apron))
    return rows


def serialize(rows):
    return (
        "{\n"
        + ",\n".join(
            f'  "{n}": ' + json.dumps(v, separators=(",", ":")) for n, v in rows.items()
        )
        + "\n}\n"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    parser.add_argument("flights", type=Path)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    cv2.setNumThreads(1)
    result = serialize(drawings(args.cache, args.flights))
    if args.write:
        TARGET.write_text(result)
    elif TARGET.read_text() != result:
        raise SystemExit(
            "Review the changed survey inputs before replacing drawings.json"
        )
    print("Drawings", sha256(result.encode()).hexdigest())
