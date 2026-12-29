"""Compare matched City mesh triangles with 2021 roof samples, in local feet."""
import json
from pathlib import Path
import struct
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[2]


def city_mesh(row, wall):
    """Read the exact tile and turn to face the indicated street wall."""
    folder = ROOT / "walk/tiles"
    for tile in json.loads((folder / "index.json").read_text())["tiles"]:
        data = (folder / tile["file"]).read_bytes()
        pos = 4
        for _ in range(struct.unpack_from("<I", data)[0]):
            key, floor, nv, nt = struct.unpack_from("<IfII", data, pos)
            pos += 16
            if key == row:
                x0, y0, u, v = wall
                x, y, h = np.frombuffer(data, "<f4", 3 * nv, pos).reshape(-1, 3).astype(float).T
                triangles = np.frombuffer(data, "<u4", 3 * nt, pos + 12 * nv).reshape(-1, 3)
                xx, yy = x - x0, y - y0
                base = h.min() if h.min() > floor + .5 else floor
                return np.c_[u * xx + v * yy, v * xx - u * yy, h - base], triangles
            pos += 12 * (nv + nt)
    raise ValueError(f"No City mesh for building {row}")


def plane(x, z, h, mask):
    """Robust fit to a roof panel. Refit the inliers by ordinary least squares."""
    design = np.c_[x[mask], z[mask], np.ones(mask.sum())]
    y = h[mask]
    w = np.ones_like(y)
    for _ in range(12):
        p = np.linalg.lstsq(design * w[:, None], y * w, rcond=None)[0]
        residual = abs(design @ p - y)
        w = 1 / np.sqrt(np.maximum(residual, .06))
    keep = residual <= .32
    if keep.sum() < 12 or keep.sum() < mask.sum() / 2:
        raise ValueError("Too few supporting laser returns for this plane")
    return np.linalg.lstsq(design[keep], y[keep], rcond=None)[0]


def panels(vertices, triangles, x, z):
    """Yield the height and two barycentric coordinates on each roof face."""
    for indices in triangles:
        a, b, c = vertices[indices]
        normal = np.cross(b - a, c - a)
        if abs(normal[2]) <= .23 * np.linalg.norm(normal) or max(a[2], b[2], c[2]) < .5:
            continue
        uv = np.array([b[:2] - a[:2], c[:2] - a[:2]])
        s, t = (np.c_[x - a[0], z - a[1]] @ np.linalg.inv(uv)).T
        mask = (s >= 0) & (t >= 0) & (s + t <= 1)
        level = a[2] + s * (b[2] - a[2]) + t * (c[2] - a[2])
        yield indices, mask, level, s, t


def surface(vertices, triangles, x, z):
    """Highest roof at each sample. Never extrapolate beyond a face."""
    high = np.full_like(x, np.nan)
    for _, mask, level, _, _ in panels(vertices, triangles, x, z):
        high[mask] = np.fmax(high[mask], level[mask])
    return high


def tied_levels(old, faces, x, z, h, held, groups, limit=1.25):
    """Fit one change of elevation per group of linked roof vertices.

    Only training strips contribute. Interpolate the same three vertex
    weights as the City surface. Downweight large residuals from foliage,
    vents and seams. A unit penalty per offset favors the original level.
    """
    basis = np.zeros((len(old), len(groups)))
    for j, group in enumerate(groups):
        basis[group, j] = 1
    assert np.all(basis.sum(axis=1) <= 1)
    x, z, h = x[~held], z[~held], h[~held]
    top = np.full_like(h, -np.inf)
    design = np.zeros((len(h), len(groups)))
    for corners, on_face, level, s, t in panels(old, faces, x, z):
        use = on_face & (level > top)
        top[use] = level[use]
        a, b = s[use], t[use]
        design[use] = np.c_[1 - a - b, a, b] @ basis[corners]
    good = np.isfinite(top)
    design, difference = design[good], (h - top)[good]
    w = np.ones_like(difference)
    prior = np.eye(len(groups))
    for _ in range(10):
        matrix = np.vstack([design * w[:, None], prior])
        target = np.r_[difference * w, np.zeros(len(groups))]
        offsets = np.linalg.lstsq(matrix, target, rcond=None)[0]
        residual = abs(design @ offsets - difference)
        w = np.sqrt(.16 / np.maximum(residual, .16))
    if (w @ design).min() < 12 or max(abs(offsets)) > limit:
        raise ValueError("Review the heights and support for each roof level")
    new = old.copy()
    new[:, 2] += basis @ offsets
    return new


def compare(row, x, z, h, held, source, display):
    a, b = (surface(*mesh, x, z) for mesh in (source, display))
    if not np.array_equal(np.isfinite(a), np.isfinite(b)):
        raise ValueError(f"Roof coverage changed for building {row}")
    for label, take in (("all", np.ones(len(h), bool)), ("held out", held)):
        m = take & np.isfinite(a)
        before, after = abs(a[m] - h[m]), abs(b[m] - h[m])
        print(f"{row} {label}, {m.sum()}/{take.sum()} returns within both roofs, "
              f"mean absolute vertical difference {before.mean():.3f} → {after.mean():.3f} ft, "
              f"90th percentile {np.percentile(before, 90):.3f} → {np.percentile(after, 90):.3f} ft",
              file=sys.stderr)
        if after.mean() >= before.mean():
            raise ValueError(f"Check the roof correction for building {row}")


def section(row, path, wall, old, faces, new, x, z, h, held, write, remove=(), add=()):
    """Check only the coordinates used by the viewer. Omit unchanged vertices."""
    changed = []
    for i, (u, v, level) in enumerate(new):
        if i < len(old) and np.array_equal(new[i], old[i]):
            continue
        # A null plan coordinate keeps the original double exactly.
        # The viewer always adds the stored height to the building
        # base, even for a purely horizontal adjustment.
        changed.append([i, *(None if j < 2 and i < len(old) and t == old[i, j] else round(float(t), 3)
                             for j, t in enumerate((u, v, level)))])
    record = dict(wall=wall, vertices=changed, remove=list(remove), add=list(add))
    # Score the rounded coordinates actually used by Walk.
    for i, u, v, level in changed:
        new[i] = [u if u is not None else old[i, 0], v if v is not None else old[i, 1], level]
    revised = np.delete(faces, remove, axis=0) if len(remove) else faces
    if len(add):
        revised = np.vstack([revised, add])
    compare(row, x, z, h, held, (old, faces), (new, revised))
    if write:
        path.write_text(json.dumps(record) + "\n")
    if json.loads(path.read_text()) != record:
        raise ValueError(f"Check the illustrated roof of building {row}")
