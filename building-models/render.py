"""Vectorized drop-ins for the kit's slowest rendering, height and projection calls.

`model.py` installs these in-process so repeated steps share one Python interpreter
and render each photo view once:

    look.raster      vectorized scanline rasterizer with a small LRU view cache
    check.top        vectorized triangle height queries
    solve.project    same arithmetic with less array wrapping
    solve.camera     cached in d/cameras.json keyed by marks, edges, code and libraries

Every calculation keeps the same operations and tie-breaking order as the original
functions, so rendered images and scores match bit for bit. Run
`python building-models/test_render.py` to verify parity.
"""

from collections import OrderedDict
from concurrent.futures import Future
import hashlib
from importlib.metadata import version
import json
from pathlib import Path
import sys

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent
PAPER = (244, 240, 236)
BATCH = 200_000  # pixels processed per batch to bound peak memory
KEEP = 4  # cached views; the photo's own view is reused across steps
_views = OrderedDict()
_ORIG = {}


def _frame(cam, view):
    if cam:
        c = np.array(cam["cam"])
        return cv2.Rodrigues(c[:3])[0], c[3:6], c[6]
    o = np.array(view[0], float)
    z = np.array(view[1], float) - o
    z /= np.linalg.norm(z)
    x = np.cross(z, [0, 0, 1])
    x /= np.linalg.norm(x)
    return np.array([x, np.cross(z, x), z]), o, view[2]


def _triangles(P, cam, view, size):
    """Every camera-facing triangle touching the image, in the original part/face order."""
    W, H = size
    R, o, f = _frame(cam, view)
    out = []
    for k, (_, _, _, V, F) in enumerate(P):
        if not len(F):
            continue
        q = (V - o) @ R.T
        d = q[:, 2]
        safe = np.where(d > 0.5, d, 1e9)
        uv = np.c_[W / 2 + f * q[:, 0] / safe, H / 2 + f * q[:, 1] / safe]
        N = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        N = N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)
        keep = (np.einsum("ij,ij->i", N, V[F[:, 0]] - o) < 0) & (d[F].min(1) > 0.5)
        t = F[keep]
        if len(t):
            out.append((np.full(len(t), k), N[keep], uv[t], d[t]))
    if not out:
        empty = np.empty
        return empty(0, int), empty((0, 3)), empty((0, 3, 2)), empty((0, 3)), empty((0, 2), int), empty((0, 2), int), empty(0)
    part, N, uv, d = (np.concatenate(v) for v in zip(*out))
    lo = np.maximum(np.floor(uv.min(1)), 0).astype(int)
    hi = np.minimum(np.ceil(uv.max(1)), [W - 1, H - 1]).astype(int)
    a, b, c = uv[:, 0], uv[:, 1], uv[:, 2]
    D = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    ok = (lo <= hi).all(1) & ~(abs(D) < 1e-9)
    return part[ok], N[ok], uv[ok], d[ok], lo[ok], hi[ok], D[ok]


def _spans(uv, D, lo, hi):
    """Conservative row spans (triangle, y, first_x, last_x) widened by 1 px per side."""
    tall = hi[:, 1] - lo[:, 1] + 1
    i = np.repeat(np.arange(len(D)), tall)
    y = lo[i, 1] + np.arange(len(i)) - np.repeat(np.cumsum(tall) - tall, tall)
    (ax, ay), (bx, by), (cx, cy) = (uv[:, k].T for k in range(3))
    Y, first, last = y + 0.5 - ay[i], lo[i, 0].astype(float), hi[i, 0].astype(float)
    # s, u and w are each (X * slope + rise * Y) / D + level, and each must be >= -1e-6
    for slope, rise, level in ((cy - ay, ax - cx, 0), (ay - by, bx - ax, 0), (by - cy, cx - bx, 1)):
        tilt = slope / D
        flat = abs(tilt) < 1e-12
        tilt = np.where(flat, 1, tilt)[i]
        edge = (-1e-6 - level - (rise / D)[i] * Y) / tilt + ax[i] - 0.5
        first = np.where(~flat[i] & (tilt > 0), np.maximum(first, np.floor(edge) - 1), first)
        last = np.where(~flat[i] & (tilt < 0), np.minimum(last, np.ceil(edge) + 1), last)
    some = first <= last
    return i[some], y[some], first[some].astype(int), last[some].astype(int)


