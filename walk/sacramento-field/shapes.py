"""Mesh helpers for the field: tubes, bars, plates, logs, stones and fences.

Lengths are feet. The frame is described in ground.py.
"""

import numpy as np, trimesh, shapely.geometry as sg

PARTS = []  # name, material, source, vertices, faces
MESH = []  # chain link, drawn in Walk as see-through sheets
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
    u = V(*((0, 0, 1) if up is None else up))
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


def log(P, r, step=0.7, n=7, wobble=0.0, seed=0):
    """Round log along a smooth line. r may change along it."""
    P = curve(P, step) if len(P) > 2 else np.array(P, float)
    R = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(np.atleast_1d(r))), np.atleast_1d(r))
    rnd = np.random.default_rng(seed)
    d = np.gradient(P, axis=0)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    rings, x = [], None
    for p, t, k in zip(P, d / np.linalg.norm(d, axis=1)[:, None], R):
        x = np.cross(t, [0, 0, 1.0] if abs(t[2]) < 0.9 else [1.0, 0, 0]) if x is None else x - t * (x @ t)
        x = x / np.linalg.norm(x)
        y = np.cross(t, x)
        k = k * (1 + wobble * rnd.uniform(-1, 1, n))
        rings.append(p + (np.cos(a) * k)[:, None] * x + (np.sin(a) * k)[:, None] * y)
    return loft(rings)


def stone(x, y, z, size, turn=0.0, seed=0, sink=0.25):
    """Rounded boulder: size is length, width and height above the ground."""
    m = trimesh.creation.icosphere(subdivisions=2)
    rnd = np.random.default_rng(seed)
    v = m.vertices.copy()
    for _ in range(9):  # flat faces, as split rock has
        u = rnd.normal(size=3)
        u[2] = abs(u[2]) * 0.8
        u /= np.linalg.norm(u)
        over = np.maximum(v @ u - rnd.uniform(0.66, 0.9), 0)
        v -= over[:, None] * u
    v /= np.abs(v).max(0)
    L, w, h = size
    v = v * [L / 2, w / 2, h / (2 - 2 * sink)] + [0, 0, h - h / (2 - 2 * sink)]
    c, s = np.cos(turn), np.sin(turn)
    v = np.c_[c * v[:, 0] - s * v[:, 1] + x, s * v[:, 0] + c * v[:, 1] + y, v[:, 2] + z]
    return trimesh.Trimesh(v, m.faces, process=False)


def wavy(name, P, zf, h=3.7, mat="sage", gap=0.42, posts=8.0, ball_tops=True):
    """Steel fence of straight bars and wavy bars in turn, with square posts and ball tops."""
    a, b = [], []
    for p, q in zip(P, P[1:]):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        t = (q - p) / L
        n = max(1, round(L / posts))
        for i in range(n + 1):
            x, y = p + (q - p) * i / n
            a.append(post(x, y, zf(x, y) - 0.1, zf(x, y) + h + 0.18, 0.3, np.arctan2(t[1], t[0])))
            if ball_tops:
                a.append(ball((x, y, zf(x, y) + h + 0.36), 0.21))
        for e in (0.35, h):
            b.append(bar((*p, zf(*p) + e), (*q, zf(*q) + e), 0.13, 0.1))
        m = max(1, round(L / gap))
        for i in range(1, m):
            x, y = p + (q - p) * i / m
            z = zf(x, y)
            if i % 2:
                b.append(bar((x, y, z + 0.35), (x, y, z + h), 0.065))
            else:
                k = np.linspace(0, 1, 13)
                s = 0.085 * np.sin(k * 4 * np.pi)
                Q = np.c_[x + t[0] * s, y + t[1] * s, z + 0.35 + (h - 0.35) * k]
                b.append(loft([o + 0.033 * np.array([[1, 0, 0], [-0.5, 0.87, 0], [-0.5, -0.87, 0]]) for o in Q], cap=False))
    put(name + " posts", mat, "photo", a)
    put(name + " bars", mat, "photo", b)


def boards(name, P, zf, h, mat, posts=8.0, slats=0.0, cap=True, post_mat=None):
    """Board fence. With slats, the top part is open slats under a rail."""
    a, b = [], []
    for p, q in zip(P, P[1:]):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        t = (q - p) / L
        side = V(-t[1], t[0])
        n = max(1, round(L / posts))
        for i in range(n + 1):
            x, y = p + (q - p) * i / n
            z, turn = zf(x, y), np.arctan2(t[1], t[0])
            a.append(post(x, y, z - 0.1, z + h + 0.15, 0.42, turn))
            if cap:
                a += [post(x, y, z + h + 0.15, z + h + 0.27, 0.62, turn), post(x, y, z + h + 0.27, z + h + 0.36, 0.42, turn)]
        body = h - slats
        for i in range(n):
            u, v = p + (q - p) * i / n, p + (q - p) * (i + 1) / n
            zu, zv = zf(*u), zf(*v)
            face = lambda e0, e1, w: loft(
                [np.array([[*(o + side * w * s), z + e] for s, e in ((-0.5, e0), (0.5, e0), (0.5, e1), (-0.5, e1))]) for o, z in ((u, zu), (v, zv))]
            )
            b.append(face(0.12, body, 0.09))
            for e in (0.2, body - 0.1, h - 0.06) if slats else (0.35, body - 0.35):
                b.append(face(e - 0.12, e + 0.12, 0.24))
            seams = max(1, round(np.linalg.norm(v - u) / 1.0))
            for j in range(1, seams):  # raised strips mark the boards
                x, y = u + (v - u) * j / seams
                b.append(post(x, y, zf(x, y) + 0.15, zf(x, y) + body, 0.13, np.arctan2(t[1], t[0])))
            if slats:
                m = max(1, round(np.linalg.norm(v - u) / 0.36))
                for j in range(1, m):
                    x, y = u + (v - u) * j / m
                    b.append(bar((x, y, zf(x, y) + body), (x, y, zf(x, y) + h - 0.1), 0.11))
    put(name + " posts", post_mat or mat, "photo", a)
    put(name + " boards", mat, "photo", b)
