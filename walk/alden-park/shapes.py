"""Mesh helpers for the park: tubes, bars, plates, ground pieces and fences.

Lengths are feet. The frame is described in ground.py.
"""

import numpy as np, trimesh, shapely, shapely.geometry as sg
from shapely.ops import unary_union

PARTS = []  # name, material, source, vertices, faces
MESH = []  # chain link and lattice, drawn in Walk as see-through sheets
WORDS = []  # lettering, painted in Walk


def V(*a):
    return np.array(a, float)


def put(name, mat, src, meshes):
    ms = [m for m in (meshes if isinstance(meshes, (list, tuple)) else [meshes]) if m is not None and len(m.faces)]
    if ms:
        m = trimesh.util.concatenate(ms) if len(ms) > 1 else ms[0]
        PARTS.append((name, mat, src, np.asarray(m.vertices, float), np.asarray(m.faces)))


def frame(p, q):
    d = V(*q) - V(*p)
    L = np.linalg.norm(d)
    z = d / L
    x = np.cross(z, [0, 0, 1.0])
    x = x / np.linalg.norm(x) if np.linalg.norm(x) > 1e-6 else V(1, 0, 0)
    return x, np.cross(z, x), z, L


def tube(p, q, r, n=10, r2=None):
    n = min(n, 4 if r < 0.09 else 6 if r < 0.16 else 8 if r < 0.3 else 14)
    x, y, z, L = frame(p, q)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    c = np.cos(a)[:, None] * x + np.sin(a)[:, None] * y
    return loft([V(*p) + c * r, V(*q) + c * (r2 or r)], cap=r > 0.09)


def loft(rings, close=True, cap=True):
    n = len(rings[0])
    P = np.vstack(rings)
    F = []
    for k in range(len(rings) - 1):
        for i in range(n if close else n - 1):
            a, b = k * n + i, k * n + (i + 1) % n
            F += [[a, b, b + n], [a, b + n, a + n]]
    if cap and close:
        for i in range(1, n - 1):
            F += [[0, i + 1, i], [(len(rings) - 1) * n, (len(rings) - 1) * n + i, (len(rings) - 1) * n + i + 1]]
    return trimesh.Trimesh(P, F, process=False)


def pipe(P, r, n=10):
    return [tube(a, b, r, n) for a, b in zip(P, P[1:])]


def ball(c, r, s=2):
    s = min(s, 2 if r > 0.5 else 1 if r > 0.15 else 0)
    m = trimesh.creation.icosphere(subdivisions=s, radius=r)
    m.apply_translation(c)
    return m


def bar(p, q, w, h=None, up=None):
    """Rectangular bar from p to q: w across, h along the third way."""
    h = h or w
    p, q = V(*p), V(*q)
    z = q - p
    L = np.linalg.norm(z)
    z = z / L
    u = V(*(up or (0, 0, 1)))
    if abs(z @ u) > 0.99:
        u = V(1, 0, 0)
    x = np.cross(z, u)
    x /= np.linalg.norm(x)
    y = np.cross(x, z)
    return loft(
        [
            np.array([o + s * x * w / 2 + t * y * h / 2 for s, t in ((-1, -1), (-1, 1), (1, 1), (1, -1))])
            for o in (p, q)
        ],
        cap=w > 0.09,
    )


def fix(m):
    m.fix_normals(multibody=True)
    return m


def boxz(x0, x1, y0, y1, z0, z1):
    return prism(sg.box(x0, y0, x1, y1), z0, z1)


def post(x, y, z0, z1, w=0.45, turn=0, cap=0):
    c, s = np.cos(turn), np.sin(turn)
    P = [
        (x + c * a * w / 2 - s * b * w / 2, y + s * a * w / 2 + c * b * w / 2)
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))
    ]
    return prism(sg.Polygon(P), z0, z1)


def cyl(x, y, z0, z1, r, n=20, r2=None):
    return tube((x, y, z0), (x, y, z1), r, n, r2)


def tri2(poly):
    v, f = trimesh.creation.triangulate_polygon(poly, engine="earcut")
    return v, f


def polys(g):
    return [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if p.geom_type == "Polygon" and p.area > 1e-4]