def _draw(P, cam, view, size):
    """Return (depth, owner_tri, tri_part, tri_normal). Ties go to the lower triangle index."""
    W, H = size
    part, N, uv, d, lo, hi, D = _triangles(P, cam, view, size)
    Z = np.full(H * W, np.inf)
    owner = np.full(H * W, len(D))
    ax, ay, bx, by, cx, cy = uv.reshape(-1, 6).T
    e1, e2, e3, e4 = cy - ay, cx - ax, bx - ax, by - ay
    tri, row, first, last = _spans(uv, D, lo, hi)
    ends = np.cumsum(last - first + 1)
    start = 0
    while start < len(tri):
        stop = max(start + 1, np.searchsorted(ends, (ends[start - 1] if start else 0) + BATCH, side="right"))
        g, n = slice(start, stop), (last - first + 1)[start:stop]
        start = stop
        wide = lambda v, n=n: np.repeat(v, n)  # noqa: E731
        i = tri[g]
        x = np.arange(n.sum()) + wide(first[g] - (np.cumsum(n) - n))
        X, Y, Di = x + 0.5 - wide(ax[i]), row[g] + 0.5 - ay[i], wide(D[i])
        s = (X * wide(e1[i]) - wide(e2[i] * Y)) / Di
        u = (wide(e3[i] * Y) - X * wide(e4[i])) / Di
        w = 1 - s - u
        iz = w / wide(d[i, 0]) + s / wide(d[i, 1]) + u / wide(d[i, 2])
        m = np.flatnonzero((s >= -1e-6) & (u >= -1e-6) & (w >= -1e-6) & (iz > 0))
        z, p, i = 1 / iz[m], (wide(row[g] * W) + x)[m], wide(i)[m]
        old = Z[p]
        m = z <= old
        z, p, i, old = z[m], p[m], i[m], old[m]
        np.minimum.at(Z, p, z)
        # Write backward so the lowest index wins on exact depth ties.
        win = np.flatnonzero((z == Z[p]) & ((z < old) | (i < owner[p])))[::-1]
        owner[p[win]] = i[win]
    owner[owner == len(D)] = -1
    return Z.reshape(H, W), owner.reshape(H, W), part, N


def _key(P, colors, cam, view, size, light):
    h = hashlib.blake2b(repr((colors, cam and [float(v) for v in cam["cam"]], view, tuple(size), tuple(light))).encode())
    for name, material, _, V, F in P:
        h.update(repr((name, material, V.shape, F.shape, V.dtype, F.dtype)).encode())
        h.update(np.ascontiguousarray(V))
        h.update(np.ascontiguousarray(F))
    return h.digest()


def _distorted_draw(P, cam, size):
    """Rasterize under an optional radial-distortion camera via wide-FoV pinhole draw + remap."""
    c = np.asarray(cam["cam"], float)
    k1 = float(c[7]) if len(c) > 7 else 0.0
    if k1 == 0.0:
        return _draw(P, cam, None, size)
    from solve import undistort_xy

    W, H = size
    U, V = np.meshgrid(np.arange(W, dtype=np.float64) + 0.5, np.arange(H, dtype=np.float64) + 0.5)
    xn, yn = undistort_xy(c, U, V, size)
    f_pin = max(0.45 * c[6], min(c[6], (W * 0.49) / max(float(np.max(np.abs(xn))), 1e-6), (H * 0.49) / max(float(np.max(np.abs(yn))), 1e-6)))
    pin_cam = dict(cam, cam=[*c[:6].tolist(), float(f_pin)])
    Z_p, owner_p, part, N = _draw(P, pin_cam, None, size)
    map_x = (W / 2 + f_pin * xn - 0.5).astype(np.float32)
    map_y = (H / 2 + f_pin * yn - 0.5).astype(np.float32)
    Z = cv2.remap(Z_p.astype(np.float64), map_x, map_y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=float("inf"))
    owner = cv2.remap(owner_p.astype(np.int32), map_x, map_y, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=-1)
    return Z, owner.astype(owner_p.dtype), part, N


def raster(P, colors, cam=None, view=None, size=(1600, 1200), light=(-0.5, 0.45, 0.8), depth=False):
    """Drop-in replacement for look.raster with bit-identical pinhole output and optional k1 support."""
    key = _key(P, colors, cam, view, size, light)
    if key in _views:
        _views.move_to_end(key)
    else:
        has_k1 = bool(cam and len(cam["cam"]) > 7 and float(cam["cam"][7]) != 0.0)
        Z, owner, part, N = _distorted_draw(P, cam, size) if has_k1 else _draw(P, cam, view, size)
        l = np.array(light)
        l = l / np.linalg.norm(l)
        paint = np.empty((len(part) + 1, 3), np.uint8)
        paint[-1] = PAPER  # where owner is -1
        base = [np.array([int(colors[m][j : j + 2], 16) for j in (5, 3, 1)], float) for _, m, *_ in P]
        for i in np.flatnonzero(np.bincount(owner.ravel() + 1, minlength=len(part) + 1)[1:]):
            paint[i] = np.clip(base[part[i]] * (0.55 + 0.55 * max(0, N[i] @ l)), 0, 255).astype(np.uint8)
        im = paint[owner]
        dz = np.where(np.isfinite(Z), Z, 400)
        e = abs(cv2.Laplacian(1 / dz, cv2.CV_64F, ksize=1)) * dz > 0.015
        im[e] = (im[e] * 0.55).astype(np.uint8)
        _views[key] = im, Z, owner, part, N
        while len(_views) > KEEP:
            _views.popitem(last=False)
    im, Z, owner, part, N = _views[key]
    if not depth:
        return im.copy()
    return im.copy(), Z.copy(), np.r_[part, -1][owner], np.vstack([N, np.zeros((1, 3))])[owner]


