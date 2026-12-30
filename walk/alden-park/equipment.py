"""Play equipment and furniture of Edward Alden Park, placed from the photographs. See ground.py for the frame."""

from shapes import *
from ground import C, zone, court

C.update(
    steel="#a9acae",
    ball="#3e4245",
    cabin="#3a88bd",
    post="#2c7fd6",
    slide="#3f72c8",
    rope="#96503f",
    cord="#8a6a50",
    mat="#3a3f45",
    deck="#8d7672",
    ramp="#8b9095",
    table="#46494d",
    pole="#4d5a63",
    red="#d8523a",
    pink="#c25562",
    tyellow="#d8b45a",
    ltwood="#6f6044",
    panel="#2ba3da",
    sky="#7fb8dc",
    dome="#d8d6cc",
    teal="#45a99a",
    black="#1f2224",
    bin="#54585b",
    paper="#dfe4e4",
    yellow="#e2a52c",
    jelly="#55cdd0",
    jelly2="#2a6fc0",
    jellypink="#e0a9b4",
    stainless="#bcbfc0",
    bucket="#6a6f75",
    vine="#8a7565",
    orange="#e0683a",
    redwood="#8f3b33",
    bolt="#cfccc2",
    brown="#4b3d36",
    white="#eceae4",
    greenlight="#3fae74",
    tile="#a87a62",
    tile2="#b8ad98",
    tile3="#6d8b98",
    holdg="#7fa35f",
)
# The rope climber is one regular frame of 8.42 ft bars. These six numbers place it: center, height of the
# cabin floor, turn, bar length and cabin height. A fit to 100 sightings of its ball joints leaves 2 to 6 pixels.
cx, cy, z14, th, a, hh = -220.125, 82.524, 14.579, -0.0521, 8.419, 3.254
d = a / 2**0.5
co, si = np.cos(th), np.sin(th)
G0 = 2.42


def L(x, y, z):
    return V(cx + co * x - si * y, cy + si * x + co * y, z)  # climber frame: x along the street, y toward Oxford St


R_ = lambda i, j: L(i * a, j * a, z14 - d)
B_ = lambda i, j: L(i * a, j * a, z14 - 2 * d)
N_ = lambda i, j: L(i * a, j * a, z14)
U_ = lambda i, j: L(i * a, j * a, z14 + hh)
TOP = L(0, 0, z14 + hh + d)
H = (-0.5, 0.5)


def rope_line(p, q, sag=0, n=8, r=0.024):
    t = np.linspace(0, 1, n + 1)
    P = V(*p) + (V(*q) - V(*p)) * t[:, None]
    P[:, 2] -= 4 * sag * t * (1 - t)
    return [bar(u, v, r * 2) for u, v in zip(P, P[1:])], P


def climber():
    ring = [R_(i, j) for i, j in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))]
    gs = [B_(i, j) for i in H for j in H] + [B_(3 * i, j) for i in H for j in H] + [B_(i, 3 * j) for i in H for j in H]
    lo = [N_(i, j) for i in H for j in H]
    up = [U_(i, j) for i in H for j in H]
    near = lambda X, Y: [(x, y) for x in X for y in Y if 1 < np.linalg.norm(x - y) < a * 1.02]
    e = [(x, y) for x, y in zip(ring, ring[1:] + ring[:1])] + near(gs, ring)
    e2 = (
        near(lo, ring)
        + [(x, y) for i, x in enumerate(lo) for y in lo[:i] if np.linalg.norm(x - y) < a * 1.02]
        + [(x, y) for i, x in enumerate(up) for y in up[:i] if np.linalg.norm(x - y) < a * 1.02]
        + list(zip(lo, up))
        + [(x, TOP) for x in up]
    )
    put("climber tubes", "steel", "photo", [tube(x, y, 0.115, 10) for x, y in e + e2])
    put(
        "climber balls",
        "ball",
        "photo",
        [ball(x, 0.36, 2) for x in ring + lo + up + [TOP]] + [ball(x, 0.42, 2) for x in gs],
    )
    put(
        "cabin clamps",
        "ball",
        "photo",
        [
            tube(x + (y - x) * (t - 0.018), x + (y - x) * (t + 0.018), 0.17, 8)
            for x, y in zip(lo, up)
            for t in (0.25, 0.75)
        ],
    )
    # blue cabin walls
    h = hh - 0.5
    w = a / 2 - 0.36
    full = sg.box(-w, 0, w, h)
    r = lambda c, wd, z0, z1: sg.LineString([(c, z0 + wd / 2), (c, z1 - wd / 2)]).buffer(wd / 2)
    slots = lambda cs: unary_union([r(c, 0.34, 0.42, h - 0.42) for c in cs])
    arch = sg.box(-1.15, 0.02, 1.15, 1.55).union(sg.Point(0, 1.55).buffer(1.15))
    arch = sg.box(-1.12, 0.0, 1.12, 1.5).union(sg.Point(0, 1.5).buffer(1.12))
    mid = 0.0
    sides = dict(
        front=full.difference(slots((-3.2, -2.35, 2.35, 3.2))).difference(
            arch.intersection(sg.box(-2, 0.35, 2, h - 0.12))
        ),
        back=full.difference(slots((-3.2, -2.35, 2.35, 3.2))).difference(sg.Point(0, h / 2).buffer(1.2)),
        left=full.difference(slots(np.linspace(-3.1, 3.1, 8))),
        right=full.difference(slots(np.linspace(-3.1, 3.1, 8))),
    )
    for k, (o, u) in dict(
        front=(L(0, -a / 2, 0), (co, si, 0)),
        back=(L(0, a / 2, 0), (co, si, 0)),
        left=(L(-a / 2, 0, 0), (-si, co, 0)),
        right=(L(a / 2, 0, 0), (-si, co, 0)),
    ).items():
        o = V(o[0], o[1], z14 + 0.25)
        put(f"cabin wall {k}", "cabin", "photo", plate(sides[k], o, u, (0, 0, 1), 0.09))
    # cabin floor: a rope net with two black mats
    f = []
    q = a / 2
    for t in np.linspace(-q, q, 11)[1:-1]:
        for u, v in (((t, -q), (t, q)), ((-q, t), (q, t))):
            f += rope_line(L(*u, z14 - 0.03), L(*v, z14 - 0.03), 0.35, 8, 0.022)[0]
    put("cabin floor net", "rope", "photo", f)
    mats = []
    for sx, sy in ((1, 1), (-1, -1)):
        mats.append(
            plate(
                sg.Polygon([(sx * 0.2, sy * 4), (sx * 4, sy * 4), (sx * 4, sy * 0.3), (sx * 2.2, sy * 1.4)]),
                L(0, 0, z14 - 0.2),
                (co, si, 0),
                (-si, co, 0),
                0.06,
            )
        )
    put("black mats", "mat", "photo", [fix(m) for m in mats])

    # rope nets in the lower triangles and between the ring and the cabin
    def tri_net(P, Q, O, rows, fans, sag=0.18):
        out = []
        lev = []
        for k in range(rows):
            t = k / rows
            m = max(1, round(fans * (1 - t)))
            lev.append(
                [
                    P
                    + (O - P) * t
                    + (Q - P) * (1 - t) * j / m
                    - V(0, 0, sag * (1 - t) * np.sin(np.pi * j / m) * (k > 0))
                    for j in range(m + 1)
                ]
            )
            if k:
                out += [bar(x, y, 0.045) for x, y in zip(lev[k], lev[k][1:])]
        for u, v in zip(lev, lev[1:]):
            for j, q in enumerate(v[1:-1], 1):
                near_ = sorted(range(1, len(u) - 1), key=lambda i: np.linalg.norm(u[i] - q))[:2]
                out += [bar(u[i], q, 0.045) for i in near_]
        return out

    net = []
    for i, (x, y) in enumerate(zip(ring, ring[1:] + ring[:1])):
        for g in gs[4:]:
            if np.linalg.norm(g - x) < a * 1.02 and np.linalg.norm(g - y) < a * 1.02 and i != 1:
                net += tri_net(x, y, g, 7, 7)
    mids = [R_(0, -1), R_(1, 0), R_(0, 1), R_(-1, 0)]
    for m in mids:
        c = [g for g in lo if np.linalg.norm(g - m) < a * 1.02]
        net += tri_net(c[0], c[1], m, 7, 7, 0.1)
    ctr = L(0, 0, z14 - d - 0.5)
    for x in lo:
        net += rope_line(x, ctr, 0, 4)[0]
    for g in gs[:4]:
        net += rope_line(g, ctr, 0, 4)[0]
        net += sum(
            [
                rope_line(g, g + (q - g) * 0.98, 0, 4)[0]
                for q in (L(0, 0, z14 - d - 0.5), R_(*[int(np.sign(v)) for v in ((g - V(cx, cy, 0))[:2])]))
            ],
            [],
        )
    big = [
        [
            R_(*(np.array(ij) * s)) * V(1, 1, 0) + V(0, 0, z14 - d - 0.25 * (1 - s) * 3)
            for ij in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))
        ]
        for s in (0.8, 0.6, 0.42, 0.25)
    ]
    for g in big:
        net += sum([rope_line(x, y, 0.08, 4)[0] for x, y in zip(g, g[1:] + g[:1])], [])
    for i in range(8):
        net += rope_line(ring[i], big[-1][i], 0.15, 6)[0]
        net += rope_line((ring[i] + ring[(i + 1) % 8]) / 2, (big[-1][i] + big[-1][(i + 1) % 8]) / 2, 0.15, 6)[0]
    put("red rope nets", "rope", "photo", net)