def prism(g, z0, z1, fine=0.02):
    """Upright solid; z1 may be a function of x,y."""
    out = []
    for p in polys(g):
        p = p.simplify(fine)
        p = max(polys(p), key=lambda q: q.area) if polys(p) else None
        if p is None:
            continue
        p = sg.polygon.orient(p)
        v, f = tri2(p)
        top = z1(v[:, 0], v[:, 1]) if callable(z1) else np.full(len(v), z1)
        n = len(v)
        a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
        ccw = ((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) > 0
        f = np.where(ccw[:, None], f, f[:, ::-1])
        P = [np.c_[v, top], np.c_[v, np.full(n, z0)]]
        F = [f, f[:, ::-1] + n]
        k = 2 * n
        for r in [p.exterior, *p.interiors]:
            q = np.array(r.coords)[:-1]
            m = len(q)
            t = z1(q[:, 0], q[:, 1]) if callable(z1) else np.full(m, z1)
            P += [np.c_[q, np.full(m, z0)], np.c_[q, t]]
            i = np.arange(m)
            j = (i + 1) % m
            F += [np.c_[k + i, k + j, k + m + j], np.c_[k + i, k + m + j, k + m + i]]
            k += 2 * m
        out.append(trimesh.Trimesh(np.vstack(P), np.vstack(F), process=False))
    return trimesh.util.concatenate(out) if len(out) > 1 else out[0] if out else None


def plate(poly, o, u, v, t):
    """Flat sheet: a polygon in the plane through o with axes u,v, t thick (centered)."""
    m = prism(poly, -t / 2, t / 2)
    if m is None:
        return None
    u, v = V(*u) / np.linalg.norm(u), V(*v) / np.linalg.norm(v)
    w = np.cross(u, v)
    m.vertices = V(*o) + m.vertices @ np.array([u, v, w])
    return m


def ground(g, zf, z0=-0.6, cell=6.0):
    """Ground piece following a sloping surface; the walls between neighbouring tiles are left out."""
    g = g.simplify(0.005)
    inside = g.buffer(-1e-4)
    x0, y0, x1, y1 = g.bounds
    out = []
    for a in np.arange(np.floor(x0 / cell) * cell, x1, cell):
        for b in np.arange(np.floor(y0 / cell) * cell, y1, cell):
            for p in polys(g.intersection(sg.box(a, b, a + cell, b + cell))):
                m = prism(p, z0, zf)
                if m is None:
                    continue
                T = m.triangles[:, :, :2]
                w = np.zeros(len(T), bool)
                for ax, v in ((0, a), (0, a + cell), (1, b), (1, b + cell)):
                    w |= (np.abs(T[:, :, ax] - v) < 1e-6).all(1)
                mid = (T.min(1) + T.max(1)) / 2
                keep = ~(w & shapely.contains_xy(inside, mid[:, 0], mid[:, 1]))
                out.append(trimesh.Trimesh(m.vertices, m.faces[keep], process=False))
    return out


def curve(P, step=0.6, closed=False):
    """Smooth line through the points (Catmull-Rom)."""
    P = np.array(P, float)
    n = len(P)
    out = []
    for i in range(n if closed else n - 1):
        p = [P[(i + k) % n] if closed else P[min(max(i + k, 0), n - 1)] for k in (-1, 0, 1, 2)]
        m = max(2, int(np.linalg.norm(p[2] - p[1]) / step))
        t = np.linspace(0, 1, m, endpoint=False)[:, None]
        out.append(
            0.5
            * (
                2 * p[1]
                + (p[2] - p[0]) * t
                + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * t**2
                + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * t**3
            )
        )
    return np.vstack(out + ([] if closed else [P[-1:]]))


def along(P, step):
    """Points every step feet along a line, ends included, evenly spread."""
    L = sg.LineString(P)
    n = max(1, round(L.length / step))
    return [np.array(L.interpolate(i / n, normalized=True).coords[0]) for i in range(n + 1)]


def pickets(name, P, zf, h=4.6, mat="fence", base=0.35, src="photo", posts=7.4, gap=0.38):
    """Black steel picket fence with square posts and two rails."""
    a, b = [], []
    for p, q in zip(P, P[1:]):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        n = max(1, round(L / posts))
        for i in range(n + 1):
            x, y = p + (q - p) * i / n
            a.append(post(x, y, zf(x, y) - 0.1, zf(x, y) + h + 0.12, 0.18, np.arctan2(*(q - p)[::-1])))
        z = lambda s: zf(*(p + (q - p) * s))
        for e in (base, h - 0.42):
            b.append(bar((*p, z(0) + e), (*q, z(1) + e), 0.09, 0.13))
        m = max(1, round(L / gap))
        for i in range(1, m):
            x, y = p + (q - p) * i / m
            b.append(bar((x, y, zf(x, y) + base), (x, y, zf(x, y) + h), 0.06))
    put(name + " posts", mat, src, a)
    put(name + " pickets", mat, src, b)


def mesh_fence(name, P, zf, h, post_mat, src="photo", posts=8.0, rails=(1,), pr=0.1):
    """Chain link: round posts and rails. The wire is a sheet in MESH."""
    a = []
    for p, q in zip(P, P[1:]):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        n = max(1, round(L / posts))
        for i in range(n + 1):
            x, y = p + (q - p) * i / n
            a.append(cyl(x, y, zf(x, y) - 0.1, zf(x, y) + h + 0.05, pr, 10))
        for e in rails:
            a.append(tube((*p, zf(*p) + h * e), (*q, zf(*q) + h * e), pr * 0.75, 8))
        MESH.append((name, "chain", (*p, zf(*p) + 0.08), (*q, zf(*q) + 0.08), h - 0.12))
    put(name + " posts", post_mat, src, a)


def words(name, lines, o, u, color="#dfe4e4"):
    """Lettering on an upright face. lines holds (text, letter height, drop of the baseline below o). u runs with the reading direction."""
    WORDS.append((name, [(t, h, d) for t, h, d in lines], V(*o), V(*u) / np.linalg.norm(u), color))