def top(V, F, xy):
    """Drop-in replacement for check.top: highest triangle over each (x, y) point, or -inf."""
    z = np.full(len(xy), -np.inf)
    T = np.asarray(V)[F]
    if not len(T) or not len(xy):
        return z
    lo, hi = T[:, :, :2].min(1), T[:, :, :2].max(1)
    a, b, c = T[:, 0], T[:, 1], T[:, 2]
    D = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    use = np.flatnonzero(~(abs(D) < 1e-6) & (hi >= xy.min(0)).all(1) & (lo <= xy.max(0)).all(1))
    each = max(1, 2_000_000 // len(xy))
    for k in range(0, len(use), each):
        g = use[k : k + each]
        i, j = np.nonzero(
            (xy[:, 0] >= lo[g, 0, None])
            & (xy[:, 0] <= hi[g, 0, None])
            & (xy[:, 1] >= lo[g, 1, None])
            & (xy[:, 1] <= hi[g, 1, None])
        )
        i = g[i]
        x, y = xy[j, 0], xy[j, 1]
        A, B, C, Di = a[i], b[i], c[i], D[i]
        s = ((x - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (y - A[:, 1])) / Di
        u = ((B[:, 0] - A[:, 0]) * (y - A[:, 1]) - (x - A[:, 0]) * (B[:, 1] - A[:, 1])) / Di
        m = (s >= 0) & (u >= 0) & (s + u <= 1)
        A, B, C, s, u = A[m], B[m], C[m], s[m], u[m]
        np.maximum.at(z, j[m], A[:, 2] + s * (B[:, 2] - A[:, 2]) + u * (C[:, 2] - A[:, 2]))
    return z


def project(cam, X, size):
    """Project 3D points X into photo pixels (u, v) with optional radial distortion cam[7] = k1."""
    p, f = np.asarray(cam[:6], float), float(cam[6])
    k1 = float(cam[7]) if len(cam) > 7 else 0.0
    X = np.asarray(X, float)
    q = ((X if X.ndim > 1 else X[None]) - p[3:]) @ cv2.Rodrigues(p[:3])[0].T
    z = q[:, 2]
    xn = q[:, 0] / z
    yn = q[:, 1] / z
    if k1 != 0.0:
        s = 1.0 + k1 * np.minimum(xn * xn + yn * yn, 2.2)
        xn = xn * s
        yn = yn * s
    out = np.empty((len(q), 2))
    out[:, 0] = size[0] / 2 + f * xn
    out[:, 1] = size[1] / 2 + f * yn
    return out, z


class Here:
    """In-process stand-in for ProcessPoolExecutor when drawing is faster than spawning."""

    def __init__(self, *_):
        pass

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def submit(self, f, *a, **k):
        out = Future()
        out.set_result(f(*a, **k))
        return out


def install():
    """Install fast replacements into loaded kit modules. Safe to call repeatedly."""
    import look

    if look.raster is raster:
        return
    import check
    import drape
    import gate
    import paint
    import panes
    import solve

    if not _ORIG:
        _ORIG.update(raster=look.raster, top=check.top, project=solve.project, camera=solve.camera)
    for m in (look, drape, gate, paint, panes):
        m.raster = raster
    look.ProcessPoolExecutor = Here
    check.top = top
    solve.project = panes.project = project


def _solve_digest():
    h = hashlib.sha256((HERE / "solve.py").read_bytes())
    h.update(Path(__file__).read_bytes())
    return h.hexdigest()[:16]


def remember_camera(d):
    """Cache solve.camera results in d/cameras.json keyed by inputs, code and library versions."""
    import solve

    plain = getattr(solve.camera, "plain", solve.camera)
    f = Path(d) / "cameras.json"
    code = [_solve_digest(), sys.version, *(version(n) for n in ("numpy", "scipy", "opencv-python-headless"))]
    try:
        have = json.loads(f.read_text())
    except (OSError, ValueError):
        have = {}

    def camera(marks, edges, focal, size, ground, turns=range(0, 360, 30), far=(50, 110), effort=200, use_k1=None, eye=None):
        radial = solve.get_config().radial_k1 if use_k1 is None else use_k1
        ask = [
            radial,
            code,
            np.array(marks, float).tolist(),
            np.array(edges, float).tolist(),
            focal and float(focal),
            [float(v) for v in size],
            float(ground),
            list(map(float, turns)),
            list(map(float, far)),
            effort,
            eye,
        ]
        key = hashlib.sha256(json.dumps(ask).encode()).hexdigest()
        if key not in have:
            cam, err, cost = plain(marks, edges, focal, size, ground, turns, far, effort, use_k1=radial, eye=eye)
            have[key] = [cam.tolist(), err.tolist(), cost]
            for old in list(have)[:-300]:  # corner renaming can query ~130 combinations
                del have[old]
            part = f.with_suffix(".part")
            part.write_text(json.dumps(have))
            part.replace(f)
        cam, err, cost = have[key]
        return np.array(cam), np.array(err), cost

    camera.plain = plain
    solve.camera = camera