def slide_and_platform():
    path = curve(
        [
            L(0, 4.21, z14 + 1.55),
            (-220.0, 90.2, 15.75),
            (-219.7, 93.4, 14.2),
            (-218.2, 96.6, 11.8),
            (-215.0, 98.7, 9.1),
            (-211.6, 100.5, 6.35),
            (-209.2, 101.7, 4.3),
            (-207.0, 102.8, 3.75),
        ],
        0.5,
    )
    r = 1.3
    n = 20
    T = np.gradient(path, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    k = int(np.argmin(np.linalg.norm(path - V(-211.6, 100.5, 6.35), axis=1)))
    X = np.cross(T, [0, 0, 1.0])
    X /= np.linalg.norm(X, axis=1)[:, None]
    Y = np.cross(X, T)
    a_ = np.linspace(0, 2 * np.pi, n, endpoint=False)
    ring = lambda i, rr, ang: path[i] + np.cos(ang)[:, None] * X[i] * rr + np.sin(ang)[:, None] * Y[i] * rr
    outer, inner = loft([ring(i, r, a_) for i in range(k + 1)], cap=False), loft(
        [ring(i, r - 0.08, a_) for i in range(k + 1)], cap=False
    )
    inner.invert()
    put("tube slide", "slide", "photo", [outer, inner, loft([ring(k, r, a_), ring(k, r - 0.08, a_)], cap=False)])
    b_ = np.linspace(np.pi - 0.15, 2 * np.pi + 0.15, 14)
    sec = lambda i: np.vstack([ring(i, r, b_), ring(i, r - 0.1, b_[::-1])])
    put("open end of the slide", "slide", "photo", loft([sec(i) for i in range(k, len(path))]))
    put(
        "slide rims",
        "slide",
        "photo",
        [
            pipe([ring(i, r, V(np.pi - 0.15))[0] for i in range(k, len(path))], 0.12, 8),
            pipe([ring(i, r, V(2 * np.pi + 0.15))[0] for i in range(k, len(path))], 0.12, 8),
        ][0]
        + pipe([ring(i, r, V(2 * np.pi + 0.15))[0] for i in range(k, len(path))], 0.12, 8),
    )
    fl = []
    for q in (
        (-220.0, 90.2, 15.75),
        (-219.5, 94.2, 13.7),
        (-218.2, 96.6, 11.8),
        (-215.0, 98.7, 9.1),
        (-211.6, 100.5, 6.35),
    ):
        i = int(np.argmin(np.linalg.norm(path - V(*q), axis=1)))
        fl.append(tube(path[i] - T[i] * 0.07, path[i] + T[i] * 0.07, r + 0.1, n))
    fl = [
        loft(
            [
                path[0] + 0 * path[0] + 0 * X[0] + q
                for q in (ring(0, r + 0.12, a_) - path[0], ring(0, r + 0.12, a_) - path[0] + T[0] * 0.12)
            ],
            cap=False,
        )
    ] + [
        loft(
            [
                ring(i, r + 0.1, a_) - T[i] * 0.07,
                ring(i, r + 0.1, a_) + T[i] * 0.07,
                ring(i, r - 0.02, a_) + T[i] * 0.07,
                ring(i, r - 0.02, a_) - T[i] * 0.07,
                ring(i, r + 0.1, a_) - T[i] * 0.07,
            ],
            cap=False,
        )
        for i in [
            int(np.argmin(np.linalg.norm(path - V(*q), axis=1)))
            for q in (
                (-219.95, 90.8, 15.55),
                (-219.4, 94.2, 13.7),
                (-218.0, 96.8, 11.6),
                (-215.0, 98.7, 9.1),
                (-211.8, 100.4, 6.5),
            )
        ]
    ]
    put("slide joints", "slide", "photo", fl)
    put(
        "slide ridge",
        "slide",
        "photo",
        [
            bar(
                path[i] + Y[i] * (r + 0.06),
                path[i + 1] + Y[i + 1] * (r + 0.06),
                0.1,
                0.16 + 0.14 * abs(np.sin(i * 0.9)),
                up=tuple(Y[i]),
            )
            for i in range(1, k - 1)
        ],
    )
    sup = []
    for x, y in ((-220.0, 93.6), (-215.1, 98.6)):
        i = int(np.argmin(np.hypot(path[:, 0] - x, path[:, 1] - y)))
        sup.append(post(x, y, G0 - 0.2, path[i][2] - r * 0.85, 0.46))
    sup.append(post(-209.6, 101.4, G0 - 0.2, 2.85, 0.4))
    put("slide posts", "post", "photo", sup)
    i = len(path) - 1
    put(
        "slide end boards",
        "ball",
        "photo",
        [
            bar(
                path[i] + X[i] * s * 1.42 + V(0, 0, -1.35),
                path[i] + X[i] * s * 1.42 + V(0, 0, 1.35),
                0.3,
                0.55,
                up=tuple(T[i]),
            )
            for s in (-1, 1)
        ],
    )
    # low platform, sagging climbing sheet and overhead track
    x0, x1, y0, y1, zd = 0.15, 8.25, -17.75, -13.55, 4.0
    pl = lambda A, z0, z1: prism(sg.Polygon([tuple(L(u, v, 0)[:2]) for u, v in A]), z0, z1)
    m = (x0 + x1) / 2
    put(
        "platform deck",
        "deck",
        "photo",
        [pl([(u0, y0), (u1, y0), (u1, y1), (u0, y1)], zd - 0.06, zd) for u0, u1 in ((x0, m - 0.06), (m + 0.06, x1))]
        + [
            bar(L(*A, zd - 0.12), L(*B, zd - 0.12), 0.12, 0.32)
            for u0, u1 in ((x0, m - 0.04), (m + 0.04, x1))
            for A, B in (((u0, y0), (u1, y0)), ((u1, y0), (u1, y1)), ((u1, y1), (u0, y1)), ((u0, y1), (u0, y0)))
        ],
    )
    put(
        "platform slots",
        "brown",
        "photo",
        [
            pl([(u, y0 + 0.2), (u + 0.05, y0 + 0.2), (u + 0.05, y1 - 0.2), (u, y1 - 0.2)], zd, zd + 0.008)
            for u in np.arange(x0 + 0.2, x1 - 0.2, 0.17)
            if abs(u - m) > 0.2
        ],
    )
    put(
        "platform legs",
        "post",
        "photo",
        [
            post(*L(u, v, 0)[:2], G0 - 0.2, zd + 0.03, 0.42, th)
            for u, v in ((x0 - 0.1, y1 + 0.12), (m, y1 + 0.12), (x1 + 0.1, y1 + 0.12), (m, y0 - 0.12))
        ],
    )
    t = np.linspace(0, 1, 15)
    yy = y1 + (-a + 0.02 - y1) * t
    zz = zd + 0.02 + (z14 - d - 0.12 - zd) * (0.22 * t + 0.78 * t**2)
    hw = 3.2
    cxr = 4.25
    s1 = [V(*L(cxr - hw, v, z)) for v, z in zip(yy, zz)]
    s2 = [V(*L(cxr + hw - 0.1 * np.sin(np.pi * q) * 2, v, z)) for v, z, q in zip(yy, zz, t)]
    s1 = [V(*L(cxr - hw + 0.1 * np.sin(np.pi * q) * 2, v, z)) for v, z, q in zip(yy, zz, t)]
    put(
        "climbing sheet",
        "ramp",
        "photo",
        loft(
            [
                np.array([u - V(0, 0, 0.05), v - V(0, 0, 0.05), v + V(0, 0, 0.02), u + V(0, 0, 0.02)])
                for u, v in zip(s1, s2)
            ]
        ),
    )
    hold = [
        (-2.3, 0.12, "holdg"),
        (-0.6, 0.1, "tile3"),
        (1.3, 0.1, "holdg"),
        (-1.2, 0.22, "red"),
        (-2.3, 0.34, "tile3"),
        (0.2, 0.36, "holdg"),
        (2.2, 0.36, "yellow"),
        (-2.8, 0.48, "teal"),
        (-1.9, 0.58, "yellow"),
        (0.0, 0.6, "white"),
        (2.0, 0.62, "red"),
        (-2.6, 0.8, "red"),
        (-0.9, 0.82, "tile3"),
        (0.9, 0.84, "yellow"),
        (2.4, 0.86, "jellypink"),
    ]
    by = {}
    for u, q, c in hold:
        v = np.interp(q, t, yy)
        z = np.interp(q, t, zz)
        by.setdefault(c, []).append(ball(L(cxr - u, v, z + 0.07), 0.17, 1))
    for c, b in by.items():
        put("climbing holds " + c, c, "photo", b)
    fx = (-0.1, 8.45)
    fy = (-18.0, -27.3)
    put(
        "overhead track posts",
        "post",
        "photo",
        [post(*L(u, v, 0)[:2], G0 - 0.2, 10.4, 0.46, th) for u in fx for v in fy],
    )
    put(
        "overhead track bars",
        "post",
        "photo",
        [tube(L(fx[0], v, 9.75), L(fx[1], v, 9.75), 0.12, 10) for v in fy]
        + [bar(L(u, fy[0] + 0.7, 9.3), L(u, fy[1] - 0.7, 9.3), 0.34, 0.42) for u in (2.2, 6.2)]
        + [bar(L(u - 0.55, v, 9.62), L(u + 0.55, v, 9.62), 0.4, 0.2) for u in (2.2, 6.2) for v in fy],
    )
    hd = []
    for u, v in ((2.2, -19.2), (6.2, -25.4)):
        hd += pipe([L(u, v - 0.35, 8.95), L(u, v - 0.45, 8.45), L(u, v + 0.45, 8.45), L(u, v + 0.35, 8.95)], 0.05, 6)
    put("glider handles", "ball", "photo", hd)


def ropes():
    A, B = V(-193.4, 82.8, 0), V(-193.7, 80.0, 0)
    ps = [A, B]
    put(
        "ladder posts",
        "steel",
        "photo",
        [cyl(q[0], q[1], G0 - 0.2, 9.2, 0.26, 16) for q in ps] + [tube((*A[:2], 8.75), (*B[:2], 8.75), 0.09, 8)],
    )
    put(
        "ladder post collars",
        "ball",
        "photo",
        [cyl(q[0], q[1], z, z + 0.22, 0.36, 16) for q in ps for z in (8.62,)] + [cyl(A[0], A[1], 8.1, 8.3, 0.36, 16)],
    )
    P0, P1 = V(-193.55, 81.4, 8.7), R_(1, 0) + V(0.45, 0, -0.1)
    t = np.linspace(0, 1, 21)
    M = P0 + (P1 - P0) * t[:, None]
    M[:, 2] -= 4 * 0.75 * t * (1 - t)
    w = np.linspace(0.62, 0.42, 21)
    put(
        "rope ladder ropes",
        "rope",
        "photo",
        [bar(M[i] + V(0, s * w[i], 0), M[i + 1] + V(0, s * w[i + 1], 0), 0.07) for i in range(20) for s in (-1, 1)],
    )
    put(
        "rope ladder rungs",
        "ball",
        "photo",
        [tube(M[i] - V(0, w[i] + 0.12, 0), M[i] + V(0, w[i] + 0.12, 0), 0.075, 8) for i in range(1, 20)],
    )
    # red net wall by the turtles
    A, B = V(-185.2, 62.0, 0), V(-193.2, 55.1, 0)
    put("net wall posts", "steel", "photo", [cyl(q[0], q[1], G0 - 0.2, 9.45, 0.27, 16) for q in (A, B)])
    put(
        "net wall collars",
        "ball",
        "photo",
        [cyl(q[0], q[1], z, z + 0.26, 0.38, 16) for q in (A, B) for z in (2.75, 8.75)],
    )
    u = (B - A) / np.linalg.norm(B - A)
    W = np.linalg.norm(B - A)
    F = (
        lambda s, q: A
        + u * W * s
        + V(
            0,
            0,
            (1 - q) * (3.05 + 4 * 0.35 * s * (1 - s) * 0 + 0.55 * np.sin(np.pi * s))
            + q * (8.9 - 1.15 * np.sin(np.pi * s) ** 0.9),
        )
    )
    net = []
    sc = np.linspace(0.17, 0.88, 8)
    lev = np.linspace(0, 1, 6)
    for q in (0, 1):
        pts = [F(s, q) for s in np.linspace(0.03, 0.97, 19)]
        net += [bar(x, y, 0.08) for x, y in zip(pts, pts[1:])]
    for i, s in enumerate(sc):
        net += (
            [bar(F(s, 0), F(s, 1), 0.065)]
            if i not in (3, 4)
            else [bar(F(s, 0.79), F(s, 1), 0.065), bar(F(s, 0), F(s, 0.17), 0.065)]
        )
    for j in range(1, 5):
        for i in range(7):
            if i in (2, 3, 4) and j in (1, 2, 3) and not (j == 1):
                continue
            q = lev[j] * 0.99 if j < 4 else 0.79
            q = [0.17, 0.38, 0.58, 0.79][j - 1]
            net += rope_line(F(sc[i], q), F(sc[i + 1], q), 0.12, 4, 0.032)[0]
    put("red net wall", "rope", "photo", net)
    # net sail and thick rope down to two short posts on the west side
    A, B = V(-240.7, 77.6, 0), V(-242.2, 81.0, 0)
    put("short rope posts", "steel", "photo", [cyl(q[0], q[1], G0 - 0.2, 5.55, 0.25, 16) for q in (A, B)])
    put(
        "short rope post collars",
        "ball",
        "photo",
        [cyl(q[0], q[1], z, z + 0.26, 0.36, 16) for q in (A, B) for z in (5.05, 2.95)],
    )
    lo = (A + B) / 2 + V(0, 0, 3.1)
    put("rope bar", "steel", "photo", tube((*A[:2], 3.1), (*B[:2], 3.1), 0.1, 8))
    s0 = R_(-1, -0.5) + V(-0.3, 0, -0.25)
    P = []
    t = np.linspace(0, 1, 13)
    P = s0 + (lo + V(0.4, -0.3, 0) - s0) * t[:, None]
    P[:, 2] -= 4 * 0.7 * t * (1 - t)
    put("thick rope", "cord", "photo", pipe(list(P), 0.2, 8))
    put("thick rope ends", "ball", "photo", [tube(P[0], P[1], 0.26, 10), tube(P[-2], P[-1], 0.26, 10)])
    q0 = N_(-0.5, -0.5) + (R_(-1, -1) - N_(-0.5, -0.5)) * 0.25
    Q = q0 + (V(*A[:2], 5.3) - q0) * t[:, None]
    Q[:, 2] -= 4 * 0.8 * t * (1 - t)
    n = [bar(x, y, 0.075) for x, y in zip(Q, Q[1:])]
    for i in range(1, 13):
        n += [bar(P[i], Q[i], 0.055)]
    for e in (0.25, 0.5, 0.75):
        E = P + (Q - P) * e
        n += [bar(x, y, 0.055) for x, y in zip(E, E[1:])]
    put("rope net sail", "rope", "photo", n)


ROOF = (-256.6, 77.6, 9.3)


def toddler():
    """Toddler unit: posts on a regular grid solved from four photos (within 8 px), heights read from the same photos."""
    from scipy.interpolate import PchipInterpolator as pc

    g = G0
    zp, z2, z1 = 5.55, 6.4, 3.77
    Bf = dict(
        A=(-257.4, 74.2, 8.75),
        B=(-254.8, 74.2, 10.3),
        C=(-254.8, 76.8, 8.9),
        D=(-257.4, 79.4, 9.25),
        F=(-260.1, 79.4, 8.5),
        E=(-260.1, 76.8, 8.5),
        G=(-260, 85.05, 9.37),
        H=(-256.3, 85.05, 9.3),
        I=(-256.3, 87.6, 9.3),
        J=(-260, 87.6, 9.37),
        K=(-263.5, 84.95, 6.25),
        M=(-263.5, 87.55, 6.25),
        N=(-266, 84.95, 6.25),
        O=(-266, 87.5, 6.25),
    )
    half = dict(q=(-258.1, 85.05, 9.3), r=(-258.0, 87.6, 9.3))
    xy = lambda k: V(*(Bf | half)[k][:2])
    put(
        "toddler unit posts",
        "ltwood",
        "photo",
        [post(x, y, g + 0.75, z, 0.36) for x, y, z in Bf.values()]
        + [post(x, y, z2 - 0.3, z, 0.34) for x, y, z in half.values()],
    )
    put("toddler unit post feet", "steel", "photo", [post(x, y, g - 0.2, g + 0.8, 0.26) for x, y, z in Bf.values()])
    poly = lambda ks: sg.Polygon([xy(k) for k in ks])
    put(
        "toddler decks",
        "deck",
        "photo",
        [prism(poly("ABCDFE"), zp - 0.2, zp), prism(poly("GHIJ"), z2 - 0.2, z2)]
        + [
            prism(sg.box(-266 + i * 0.417 + 0.02, 85.0, -266 + (i + 1) * 0.417 - 0.02, 87.5), z1 - 0.12, z1)
            for i in range(6)
        ],
    )
    put(
        "toddler deck frames",
        "ltwood",
        "photo",
        [
            bar((*xy(a_), z), (*xy(b_), z), 0.16, 0.4)
            for ks, z in (("GHIJG", z2 - 0.38), ("KMONK", z1 - 0.3))
            for a_, b_ in zip(ks, ks[1:])
        ],
    )
    bolts = []
    sl = lambda x, y, l, ang, w=0.13: shapely.affinity.rotate(
        sg.LineString([(x - l / 2, y), (x + l / 2, y)]).buffer(w / 2), ang, origin=(x, y)
    )

    def wall(name, k1, k2, z0, z1_, mat="panel", cut=None, poly=None, off=0.2, m=0.06, nb=0):
        """A plastic panel between two posts, on the side 'off' feet to the right of the line, held by round bolts."""
        p, q = xy(k1), xy(k2)
        Lg = np.linalg.norm(q - p)
        u = (q - p) / Lg
        w = V(u[1], -u[0])
        b = poly or sg.box(-m, 0, Lg + m, z1_ - z0).buffer(-0.12).buffer(0.12)
        b = b.difference(cut(Lg, z1_ - z0)) if cut else b
        put(name, mat, "photo", plate(b, (*(p + w * off), z0), (*u, 0), (0, 0, 1), 0.09))
        if not poly:
            bolts.extend(
                ball((*(p + w * (off + np.sign(off) * 0.05) + u * s), z), 0.075, 1)
                for s in [0.12, Lg - 0.12] + [Lg / 2] * nb
                for z in (z0 + 0.25, z1_ - 0.25)
            )

    wall(
        "pod panel with cross",
        "E",
        "A",
        5.36,
        8.04,
        off=0.2,
        cut=lambda W, h: unary_union(
            [
                sl(W / 2, h / 2, 0.45, 0),
                sl(W / 2, h / 2, 0.45, 90),
                sl(W * 0.12, h / 2, 0.5, 90),
                sl(W * 0.88, h / 2, 0.5, 90),
            ]
        ),
        nb=1,
    )
    wall("pod panel", "A", "B", 5.4, 8.1, nb=1)
    wall("pod panel with window", "B", "C", 5.45, 8.1, cut=lambda W, h: sg.Point(W / 2, h * 0.55).buffer(0.55))
    hs = lambda W, h: unary_union(
        [
            sg.Point(W * 0.2, h * 0.45).buffer(0.14),
            sl(W * 0.32, h * 0.5, 0.35, 90, 0.09),
            sg.Point(W * 0.46, h * 0.52).buffer(0.14),
            sl(W * 0.46, h * 0.4, 0.3, 0, 0.09),
            sl(W * 0.58, h * 0.58, 0.35, 90, 0.09),
            sg.Point(W * 0.72, h * 0.6).buffer(0.14),
            sl(W * 0.72, h * 0.72, 0.3, 0, 0.09),
            sl(W * 0.86, h * 0.6, 0.35, 90, 0.09),
        ]
    )
    wall("pod panel with small holes", "C", "D", 5.45, 8.1, cut=hs)
    c = (xy("B") + xy("C")) / 2
    x_ = c[0] + 0.27
    put(
        "pod window ring",
        "red",
        "photo",
        plate(
            sg.Point(0, 0).buffer(0.82).difference(sg.Point(0, 0).buffer(0.55)),
            (x_, c[1], 6.9),
            (0, 1, 0),
            (0, 0, 1),
            0.1,
        ),
    )
    m = ball((0, 0, 0), 0.57, 2)
    m.vertices *= V(0.55, 1, 1)
    m.apply_translation((x_, c[1], 6.9))
    put("pod window dome", "dome", "photo", m)
    put(
        "pod panel button",
        "black",
        "photo",
        plate(sg.Point(0, 0).buffer(0.18), (x_, c[1] + 0.05, 5.8), (0, 1, 0), (0, 0, 1), 0.1),
    )
    # leaf-shaped roof with its dome
    leaf = [
        (262, 235),
        (300, 212),
        (370, 195),
        (430, 188),
        (470, 192),
        (478, 222),
        (500, 255),
        (535, 295),
        (520, 318),
        (480, 333),
        (425, 334),
        (370, 318),
        (320, 290),
        (285, 262),
    ]
    k = 0.0262
    pl = sg.Polygon(curve([((u - 415) * k, -(v - 262) * k) for u, v in leaf], 0.25, True))
    u = V(0.12, 0.993, 0)
    u /= np.linalg.norm(u)
    w = V(-0.62, 0.07, 0.78)
    w -= u * (w @ u)
    w /= np.linalg.norm(w)
    o = V(*ROOF)
    hole = sg.Point(0.15, 0.1).buffer(1.08)
    nn = np.cross(u, w)
    put("leaf roof", "sky", "photo", plate(pl.difference(hole), o, u, w, 0.09))
    put("leaf roof underside", "cabin", "photo", plate(pl.difference(hole).buffer(-0.02), o - nn * 0.06, u, w, 0.04))
    put(
        "leaf roof ring",
        "red",
        "photo",
        plate(sg.Point(0.15, 0.1).buffer(1.42).difference(hole), o + nn * 0.05, u, w, 0.1),
    )
    m = ball((0, 0, 0), 1.13, 3)
    m.vertices = m.vertices - np.outer(m.vertices @ nn, nn) * 0.55
    m.apply_translation(o + u * 0.15 + w * 0.1)
    put("leaf roof dome", "dome", "photo", m)
    put(
        "leaf roof pipes",
        "steel",
        "photo",
        sum(
            [
                pipe(
                    [
                        V(*c_)
                        for c_ in curve(
                            [
                                (*xy(k_), 8.4),
                                (xy(k_)[0], xy(k_)[1] + 0.05, 9.35),
                                (xy(k_)[0], xy(k_)[1] + 0.35, 9.95),
                                (xy(k_)[0] + 0.1, xy(k_)[1] + 0.95, 10.2),
                            ],
                            0.35,
                        )
                    ],
                    0.08,
                    8,
                )
                for k_, s in (("E", 1), ("A", 1))
            ],
            [],
        ),
    )
    # bridge with wavy sides: outline and slots read along the side seen in photo 2641
    fx = lambda X: np.interp(X, [748, 765, 855, 870, 990, 1015, 1112], [0.02, 0.08, 0.37, 0.41, 0.68, 0.74, 0.98])
    zt = pc([0, 0.12, 0.4, 0.74, 0.92, 1], [9.0, 8.95, 8.37, 8.95, 8.55, 8.0])
    zb = pc([0, 0.12, 0.41, 0.73, 0.9, 1], [5.95, 5.6, 5.14, 5.73, 5.35, 5.27])
    fz = lambda X, Y: np.interp(X, [870, 1010], [8.37 - (Y - 248) * 0.00923, 8.95 - (Y - 168) * 0.00847])
    for nm, k1, k2, off in (("bridge side west", "G", "F", 0.2), ("bridge side east", "q", "D", -0.2)):
        W = np.linalg.norm(xy(k2) - xy(k1))
        s = np.linspace(0, 1, 50)
        pg = sg.Polygon(np.r_[np.c_[s * W, zt(s)], np.c_[s * W, zb(s)][::-1]]).buffer(-0.1).buffer(0.1)
        hs = unary_union(
            [
                sl(W * fx(X), fz(X, Y), 0.42, an, 0.09)
                for X, Y, an in (
                    (963, 272, -50),
                    (1036, 265, 50),
                    (836, 370, -50),
                    (899, 370, 50),
                    (965, 370, 50),
                    (1037, 365, -50),
                    (836, 462, 50),
                    (899, 462, -50),
                )
            ]
            + [
                sg.LineString([(W * a_, b_), (W * c_, d_)]).buffer(0.05)
                for a_, b_, c_, d_ in ((0.1, 6.35, 0.37, 5.5), (0.42, 5.5, 0.68, 6.39), (0.74, 6.4, 0.97, 5.62))
            ]
            + [
                sg.Point(W * fx(X), fz(X, Y)).buffer(0.045)
                for X, Y in (
                    (868, 325),
                    (931, 322),
                    (1000, 318),
                    (1075, 313),
                    (868, 418),
                    (931, 418),
                    (1000, 418),
                    (868, 510),
                    (806, 418),
                )
            ]
        )
        wall(nm, k1, k2, 0, 0, poly=pg, cut=lambda *_: hs, off=off)
        p_, q_ = xy(k1), xy(k2)
        n_ = V((q_ - p_)[1], -(q_ - p_)[0]) / W * (off * 1.25)
        bolts.extend(
            ball((*(p_ + (q_ - p_) * a_ + n_), b_), 0.075, 1)
            for a_, b_ in ((0.03, 8.4), (0.03, 6.4), (0.4, 5.3), (0.71, 6.25), (0.71, 8.6), (0.97, 7.6), (0.97, 5.6))
        )
    a1, a2 = (xy("F") + xy("D")) / 2, (xy("G") + xy("q")) / 2
    t = np.linspace(0, 1, 13)
    br = [V(*(a1 + (a2 - a1) * q), zp - 0.08 + (z2 - zp) * q - 0.2 * np.sin(np.pi * q)) for q in t]
    put("bridge deck", "deck", "photo", [bar(x, y, 1.9, 0.14) for x, y in zip(br, br[1:])])
    # panels of the upper deck
    wall(
        "upper panel with wave slot",
        "H",
        "I",
        6.22,
        8.87,
        cut=lambda W, h: sg.LineString(
            [(W * 0.2 + q * W * 0.6, h * 0.76 + 0.07 * np.sin(q * 19)) for q in np.linspace(0, 1, 40)]
        ).buffer(0.05),
    )
    wall(
        "panel with porthole",
        "q",
        "H",
        z2 + 0.05,
        9.1,
        off=0.02,
        cut=lambda W, h: sg.Point(W / 2, h * 0.62).buffer(0.2),
    )
    x_ = (xy("q") + xy("H")) / 2
    put(
        "porthole ring",
        "red",
        "photo",
        plate(
            sg.Point(0, 0).buffer(0.36).difference(sg.Point(0, 0).buffer(0.2)),
            (x_[0], x_[1], 8.12),
            (1, 0, 0),
            (0, 0, 1),
            0.2,
        ),
    )
    wall("red panel by the slide", "r", "J", 6.31, 8.98, "pink", off=0.22)
    # red slide with its hood, between posts r and I
    P = curve(
        [
            (-257.15, 87.5, z2 + 0.2),
            (-257.05, 88.6, z2 - 0.15),
            (-256.5, 90.1, 5.0),
            (-255.85, 91.5, 3.65),
            (-255.25, 92.7, 2.98),
            (-254.95, 93.5, 2.95),
        ],
        0.3,
    )
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    X = np.cross(T, [0, 0, 1.0])
    X /= np.linalg.norm(X, axis=1)[:, None]
    Y = np.cross(X, T)
    ang = np.linspace(np.pi, 2 * np.pi, 14)
    sec = lambda i: np.vstack(
        [
            P[i] + np.cos(ang)[:, None] * X[i] * 0.8 + np.sin(ang)[:, None] * Y[i] * 0.55 + Y[i] * 0.3,
            P[i] + np.cos(ang[::-1])[:, None] * X[i] * 0.72 + np.sin(ang[::-1])[:, None] * Y[i] * 0.47 + Y[i] * 0.3,
        ]
    )
    put(
        "orange slide",
        "orange",
        "photo",
        [loft([sec(i) for i in range(len(P))])]
        + pipe([P[i] + X[i] * 0.8 + Y[i] * 0.3 for i in range(0, len(P), 2)], 0.1, 8)
        + pipe([P[i] - X[i] * 0.8 + Y[i] * 0.3 for i in range(0, len(P), 2)], 0.1, 8),
    )
    put(
        "orange slide clips",
        "steel",
        "photo",
        [
            tube(
                P[i] + X[i] * s * 0.8 + Y[i] * 0.3 - T[i] * 0.08,
                P[i] + X[i] * s * 0.8 + Y[i] * 0.3 + T[i] * 0.08,
                0.125,
                10,
            )
            for i in range(5, len(P) - 1, 6)
            for s in (-1, 1)
        ],
    )
    put("orange slide foot", "steel", "photo", cyl(P[-4][0], P[-4][1], g - 0.1, 2.75, 0.1))
    aa = np.linspace(-0.15, np.pi + 0.15, 18)
    hr = lambda y, r, z, k=1.0: np.array(
        [
            (-257.12 + np.cos(q) * r, y + max(0, np.sin(q)) * 0.0 + (1 - k) * np.sin(q), z + np.sin(q) * r * 1.25)
            for q in aa
        ]
    )
    shell = lambda y, r, z: np.vstack([hr(y, r, z), hr(y, r - 0.08, z)[::-1]])
    put(
        "orange slide hood",
        "orange",
        "photo",
        [
            loft([shell(87.75, 0.86, 7.95), shell(88.3, 1.0, 7.8), shell(88.8, 1.08, 7.5), shell(89.2, 1.05, 7.2)]),
            plate(
                sg.box(-0.86, 0, 0.86, 1.0).difference(sg.Point(0, -0.1).buffer(0.78)),
                (-257.12, 87.8, 8.35),
                (1, 0, 0),
                (0, 0, 1),
                0.08,
            ),
        ]
        + [
            plate(
                sg.Polygon([(87.75, 6.3), (89.0, 5.9), (89.2, 7.1), (87.75, 7.7)]),
                (-257.12 + s * 0.95, 0, 0),
                (0, 1, 0),
                (0, 0, 1),
                0.08,
            )
            for s in (-1, 1)
        ],
    )
    # steps between the low deck and the upper deck
    st = []
    n = 4
    x0, x1 = -263.4, -260.05
    dx = (x1 - x0) / n
    for i in range(n):
        xx = x0 + dx * i
        zz = z1 + (z2 - z1) * (i + 1) / (n + 1)
        st += [
            boxz(xx, xx + dx + 0.1, 85.2, 87.4, zz - 0.07, zz),
            boxz(xx, xx + 0.06, 85.2, 87.4, zz - (z2 - z1) / (n + 1), zz),
        ]
    st.append(boxz(x1, x1 + 0.06, 85.2, 87.4, z2 - 0.6, z2))
    put("toddler steps", "steel", "photo", st)
    for y, nm, s_ in ((85.17, "right", -1), (87.4, "left", 1)):
        lo = sg.Polygon([(0.05, z1 - 0.02), (0.05, 5.11), (3.5, 6.9), (3.5, 5.38)])
        hi = sg.Polygon([(0.05, 5.34), (0.05, 6.24), (3.5, 8.28), (3.5, 7.15)])
        q = unary_union(
            [sl(f * 3.5, 6.0 + f * 2.0, 0.36, 30.5, 0.09) for f in (0.14, 0.32, 0.5, 0.68, 0.86)]
            + [sg.Point(f * 3.5, 5.62 + f * 1.95).buffer(0.045) for f in (0.25, 0.5, 0.75)]
        )
        f_ = lambda p_: p_.buffer(-0.1).buffer(0.1)
        put(
            f"steps side {nm}",
            "panel",
            "photo",
            [
                plate(f_(lo), (x0 - 0.1, y, 0), (1, 0, 0), (0, 0, 1), 0.09),
                plate(f_(hi).difference(q), (x0 - 0.1, y, 0), (1, 0, 0), (0, 0, 1), 0.09),
            ],
        )
        bolts.extend(
            ball((x0 - 0.1 + a_, y + s_ * 0.06, b_), 0.075, 1)
            for a_, b_ in (
                (0.2, 4.1),
                (0.2, 4.85),
                (0.2, 5.6),
                (0.2, 6.05),
                (3.3, 5.7),
                (3.3, 6.6),
                (3.3, 7.3),
                (3.3, 7.95),
                (1.2, 4.7),
                (1.9, 5.05),
                (2.6, 5.4),
            )
        )
    wall(
        "pink panel",
        "N",
        "O",
        3.7,
        5.92,
        "pink",
        off=-0.22,
        cut=lambda W, h: sg.LineString(
            [(W * 0.25 + q * W * 0.55, h * 0.5 + 0.09 * np.sin(q * 19) + q * 0.05) for q in np.linspace(0, 1, 40)]
        ).buffer(0.07),
    )
    put(
        "panel under the low deck",
        "redwood",
        "photo",
        plate(sg.box(0, 0, 2.3, 0.75), (-265.9, 87.45, z1 - 1.2), (1, 0, 0), (0, 0, 1), 0.09),
    )
    put(
        "red knobs",
        "red",
        "photo",
        [cyl(x, y, z, z + 0.3, 0.12, 12) for x, y in ((-263.78, 84.95), (-265.72, 84.95)) for z in (5.6, 4.2)],
    )
    put("blue rod", "panel", "photo", [cyl(x, 84.95, 4.4, 5.7, 0.035, 8) for x in (-263.78, -265.72)])
    # climbing board with handles
    top, ft = V(-260.25, 78.1, 5.52), V(-261.95, 78.95, 2.45)
    put("climbing board", "steel", "photo", bar(ft, top, 1.6, 0.1))
    n = (top - ft) / np.linalg.norm(top - ft)
    s = np.cross(n, [0, 0, 1.0])
    s /= np.linalg.norm(s)
    nm = np.cross(s, n)
    arcs = [[], []]
    put(
        "climbing board feet",
        "steel",
        "photo",
        [cyl(*(ft + n * 0.15 + s * e)[:2], g - 0.2, 2.7, 0.05, 8) for e in (-0.65, 0.65)],
    )
    for i, (e, f, ang) in enumerate(
        ((0.1, -0.05, 2.6), (0.3, 0.35, 4.3), (0.52, -0.1, -1.3), (0.73, -0.35, 0.2), (0.92, 0.1, 2.6))
    ):
        c = ft + (top - ft) * e + s * f + nm * 0.13
        arcs[i == 2] += pipe(
            [c + (np.cos(ang + q) * n + np.sin(ang + q) * s) * 0.3 for q in np.linspace(-1.1, 1.1, 6)], 0.075, 8
        )
    put("climbing board handles", "red", "photo", arcs[0])
    put("climbing board handle", "tyellow", "photo", arcs[1])
    put(
        "climbing board discs",
        "tyellow",
        "photo",
        [plate(sg.Point(0, 0).buffer(0.8), (-260.5, y, 5.55), (1, 0, 0), (0, 0, 1), 0.1) for y in (77.2, 79.0)],
    )
    put(
        "pod side rails",
        "steel",
        "photo",
        [plate(sg.box(-0.28, 0, 0.28, 3.0), (-260.3, y, 5.1), (0, 1, 0), (0, 0, 1), 0.12) for y in (77.1, 79.1)],
    )
    put(
        "pod handle",
        "panel",
        "photo",
        pipe(
            curve(
                [
                    (-260.4, 77.35, 7.7),
                    (-260.4, 77.6, 7.65),
                    (-260.4, 78.0, 7.95),
                    (-260.4, 78.4, 7.65),
                    (-260.4, 78.85, 7.75),
                ],
                0.15,
            ),
            0.07,
            8,
        ),
    )
    put("toddler unit bolts", "bolt", "photo", bolts)


def swings():
    A, B = V(-255.7, 55.0, 0), V(-266.7, 55.75, 0)
    u = (B - A) / np.linalg.norm(B - A)
    g = 2.35
    at = lambda s, z: A + u * s + V(0, 0, z)
    put("swing posts", "post", "photo", [post(*q[:2], g - 0.2, 10.95, 0.46, np.arctan2(u[1], u[0])) for q in (A, B)])
    put("swing beam", "post", "photo", tube(at(-4.75, 10.72), at(np.linalg.norm(B - A), 10.72), 0.2, 14))
    w = V(-u[1], u[0], 0)
    put("swing hangers", "post", "photo", [bar(at(s, 10.55), at(s, 10.1), 0.16) for s in (-4.42, -2.53)])
    put(
        "swing hangers (small)",
        "ball",
        "photo",
        [bar(at(s, 10.72), at(s, 10.35), 0.42, 0.12) for s in (3.08, 4.41, 6.84, 8.58)],
    )
    put(
        "swing chains",
        "ball",
        "photo",
        [
            bar(at(s, 10.2), at(s + (0.15 if k else -0.15) * 0, 4.0) + w * 0.9 * 0, 0.05)
            for k, s in enumerate((-4.35, -2.6))
        ]
        + [
            bar(at(s, 10.4), at(m + f * 0.42, 6.0), 0.05)
            for m, ss in ((3.75, (3.08, 4.41)), (7.7, (6.84, 8.58)))
            for s, f in zip(ss, (-1, 1))
        ],
    )
    # teal high-back seat: narrow high back, wide lip, arms flaring up at the front corners
    from scipy.interpolate import PchipInterpolator as pc

    q = np.radians(-28)
    w2 = -w * np.cos(q) + u * np.sin(-q)
    u2 = V(-w2[1], w2[0], 0)
    c = at(-3.48, 0.3) - w2 * 0.2
    q = np.linspace(0, 1, 26)
    kn = [0, 0.08, 0.2, 0.36, 0.5, 0.62, 0.78, 0.92, 1]
    X_, Z_, H_, E_ = [
        pc(kn, v)(q)
        for v in (
            [1.15, 1.0, 0.6, 0, -0.45, -0.72, -1.0, -1.22, -1.3],
            [2.78, 2.68, 2.62, 2.55, 2.72, 3.3, 4.4, 5.3, 5.52],
            [0.78, 0.98, 1.0, 0.88, 0.76, 0.64, 0.48, 0.32, 0.12],
            [0.22, 0.55, 0.7, 0.5, 0.42, 0.34, 0.22, 0.1, 0.03],
        )
    ]
    f = np.linspace(-1, 1, 17)
    put(
        "teal seat",
        "teal",
        "photo",
        loft(
            [
                np.vstack(
                    [
                        [c + w2 * (x + 0.25 * e * v**4) + u2 * v * h + V(0, 0, z + e * v**4) for v in f],
                        [
                            c + w2 * (x + 0.25 * e * v**4 - 0.07) + u2 * v * h * 0.95 + V(0, 0, z + e * v**4 - 0.09)
                            for v in f[::-1]
                        ],
                    ]
                )
                for x, z, h, e in zip(X_, Z_, H_, E_)
            ]
        ),
    )
    for i, m in enumerate((3.75, 7.7)):
        c = at(m, 1.1)
        el = lambda z, r1, r2, n=16: np.array(
            [
                c + u * np.cos(q) * r1 + w * np.sin(q) * r2 + V(0, 0, z)
                for q in np.linspace(0, 2 * np.pi, n, endpoint=False)
            ]
        )
        put(
            f"toddler swing {i+1}",
            "bucket",
            "photo",
            [
                loft([el(4.15, 0.52, 0.45), el(4.1, 0.5, 0.43), el(3.45, 0.42, 0.34), el(3.4, 0.36, 0.28)], cap=False),
                fix(loft([el(4.15, 0.46, 0.39), el(3.5, 0.36, 0.28)], cap=False)),
                bar(c + u * 0.0 - w * 0.36 + V(0, 0, 3.45), c + w * 0.36 + V(0, 0, 3.45), 0.3, 0.12),
            ]
            + [bar(c + u * s * 0.45 + V(0, 0, 4.1), c + u * s * 0.42 + V(0, 0, 4.95), 0.09) for s in (-1, 1)],
        )


def toys():
    g = 2.45
    x, y = -261.5, 107.2
    put("spinner post", "steel", "photo", cyl(x, y, g - 0.3, 3.7, 0.24))
    disc = (
        lambda r, holes, rr: sg.Point(0, 0)
        .buffer(r, 64)
        .difference(
            unary_union(
                [
                    sg.Point(np.cos(q) * r * 0.62, np.sin(q) * r * 0.62).buffer(rr)
                    for q in np.linspace(0.3, 2 * np.pi + 0.3, holes, endpoint=False)
                ]
            )
        )
    )
    lob = unary_union(
        [sg.Point(0, 0).buffer(1.35, 48)]
        + [
            sg.Point(np.cos(q) * 1.4, np.sin(q) * 1.4).buffer(0.22)
            for q in np.linspace(0.2, 2 * np.pi + 0.2, 6, endpoint=False)
        ]
    ).difference(
        unary_union(
            [
                sg.Point(np.cos(q) * 0.8, np.sin(q) * 0.8).buffer(0.2)
                for q in np.linspace(0, 2 * np.pi, 6, endpoint=False)
            ]
        )
    )
    put("spinner lower disc", "red", "photo", plate(lob, (x, y, 3.1), (1, 0, 0), (0, 1, 0), 0.1))
    put("spinner table", "sky", "photo", plate(disc(1.3, 5, 0.17), (x, y, 3.75), (1, 0, 0), (0, 1, 0), 0.12))
    put("spinner cup", "red", "photo", tube((x, y, 3.75), (x, y, 4.15), 0.2, 8, 0.36))
    c = V(-251.4, 106.1, 0)
    u = V(0.6, -0.8, 0)
    w = V(0.8, 0.6, 0)
    boat = []
    for s, h in ((-1.75, 0.25), (-1.45, 0.42), (0, 0.46), (1.25, 0.46)):
        boat.append(
            np.array(
                [
                    c + u * s + w * np.cos(q) * h + V(0, 0, 3.95 + np.sin(q) * h * 1.15)
                    for q in np.linspace(np.pi, 2 * np.pi, 9)
                ]
                + [
                    c + u * s + w * np.cos(q) * (h - 0.07) + V(0, 0, 3.97 + np.sin(q) * (h - 0.07) * 1.15)
                    for q in np.linspace(2 * np.pi, np.pi, 9)
                ]
            )
        )
    put("yellow seesaw body", "yellow", "photo", [loft(boat)])
    put(
        "seesaw legs",
        "steel",
        "photo",
        [cyl(c[0], c[1], g - 0.2, 3.5, 0.17), cyl(*(c + w * 0.95 + u * 0.45)[:2], g - 0.2, 5.4, 0.21)],
    )
    put("seesaw red cap", "red", "photo", [ball(c + w * 0.95 + u * 0.45 + V(0, 0, 5.4), 0.23, 2)])
    put(
        "seesaw handles",
        "red",
        "photo",
        [
            plate(
                sg.Point(0, 0).buffer(0.82).difference(shapely.affinity.scale(sg.Point(0, 0.05).buffer(0.3), 1, 1.35)),
                c + u * 1.35 + V(0, 0, 3.95),
                w,
                (0, 0, 1),
                0.12,
            ),
            plate(
                shapely.affinity.scale(sg.Point(0, 0).buffer(0.62), 1, 0.62), c - u * 1.75 + V(0, 0, 4.12), u, w, 0.09
            ),
            tube(c + w * 0.75 + u * 0.45 + V(0, 0, 4.95), c + w * 0.2 + u * 0.2 + V(0, 0, 4.85), 0.1, 8),
        ],
    )
    put("seesaw yellow knob", "yellow", "photo", ball(c + w * 0.15 + u * 0.18 + V(0, 0, 4.84), 0.17, 2))
    s = V(-250.4, 104.3, 0)
    put(
        "small round seat",
        "white",
        "photo",
        loft(
            [
                np.array(
                    [s + V(np.cos(q) * r, np.sin(q) * r, z) for q in np.linspace(0, 2 * np.pi, 24, endpoint=False)]
                )
                for r, z in ((0.7, 3.2), (0.75, 3.3), (0.75, 3.42), (0.68, 3.5))
            ]
        ),
    )
    put("small seat post", "steel", "photo", cyl(s[0], s[1], g - 0.2, 3.25, 0.18))
    # three turtle mosaics set in the blue surface
    for i, (x, y, L_, ang) in enumerate(
        ((-178.6, 57.5, 2.04, -85), (-178.0, 61.9, 1.08, -75), (-178.8, 65.3, 1.08, -50))
    ):
        q = np.radians(ang)
        f = V(np.cos(q), np.sin(q), 0)
        s = V(-f[1], f[0], 0)
        o = V(x, y, g)
        Wd = 0.82 * L_
        ring = lambda k, z: np.array(
            [
                o + f * np.cos(t) * L_ * k + s * np.sin(t) * Wd * k + V(0, 0, z)
                for t in np.linspace(0, 2 * np.pi, 24, endpoint=False)
            ]
        )
        rs = [
            ring(1, -0.05),
            ring(1, 0.05),
            ring(0.82, 0.14 * L_**0.5 + 0.02),
            ring(0.5, 0.22 * L_**0.5 + 0.02),
            ring(0.12, 0.26 * L_**0.5 + 0.02),
        ]
        whole = loft(rs)
        cs = [whole.triangles_center[:, 0], whole.triangles_center[:, 1]]
        t = np.arctan2((np.c_[cs[0] - x, cs[1] - y]) @ s[:2], (np.c_[cs[0] - x, cs[1] - y]) @ f[:2])
        b = ((t + np.pi) / (2 * np.pi) * 24).astype(int) % 24
        for k, m in enumerate(("tile", "tile2", "tile3")):
            put(f"turtle {i+1} shell {m}", m, "photo", whole.submesh([np.flatnonzero(b % 3 == k)], append=True))
        fl = lambda a, b, l, w_: shapely.affinity.translate(
            shapely.affinity.rotate(
                shapely.affinity.scale(sg.Point(0, 0).buffer(1), l, w_), np.degrees(np.arctan2(b, a)), origin=(0, 0)
            ),
            a * L_ * 1.05,
            b * Wd * 1.12,
        )
        g2 = unary_union(
            [fl(np.cos(t), np.sin(t), 0.36 * L_, 0.17 * L_) for t in (0.8, -0.8, 2.35, -2.35)]
            + [
                shapely.affinity.translate(
                    shapely.affinity.scale(sg.Point(0, 0).buffer(1), 0.33 * L_, 0.25 * L_), 1.22 * L_, 0
                )
            ]
        )
        put(f"turtle {i+1} head and flippers", "tile2", "photo", plate(g2, o + V(0, 0, 0.0), f, s, 0.12))


def furniture():
    def table(x, y, g, turn, seats):
        q = np.radians(turn)
        u, v = V(np.cos(q), np.sin(q), 0), V(-np.sin(q), np.cos(q), 0)
        o = V(x, y, g)
        r = sg.box(-1.65, -1.65, 1.65, 1.65).buffer(-0.25).buffer(0.25)
        b = (
            [plate(r, o + V(0, 0, 2.45), u, v, 0.09)]
            + pipe([o + u * a_ + v * b_ + V(0, 0, 2.43) for a_, b_ in np.array(r.exterior.coords)[::4]], 0.07, 6)
            + [cyl(x, y, g - 0.2, g + 2.45, 0.13)]
        )
        for k, back in seats:
            d_ = [u, v, -u, -v][k]
            s = [v, -u, -v, u][k]
            c = o + d_ * 2.25
            r2 = sg.box(-0.75, -0.7, 0.75, 0.7).buffer(-0.2).buffer(0.2)
            b += [
                plate(r2, c + V(0, 0, 1.5), s, d_, 0.09),
                cyl(c[0], c[1], g - 0.2, g + 1.5, 0.1),
                bar(c - s * 0.7 + V(0, 0, 1.35), c + s * 0.7 + V(0, 0, 1.35), 0.16),
            ]
            if back:
                b += [
                    plate(
                        sg.box(-0.75, 0, 0.75, 1.5).buffer(-0.2).buffer(0.2),
                        c + d_ * 0.72 + V(0, 0, 1.5),
                        s,
                        d_ * 0.25 + V(0, 0, 1),
                        0.08,
                    )
                ]
        return b

    t = []
    [
        t.extend(table(*q))
        for q in (
            (-190.2, 102.3, 2.45, 3, ((0, 1), (1, 1), (2, 0), (3, 0))),
            (-180.4, 94.0, 2.45, -4, ((0, 1), (2, 0), (1, 0))),
            (-242.3, 105.6, 2.45, -4, ((0, 0), (1, 0))),
        )
    ]
    put("mesh tables", "table", "photo", t)

    def bench(p, q, g, n, back=None):
        p, q = V(*p, g), V(*q, g)
        u = (q - p) / np.linalg.norm(q - p)
        W = np.linalg.norm(q - p)
        s = V(-u[1], u[0], 0)
        w = W / n
        b = [bar(p + V(0, 0, 1.28), q + V(0, 0, 1.28), 0.2)] + [
            cyl(*(p + u * W * e)[:2], g - 0.2, g + 1.3, 0.1) for e in (0.12, 0.88)
        ]
        for i in range(n):
            c = p + u * w * (i + 0.5) + V(0, 0, 1.48)
            b.append(plate(sg.box(-w / 2 + 0.08, -0.72, w / 2 - 0.08, 0.72).buffer(-0.18).buffer(0.18), c, u, s, 0.09))
            if back:
                b.append(
                    plate(
                        sg.box(-w / 2 + 0.08, 0, w / 2 - 0.08, 1.45).buffer(-0.18).buffer(0.18),
                        c + s * back * 0.7,
                        u,
                        s * back * 0.3 + V(0, 0, 1),
                        0.08,
                    )
                )
        if back:
            b += sum(
                [
                    pipe(
                        [
                            e + s * back * 0.65 + V(0, 0, 1.5 + 0.7),
                            e + s * back * (-0.5) + V(0, 0, 2.2),
                            e - s * back * 0.65 + V(0, 0, 1.5),
                        ],
                        0.07,
                        6,
                    )
                    for e in (p, q)
                ],
                [],
            )
        return b

    b = []
    for q in (
        ((-234.4, 55.0), (-230.3, 51.9), 2.45, 3),
        ((-202.6, 48.6), (-202.4, 57.4), 2.45, 5),
        ((-199.6, 45.9), (-193.8, 46.1), 2.45, 3),
        ((-234.0, 104.6), (-228.6, 106.0), 2.45, 3),
        ((-246.9, 83.9), (-246.6, 89.1), 2.45, 3),
    ):
        b += bench(*q)
    for q in (
        ((-113.0, 70.4), (-113.0, 65.4), 0.95, 3, -1),
        ((-153.4, 104.6), (-148.8, 104.4), 1.0, 3, 1),
        ((-272.6, 78.8), (-272.6, 73.8), 2.45, 3, -1),
        ((-271.0, 109.6), (-271.0, 104.6), 2.45, 3, -1),
    ):
        b += bench(*q)
    put("mesh benches", "table", "photo", b)
    # notice board
    A, B = V(-180.7, 72.4, 0), V(-177.0, 70.6, 0)
    u = (B - A) / np.linalg.norm(B - A)
    s = V(u[1], -u[0], 0)
    s = -s if s[1] < 0 else s
    W = np.linalg.norm(B - A)
    ga, gb = [float(court(*q[:2])) for q in (A, B)]
    zt = 8.35
    put(
        "notice board posts",
        "black",
        "photo",
        [post(q[0], q[1], g - 0.2, zt, 0.32, np.arctan2(u[1], u[0])) for q, g in ((A, ga), (B, gb))]
        + [post(q[0], q[1], zt - 0.25, zt - 0.1, 0.55, np.arctan2(u[1], u[0])) for q in (A, B)]
        + [ball(q + V(0, 0, zt + 0.15), 0.17, 2) for q in (A, B)]
        + pipe(
            [
                A + u * (W / 2 + (W / 2 - 0.05) * np.cos(t)) + V(0, 0, zt - 0.1 + 1.35 * np.sin(t))
                for t in np.linspace(np.pi, 0, 15)
            ],
            0.1,
            8,
        ),
    )
    mid = (A + B) / 2
    put(
        "notice board",
        "black",
        "photo",
        [
            plate(
                sg.box(-W / 2 + 0.15, 0, W / 2 - 0.15, 4.3).union(
                    shapely.affinity.scale(sg.Point(0, 4.3).buffer(1.15), 1.05, 1).intersection(sg.box(-2, 4.2, 2, 6))
                ),
                mid + V(0, 0, 3.75),
                u,
                (0, 0, 1),
                0.12,
            )
        ],
    )
    face = mid + s * 0.075
    dr = u if np.cross(u, V(0, 0, 1)) @ s > 0 else -u
    words("notice board", [("City of Cambridge", 0.17, 0)], face + V(0, 0, 3.75 + 4.45), dr)
    put(
        "notice board seal",
        "paper",
        "photo",
        [
            plate(
                sg.Point(0, 0).buffer(0.24).difference(sg.Point(0, 0).buffer(0.17)),
                face + V(0, 0, 3.75 + 4.95),
                dr,
                (0, 0, 1),
                0.03,
            )
        ],
    )
    put(
        "notices",
        "paper",
        "photo",
        [
            plate(sg.box(x - w / 2, z - h / 2, x + w / 2, z + h / 2), face + V(0, 0, 3.75), dr, (0, 0, 1), 0.03)
            for x, z, w, h in (
                (-1.35, 3.6, 0.6, 0.8),
                (1.4, 3.4, 0.7, 1.0),
                (0.05, 2.45, 0.7, 0.9),
                (0.85, 2.45, 0.65, 0.85),
                (0, 3.55, 0.75, 1.05),
            )
        ],
    )
    put(
        "notice (red)", "red", "photo", plate(sg.box(-1.7, 2.1, -1.05, 2.95), face + V(0, 0, 3.75), dr, (0, 0, 1), 0.03)
    )
    # path light, bollard, sign pole
    x, y = -218.3, 102.9
    put(
        "park light",
        "pole",
        "photo",
        [
            cyl(x, y, g_ := 2.3, 4.6, 0.38, 18, 0.33),
            cyl(x, y, 4.6, 4.85, 0.45, 18),
            cyl(x, y, 4.8, 14.6, 0.21, 14, 0.16),
            cyl(x, y, 2.4, 2.75, 0.48, 18, 0.4),
        ]
        + [
            tube((x, y, 14.5), (x + np.cos(q) * 0.85, y + np.sin(q) * 0.85, 15.9), 0.035, 5)
            for q in np.linspace(0, 2 * np.pi, 5)[:-1]
        ],
    )
    put("park light head", "black", "photo", [cyl(x, y, 15.85, 16.0, 1.15, 24), cyl(x, y, 16.0, 16.35, 1.1, 24, 0.35)])
    x, y = -172.6, 62.7
    put("bollard", "black", "photo", [cyl(x, y, 0.7, 3.9, 0.27, 18), ball((x, y, 3.9), 0.27, 2)])
    x, y = -182.6, 109.6
    put(
        "park sign",
        "black",
        "photo",
        [
            post(x, y, 2, 10.15, 0.36),
            post(x, y, 10.12, 10.24, 0.48),
            ball((x, y, 10.38), 0.13, 2),
            plate(sg.box(0.18, 8.35, 1.55, 10.03), (x, y, 0), (0.05, 1, 0), (0, 0, 1), 0.08),
        ],
    )
    tr = unary_union(
        [
            sg.Point(0.5, 9.72).buffer(0.13),
            sg.Point(0.62, 9.78).buffer(0.11),
            sg.Point(0.4, 9.78).buffer(0.1),
            sg.box(0.48, 9.45, 0.53, 9.7),
        ]
    )
    words(
        "park sign",
        [("Edward", 0.15, 0), ("Alden", 0.15, 0.22), ("Park", 0.15, 0.44)],
        (x + 0.07, y + 0.86, 9.22),
        (0.05, 1, 0),
    )
    put(
        "park sign tree",
        "paper",
        "photo",
        [
            plate(tr, (x + 0.06, y, 0), (0.05, 1, 0), (0, 0, 1), 0.03),
            plate(
                sg.box(0.35, 8.55, 1.4, 8.57).union(sg.box(0.35, 8.48, 1.2, 8.5)),
                (x + 0.06, y, 0),
                (0.05, 1, 0),
                (0, 0, 1),
                0.03,
            ),
        ],
    )
    # drinking fountain
    x, y = -133.2, 102.4
    put(
        "drinking fountain",
        "black",
        "photo",
        [
            cyl(x, y, 0.7, 4.35, 0.36, 20),
            post(x, y, 4.35, 6.15, 0.62),
            bar((x, y, 3.35), (x + 1.35, y + 0.1, 3.35), 0.2, 0.28),
            cyl(x + 1.55, y + 0.1, 3.1, 3.6, 0.42, 20),
        ],
    )
    put("fountain nook", "steel", "photo", boxz(x - 0.2, x + 0.2, y - 0.33, y - 0.29, 4.7, 5.8))
    put("fountain base", "concrete", "photo", cyl(x, y, 0.8, 0.97, 0.75, 20))
    # recycling and trash compactors, black storage box
    q = V(-163.7, 103.1, 0)
    u = V(0.95, 0.31, 0)
    s = V(0.31, -0.95, 0)
    w = []
    for k in (-1, 1):
        c = q + u * k * 1.03
        f = [tuple((c + u * a_ + s * b_)[:2]) for a_, b_ in ((-1, -1.05), (1, -1.05), (1, 1.05), (-1, 1.05))]
        w.append(prism(sg.Polygon(f), 0.95, 4.9))
        w.append(
            fix(
                loft(
                    [
                        np.array(
                            [
                                c + u * a_ + s * b_ + V(0, 0, z)
                                for b_, z in ((1.05, 4.88), (1.0, 5.1), (-0.2, 5.55), (-1.05, 5.55), (-1.05, 4.88))
                            ]
                        )
                        for a_ in (-1, 1)
                    ]
                )
            )
        )
        put(
            f"compactor {'left' if k<0 else 'right'} opening",
            "tile3" if k < 0 else "black",
            "photo",
            plate(sg.box(-0.6, 3.75, 0.6, 4.45), c + s * 1.06, u, (0, 0, 1), 0.05),
        )
        put(
            f"compactor {'left' if k<0 else 'right'} pedal",
            "steel",
            "photo",
            bar(c + s * 1.12 - u * 0.65 + V(0, 0, 1.25), c + s * 1.12 + u * 0.65 + V(0, 0, 1.25), 0.12, 0.14),
        )
        words("compactor", [("recycle" if k < 0 else "trash", 0.2, 0)], c + s * 1.12 + V(0, 0, 3.98), u)
    put("compactors", "bin", "photo", w)
    q = V(-156.6, 103.4, 0)
    put(
        "storage box",
        "black",
        "photo",
        [
            prism(
                sg.Polygon(
                    [
                        tuple((q + u * a_ + s * b_)[:2])
                        for a_, b_ in ((-1.7, -1.25), (1.7, -1.25), (1.7, 1.25), (-1.7, 1.25))
                    ]
                ),
                0.9,
                4.4,
            )
        ],
    )
    put(
        "storage box lid",
        "bin",
        "photo",
        prism(
            sg.Polygon(
                [
                    tuple((q + u * a_ + s * b_)[:2])
                    for a_, b_ in ((-1.78, -1.33), (1.78, -1.33), (1.78, 1.33), (-1.78, 1.33))
                ]
            ),
            4.4,
            4.55,
        ),
    )
    put(
        "storage box base",
        "concrete",
        "photo",
        prism(
            sg.Polygon([tuple((q + u * a_ + s * b_)[:2]) for a_, b_ in ((-2, -1.5), (2, -1.5), (2, 1.5), (-2, 1.5))]),
            0.8,
            1.02,
        ),
    )
    # emergency post
    x, y = -111.8, 79.9
    put("emergency post", "brown", "photo", [boxz(x - 0.42, x + 0.42, y - 0.42, y + 0.42, 0.6, 9.4)])
    put("emergency light cap", "white", "photo", boxz(x - 0.42, x + 0.42, y - 0.42, y + 0.42, 9.4, 10.1))
    put("emergency light", "greenlight", "photo", cyl(x, y, 9.45, 10.16, 0.3, 16))
    put("emergency call panel", "steel", "photo", [boxz(x - 0.48, x - 0.41, y - 0.3, y + 0.3, 3.7, 5.0)])
    for o, uu in (
        ((x - 0.44, y, 0), (0, -1, 0)),
        ((x, y + 0.44, 0), (-1, 0, 0)),
        ((x + 0.44, y, 0), (0, 1, 0)),
        ((x, y - 0.44, 0), (1, 0, 0)),
    ):
        words(
            "emergency post",
            [("33", 0.5, 0)] + [(ch, 0.33, 0.6 + i * 0.43) for i, ch in enumerate("EMERGENCY")],
            (o[0], o[1], 8.55),
            uu,
            "#f2f1ea",
        )
    # utility corner
    c = V(-119.4, 104.0, 0)
    u = V(0.985, -0.17, 0)
    s = V(-0.17, -0.985, 0)
    bx = lambda w_, d_, z0, z1, dz=0: prism(
        sg.Polygon(
            [
                tuple((c + u * a_ + s * b_)[:2])
                for a_, b_ in ((-w_ / 2, -d_ / 2), (w_ / 2, -d_ / 2), (w_ / 2, d_ / 2), (-w_ / 2, d_ / 2))
            ]
        ),
        z0,
        z1,
    )
    put("cabinet pad", "concrete", "photo", bx(3.5, 2.5, 0.7, 1.65))
    put("jellyfish cabinet (sea)", "jelly2", "photo", bx(2.7, 1.8, 1.65, 4.1))
    put("jellyfish cabinet (sky)", "jelly", "photo", [bx(2.7, 1.8, 4.1, 6.35), bx(2.85, 1.95, 6.35, 6.6)])
    wave = sg.Polygon(
        [(-1.35, 3.9)] + [(x_, 4.25 + 0.2 * np.sin(x_ * 3.1)) for x_ in np.linspace(-1.35, 1.35, 30)] + [(1.35, 3.9)]
    )
    put("jellyfish waves", "jelly2", "photo", plate(wave, c + s * 0.91, u, (0, 0, 1), 0.03))
    jf = []
    for x_, z_, k in ((-0.85, 5.5, 0.9), (0.75, 5.0, 1.0), (-0.45, 3.55, 0.95)):
        jf.append(sg.Point(x_, z_).buffer(0.32 * k).intersection(sg.box(-9, z_ - 0.08, 9, 9)))
        jf += [
            sg.LineString(
                [
                    (x_ + e * 0.12 * k - 0.35 * t_ * k, z_ - 0.05 - t_ * 0.8 * k + 0.05 * np.sin(t_ * 9 + e))
                    for t_ in np.linspace(0, 1, 12)
                ]
            ).buffer(0.03)
            for e in (-2, -1, 0, 1, 2)
        ]
    put(
        "jellyfish",
        "jellypink",
        "photo",
        plate(unary_union(jf).intersection(sg.box(-1.33, 1.7, 1.33, 6.3)), c + s * 0.93, u, (0, 0, 1), 0.03),
    )
    put(
        "jellyfish bubbles",
        "tyellow",
        "photo",
        plate(
            unary_union(
                [
                    sg.Point(*q_).buffer(r_)
                    for *q_, r_ in ((-0.55, 4.75, 0.13), (1.1, 5.85, 0.1), (0.95, 3.0, 0.17), (0, 5.7, 0.05))
                ]
            ),
            c + s * 0.93,
            u,
            (0, 0, 1),
            0.035,
        ),
    )
    put(
        "jellyfish cabinet vents",
        "black",
        "photo",
        plate(
            unary_union(
                [
                    sg.box(-0.25 + i * 0.42, 2.35 + j * 0.13, 0.05 + i * 0.42, 2.4 + j * 0.13)
                    for i in range(3)
                    for j in range(7)
                ]
            ),
            c + s * 0.92,
            u,
            (0, 0, 1),
            0.03,
        ),
    )
    c = V(-114.2, 100.0, 0)
    u = V(0.77, -0.64, 0)
    s = V(-0.64, -0.77, 0)
    put("steel cabinet pad", "concrete", "photo", bx(4.7, 2.9, 0.7, 1.4))
    put(
        "steel cabinet",
        "stainless",
        "photo",
        [bx(4.1, 2.1, 1.4, 2.3), bx(4.2, 2.2, 2.3, 7.4), bx(4.35, 2.35, 7.4, 7.55)],
    )
    put(
        "steel cabinet seams",
        "iron",
        "photo",
        [
            plate(sg.box(-0.03, 2.4, 0.03, 7.3), c + s * 1.11, u, (0, 0, 1), 0.03),
            plate(sg.box(-0.32, 4.6, -0.24, 5.2).union(sg.box(0.2, 4.6, 0.28, 5.2)), c + s * 1.13, u, (0, 0, 1), 0.1),
            plate(sg.box(-1.5, 1.55, 1.5, 2.2), c + s * 1.06, u, (0, 0, 1), 0.03),
        ],
    )
    x, y = -118.9, 97.9
    put(
        "street light pole",
        "pole",
        "photo",
        [
            cyl(x, y, 0.9, 1.7, 0.55, 18, 0.42),
            cyl(x, y, 1.7, 1.9, 0.5, 18),
            cyl(x, y, 1.9, 4.0, 0.36, 18),
            cyl(x, y, 4.0, 4.3, 0.46, 18),
            cyl(x, y, 4.3, 18.5, 0.27, 16, 0.2),
        ],
    )
    put("street light base", "concrete", "photo", post(x, y, 0.7, 1.0, 1.5, 0.3))
    put(
        "street light head",
        "black",
        "guess",
        [cyl(x, y, 18.4, 18.7, 1.0, 20, 1.1), cyl(x, y, 18.7, 19.1, 1.1, 20, 0.3)],
    )
    put(
        "utility box lid",
        "steel",
        "photo",
        [prism(shapely.affinity.rotate(sg.box(-118.4, 98.6, -116.0, 100.0), -40), 0.7, 1.45)],
    )
    put(
        "stone marker",
        "concrete",
        "photo",
        prism(shapely.affinity.rotate(sg.box(-118.1, 101.3, -116.0, 102.6), -15), 0.7, 1.3),
    )
    # signs on the gate and the table fence
    put(
        "park regulations sign",
        "black",
        "photo",
        [
            plate(sg.box(-1, -1, 1, 1), (-113.15, 84.4, 4.6), (0.24, 0.97, 0), (0, 0, 1), 0.08),
            plate(sg.box(-0.9, -1, 0.9, 1), (-176.9, 94.1, 5.0), (0.33, 0.94, 0), (0, 0, 1), 0.08),
        ],
    )
    words("park regulations", [("Park Regulations", 0.17, 0)], (-113.05, 84.4, 5.25), (0.24, 0.97, 0))


def build():
    climber()
    slide_and_platform()
    ropes()
    toddler()
    swings()
    toys()
    furniture()
