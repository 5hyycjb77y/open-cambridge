"""Ground surfaces, court, fences and walls of Sacramento Field.

x and y are feet east of 759400 and north of 2964800 in EPSG:2249, the City's own grid.
Heights follow Walk's smooth terrain. `G` is the drawn ground, `G0` leaves out the slide hill.
"""

import json
from pathlib import Path

import numpy as np
import shapely.geometry as sg
from shapely.ops import unary_union

from shapes import V, boards, mesh_fence, polys, prism, put, wavy

EAST, NORTH = 759400 - 761000, 2964800 - 2963000  # to Walk feet
LIFT = 0.45  # Walk's lawn lies 0.31 ft over its terrain
C = {  # colors matched by eye to the photographs, taken under cloud
    "asphalt": "#747270", "court": "#868b8f", "line": "#e6e8e6", "stone dust": "#a8987f", "bare earth": "#6a5a4d",
    "wood chips": "#85715e", "tan concrete": "#b8a48e", "concrete": "#b9b5aa", "rubber": "#96928a", "pale rubber": "#a5a297",
    "pavers": "#a6a29c", "worn earth": "#8f8173", "granite": "#aeaba5", "boulder": "#a09d96", "warm boulder": "#b5a995",
    "black": "#23262a", "iron": "#4b4d50", "sage": "#93a48c", "furniture": "#b3c6a6", "blue fence": "#33505f", "timber fence": "#a08468",
    "gray timber": "#7b7467", "block": "#a8a08e", "steel": "#a4a8ab", "galvanized": "#a3aab0", "dark steel": "#777d82",
    "log": "#94664a", "log worn": "#94806c", "log dark": "#785140", "old log": "#847a6b", "log end": "#a89a85", "basin": "#6d6a66",
    "pump": "#3f7f7d", "deck": "#948772", "shingles": "#59604f", "play tan": "#cdb491", "yellow": "#e3b62d", "rust": "#7b4a2a",
    "bronze": "#5a4438", "white": "#e8eae8", "sky blue": "#4c86c2", "orange": "#d8662d", "plant": "#6d8a4a", "plant dark": "#48663a", "straw": "#b3a06a",
    "soil": "#4d3f35",
}  # fmt: skip

_t = json.loads((Path(__file__).resolve().parents[2] / "data/terrain.json").read_text())
_g, _v = _t["grid"], np.array(_t["values"], float) / 10


def _coarse(x, y):
    u, v = (x - _g["west"]) / _g["step"], (_g["north"] - y) / _g["step"]
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    s, t = u - i, v - j
    return (_v[j, i] * (1 - s) + _v[j, i + 1] * s) * (1 - t) + (_v[j + 1, i] * (1 - s) + _v[j + 1, i + 1] * s) * t


def G0(x, y):
    """Walk's terrain as viewer/terrain.js draws it: 25 ft squares, each cut into two triangles."""
    x, y = np.broadcast_arrays(np.asarray(x, float) + EAST, np.asarray(y, float) + NORTH)
    u, v = (x - _g["west"]) / 25, (_g["north"] - y) / 25
    i, j = np.floor(u), np.floor(v)
    s, t = u - i, v - j
    f = lambda a, b: _coarse(_g["west"] + a * 25, _g["north"] - b * 25)
    a, d, r, b = f(i, j), f(i + 1, j + 1), f(i + 1, j), f(i, j + 1)
    return np.where(s >= t, a + s * (r - a) + t * (d - r), a + t * (b - a) + s * (d - b)) + LIFT


# The slide hill, feet above Walk's smooth ground, from the 2021 laser survey. Rows run north from y = 104 by 6 ft,
# columns east from x = -118 by 6 ft. The edges fade so the hill meets the driveway, the path and the back fence.
HILL = np.array([
    [0.0, 2.6, 2.1, 1.5, 0.9, 0.3, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.4, 1.7, 1.1, 0.4, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.4, 1.7, 1.2, 0.9, 0.4, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.4, 1.8, 1.6, 1.2, 0.6, 0.1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.6, 2.2, 1.8, 1.5, 1.3, 0.9, 0.2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [0.0, 2.7, 2.4, 2.2, 1.8, 1.7, 1.4, 1.0, 0.7, 0.5, 0.3, 0.2, 0.3, 0.3, 0.1, 0.0],
    [0.0, 2.8, 2.6, 2.5, 2.3, 1.9, 1.8, 1.7, 1.5, 1.2, 0.9, 0.8, 0.8, 0.7, 0.3, 0.0],
    [0.0, 1.6, 1.5, 1.4, 1.4, 1.3, 1.3, 1.3, 1.2, 1.0, 0.9, 0.8, 0.8, 0.6, 0.3, 0.0],
    [0.0] * 16,
])  # fmt: skip
HX, HY, HS = -118.0, 104.0, 6.0


def hill(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    u, v = (x - HX) / HS, (y - HY) / HS
    on = (u >= 0) & (v >= 0) & (u <= HILL.shape[1] - 1) & (v <= HILL.shape[0] - 1)
    i = np.clip(np.floor(u).astype(int), 0, HILL.shape[1] - 2)
    j = np.clip(np.floor(v).astype(int), 0, HILL.shape[0] - 2)
    s, t = u - i, v - j
    a = (HILL[j, i] * (1 - s) + HILL[j, i + 1] * s) * (1 - t) + (HILL[j + 1, i] * (1 - s) + HILL[j + 1, i + 1] * s) * t
    return np.where(on, a, 0.0)


def G(x, y):
    return G0(x, y) + hill(x, y)


def cells(x0, y0, x1, y1):
    """Triangles of Walk's terrain; the hill is cut finer, since its slope is its own."""
    out = []
    ox, oy = _g["west"] - EAST, _g["north"] - NORTH
    for i in range(int((x0 - ox) // 25), int((x1 - ox) // 25) + 1):
        for j in range(int((oy - y1) // 25), int((oy - y0) // 25) + 1):
            a, b = ox + 25 * i, oy - 25 * j
            out += [[(a, b), (a + 25, b), (a + 25, b - 25)], [(a, b), (a + 25, b - 25), (a, b - 25)]]
    return [sg.Polygon(t) for t in out]


_plain, _hill = None, None
HILLBOX = sg.box(HX, HY, HX + HS * (HILL.shape[1] - 1), HY + HS * (HILL.shape[0] - 1))


def drape(name, g, mat, up=0.0, skirt=0.5):
    """Lay an outline on the ground as thin sheets, with a short skirt along its edge."""
    import trimesh

    global _plain, _hill
    if _plain is None:
        _plain = cells(-150, -125, 260, 165)
        x0, y0, x1, y1 = HILLBOX.bounds
        _hill = [
            sg.Polygon(t)
            for a in np.arange(x0, x1, HS)
            for b in np.arange(y0, y1, HS)
            for t in ([(a, b), (a + HS, b), (a + HS, b + HS)], [(a, b), (a + HS, b + HS), (a, b + HS)])
        ]
    P, F, n = [], [], 0

    def add(v, f):
        nonlocal n
        P.append(v)
        F.append(np.asarray(f) + n)
        n += len(v)

    for p in polys(g):
        for part, tiles in ((p.difference(HILLBOX), _plain), (p.intersection(HILLBOX), _hill)):
            if part.is_empty:
                continue
            for t in tiles:
                if not t.intersects(part):
                    continue
                for q in polys(part.intersection(t)):
                    if q.area < 0.002:
                        continue
                    v, f = trimesh.creation.triangulate_polygon(sg.polygon.orient(q), engine="earcut")
                    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
                    s = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
                    f = np.where((s > 0)[:, None], f, f[:, ::-1])
                    add(np.c_[v, G(v[:, 0], v[:, 1]) + up], f)
        if skirt:
            for r in [p.exterior, *p.interiors]:
                q = np.array(r.segmentize(6).coords)
                z = G(q[:, 0], q[:, 1]) + up
                m = len(q)
                i = np.arange(m - 1)
                add(np.vstack([np.c_[q, z - skirt], np.c_[q, z]]), np.r_[np.c_[i, i + 1, i + m + 1], np.c_[i, i + m + 1, i + m]])
    put(name, mat, "photo", trimesh.Trimesh(np.vstack(P), np.vstack(F), process=False))


# The City's public footpath 114: outside, then the oval it runs around.
PATH = [
    (106.3, 136.7), (118.8, 134.5), (128.6, 131.3), (134.2, 128.8), (140.2, 124.3), (142.1, 121.3), (147.8, 97.6), (149.7, 71.5),
    (147.7, 34.5), (145.6, 23.6), (144.3, 22.0), (141.1, 19.5), (131.8, 13.3), (131.3, 11.8), (131.3, 9.9), (133.2, 6.2), (140.0, -5.1),
    (138.3, -77.9), (136.5, -108.4), (122.8, -108.4), (129.2, -100.6), (131.4, -94.3), (132.2, -81.1), (133.2, -6.9), (128.4, 1.8),
    (118.2, 5.2), (116.4, 7.9), (44.1, 14.9), (40.2, 14.7), (28.7, 19.1), (22.3, 20.8), (9.7, 21.9), (-7.4, 21.9), (-38.8, 18.5),
    (-42.1, 18.4), (-44.3, 19.0), (-55.4, 24.7), (-65.0, 34.3), (-70.1, 41.5), (-70.6, 49.1), (-69.7, 97.2), (-68.9, 99.4), (-63.5, 111.0),
    (-57.0, 119.8), (-49.3, 126.1), (-41.9, 129.7), (-30.4, 132.9), (7.0, 133.5), (42.0, 134.3), (67.0, 135.3), (95.8, 137.6),
]  # fmt: skip
OVAL = [
    (91.0, 132.3), (52.0, 129.0), (28.0, 128.3), (-7.3, 128.6), (-20.9, 128.4), (-27.3, 127.8), (-33.6, 126.2), (-39.7, 124.4),
    (-46.4, 121.1), (-52.2, 116.4), (-57.0, 110.7), (-60.0, 105.5), (-62.4, 99.9), (-64.2, 94.1), (-65.3, 88.1), (-66.0, 71.1), (-66.1, 53.3),
    (-65.0, 45.1), (-60.9, 37.0), (-55.9, 31.1), (-50.5, 27.3), (-44.4, 24.7), (-38.7, 24.4), (-33.0, 24.6), (-17.6, 26.5), (2.2, 27.9),
    (12.2, 27.5), (20.6, 26.5), (28.8, 24.8), (36.7, 22.2), (45.0, 20.1), (53.5, 18.7), (93.9, 15.5), (116.0, 14.4), (122.1, 15.3),
    (127.9, 17.4), (135.2, 22.4), (138.7, 26.2), (142.4, 33.1), (143.6, 43.4), (144.5, 72.0), (143.9, 86.2), (141.3, 103.0), (137.4, 115.2),
    (134.9, 119.6), (126.9, 126.1), (120.0, 128.3), (107.1, 131.6), (102.3, 132.2),
]  # fmt: skip
COURT = sg.Polygon([(-112.2, 36.2), (-73.2, 35.6), (-70.9, 38.3), (-70.3, 60), (-70.0, 102.6), (-111.2, 102.6), (-111.8, 60)])
TOT = [(-50.4, 17.1), (-48.5, 19.9), (-44.5, 21.2), (-36.4, 21.7), (-17.1, 23.4), (-0.5, 23.2), (0.0, 12.2)]
WEST_GATE = [(-76.6, 0.6), (-76.7, 19.8)]


def surfaces():
    path = sg.Polygon(PATH, [OVAL]).buffer(0.45, join_style="mitre").buffer(0)
    # The pavers fill the west side of the City's outline and leave a strip of soil with the lamp on the east.
    brick = sg.Polygon([(120, -112), (120, -6.2), (137.0, -6.2), (136.4, -26), (135.2, -78), (133.8, -112)])
    south = sg.Polygon(PATH).buffer(0.9).intersection(brick)
    walk = path.difference(sg.box(100, -120, 160, -6.2))
    field = sg.Polygon(OVAL).buffer(-0.45)
    street = sg.box(100, -120, 160, -107.6)
    plaza = sg.Polygon([
        (-50.7, 16.9), (-50.9, 13.6), (-54, 12.6), (-58, 12.8), (-63, 14.4), (-67.4, 17.6), (-68.8, 21.2), (-64.5, 24.4), (-58.5, 26),
        (-53.6, 25.8), (-51.4, 24.6), (-48.9, 21),
    ])  # fmt: skip
    slab = sg.Polygon([(-99.7, 14.9), (-87.8, 14.9), (-87.8, 10.7), (-99.7, 10.7)])
    entry = sg.Polygon([
        (-118.8, 27.6), (-112, 26.2), (-104, 26.8), (-94, 28.0), (-86, 28.4), (-77, 30.8), (-71, 30.6), (-63, 30.8), (-56, 27), (-60, 20),
        (-68, 15.6), (-73, 16.6), (-77, 16.4), (-82, 15.6), (-86, 13.6), (-86.6, 9.6), (-94, 8.6), (-101, 9.6), (-104, 13.6), (-109, 16.4),
        (-114, 15.2), (-118.8, 13.0),
    ])  # fmt: skip
    pads = {  # small concrete slabs
        "bollard pads": unary_union([sg.box(x - 1, y - 1, x + 1, y + 1) for x, y in BOLLARDS]),
        "bench pads": unary_union([sg.box(52.8, 134.9, 59.6, 138.0), sg.box(122.4, 132.2, 129.4, 135.4), sg.Polygon([(135.6, 15.7), (141.6, 19.6), (142.4, 18.4), (136.4, 14.5)])]),
        "bin pad": sg.box(121.9, 4.6, 127.4, 9.0),
    }
    tot = sg.Polygon([*TOT, (0.4, 21.5), (19, 20.6), (28.6, 18.6), (40, 14.3), (45.6, 13.4), (43.6, 7.2), (36, 4.4), (22, 3.4), (4, 2.6), (-20, 2.6), (-36, 3.8), (-47, 7.4), (-50, 12.4)])
    apron = sg.Polygon([
        (-93.5, 139), (-88, 141.6), (-81, 139.6), (-75.5, 134.5), (-71.6, 128.5), (-69, 121.5), (-73, 121), (-80, 122.4), (-85.6, 127.4), (-90.5, 133),
    ])  # fmt: skip
    apron = apron.union(sg.LineString([(-70.5, 122.5), (-68.6, 116.5), (-65.4, 112.8), (-61.4, 112.4), (-57.4, 115), (-53, 119.6)]).buffer(1.5))
    chips = sg.Polygon([(-116.6, 103.9), (-71, 103.9), (-69.6, 106), (-66.4, 112), (-68, 122), (-78, 124), (-86, 130), (-92, 139), (-102, 146), (-116.6, 148)])
    done = unary_union([COURT, plaza, slab, *pads.values()])
    drape("court", COURT, "court")
    drape("plaza", plaza, "tan concrete")
    drape("rack slab", slab, "concrete")
    for name, g in pads.items():
        drape(name, g, "concrete", up=0.05 if name != "bollard pads" else 0.02)
    drape("herringbone path", south.difference(street), "pavers")
    done = done.union(south)
    for name, g, mat in (("tot lot", tot, "rubber"), ("slide apron", apron, "pale rubber"), ("entry", entry, "asphalt"), ("path", walk, "stone dust"), ("wood chips", chips, "wood chips")):
        drape(name, g.difference(done), mat, up=0.03 if name == "slide apron" else 0)
        done = done.union(g)
    # Everything else outside the oval, up to the fences, is bare earth and mulch.
    lot = sg.Polygon([
        (-116.6, 1.0), (-58.7, 0.7), (-12.1, -0.9), (22, -0.7), (41.2, -1.8), (44.4, 4.6), (49.6, 7.0), (118.2, 5.5), (128.6, 2.1), (133.0, -6.2),
        (141.2, -4.4), (154.4, -6.0), (161.3, 81.1), (163.4, 143.4), (91.5, 144.4), (-1.4, 149.6), (-40.6, 152.7), (-65.3, 153.9), (-116.6, 157.2),
        (-116.9, 103.4), (-116.2, 34),
    ])  # fmt: skip
    earth = lot.difference(sg.Polygon(OVAL)).difference(done)
    drape("mulch", earth, "bare earth", skirt=0)
    east = sg.Polygon([(138.9, -5), (141.2, -4.8), (140.6, -25.2), (138.4, -106.6), (133.4, -106.6), (134.6, -78), (135.8, -26), (136.4, -6)]).difference(south)
    drape("path strip", east, "bare earth", skirt=0)
    # Where feet have worn the grass away. The mesh reaches a little past the bare middle and
    # viewer/sacramento-field.mjs thins it out at the edge.
    wear(field)


def bare(x, y):
    """How worn the grass is, 0 to 1, drawn by eye from the photographs taken across the field."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    spot = lambda a, b, r, s, turn=0.0: np.exp(
        -((((x - a) * np.cos(turn) + (y - b) * np.sin(turn)) / r) ** 2 + ((-(x - a) * np.sin(turn) + (y - b) * np.cos(turn)) / s) ** 2)
    )
    w = 1.25 * spot(8, 78, 62, 20, 0.05) + 1.0 * spot(72, 62, 48, 14, -0.1) + 1.0 * spot(-48, 84, 16, 34)
    w += 0.9 * spot(118, 40, 26, 14, -0.5) + 0.7 * spot(-30, 114, 24, 12, 0.3) + 0.8 * spot(136, 62, 7, 34) + 0.6 * spot(60, 20, 60, 3, -0.08)
    w -= 0.75 * spot(6, 37, 46, 10) + 0.7 * spot(82, 104, 46, 20) + 0.4 * spot(96, 32, 22, 8)
    ripple = np.sin(x * 0.21 + 1.3 * np.sin(y * 0.17)) * np.sin(y * 0.26 + 0.9 * np.sin(x * 0.13))
    return np.clip(w + 0.16 * ripple, 0, 1)


def wear(field):
    import trimesh

    step, V2, T2 = 4.0, {}, {k: [] for k in range(len(WEAR))}
    x0, y0, x1, y1 = field.bounds
    level = lambda v: int(np.clip(round(float(v) * (len(WEAR) - 1)), 0, len(WEAR) - 1))
    bits = {}
    for c in cells(x0, y0, x1, y1):
        part = c.intersection(field)
        if part.is_empty:
            continue
        a0, b0, a1, b1 = part.bounds
        for a in np.arange(np.floor(a0 / step) * step, a1, step):
            for b in np.arange(np.floor(b0 / step) * step, b1, step):
                for q in polys(part.intersection(sg.box(a, b, a + step, b + step))):
                    v, f = trimesh.creation.triangulate_polygon(sg.polygon.orient(q), engine="earcut")
                    w = np.array([level(k) for k in bare(v[:, 0], v[:, 1])])
                    if w.max() == 0:
                        continue
                    for t in f:
                        d = v[t]
                        s = (d[1, 0] - d[0, 0]) * (d[2, 1] - d[0, 1]) - (d[1, 1] - d[0, 1]) * (d[2, 0] - d[0, 0])
                        if abs(s) < 1e-4 or w[t].max() == 0:
                            continue
                        bits.setdefault("worn" if w[t].min() >= SOLID else "thin", []).append((d if s > 0 else d[::-1], w[t] if s > 0 else w[t][::-1]))
    from shapes import PARTS

    for name in ("worn", "thin"):
        tri = bits[name]
        p = np.vstack([d for d, _ in tri])
        PARTS.append((f"{name} grass", [f"wear {k}" for k in np.concatenate([w for _, w in tri])], "photo", np.c_[p, G(p[:, 0], p[:, 1]) - 0.05], np.arange(len(p)).reshape(-1, 3)))


WEAR = [0, 0.2, 0.4, 0.6, 0.8, 1.0]
SOLID = 4  # from here the soil is closed and no blades grow
BOLLARDS = [(-110.6, 23.9), (-110.3, 19.9)]


def lines():
    """Paint on the court: one full key and circle, as the photographs show, mirrored for the low hoop."""
    x0, x1, y0, y1 = -108.6, -73.6, 38.6, 101.4
    mid = -91.2
    strokes = [[(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], [(x0, 70), (x1, 70)]]
    arc = lambda x, y, r, a, b: [(x + r * np.cos(t), y + r * np.sin(t)) for t in np.radians(np.linspace(a, b, max(8, int(abs(b - a) / 9))))]
    strokes.append(arc(mid, 70, 6, 0, 360))
    for base, d in ((y0, 1), (y1, -1)):
        strokes.append([(mid - 6, base), (mid - 6, base + 19 * d), (mid + 6, base + 19 * d), (mid + 6, base)])
        strokes.append(arc(mid, base + 19 * d, 6, 0, 180 * d))
        strokes.append([(mid - 16, base), *[(mid + 16 * np.cos(t), base + d * (5 + 14 * np.sin(t))) for t in np.radians(np.linspace(180, 0, 22))], (mid + 16, base)])
    paint = unary_union([sg.LineString(s).buffer(0.17, cap_style="flat") for s in strokes])
    drape("court lines", paint, "line", up=0.025, skirt=0)


def court_walls():
    """Rough granite blocks in courses, five high at the northwest corner and stepping down."""
    blocks, rnd = [], np.random.default_rng(4)
    course = 0.62

    def run(p, q, side, tops):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        t = (q - p) / L
        n = V(-t[1], t[0]) * side
        for k in range(5):
            s = 0.0 if k % 2 else -0.9
            while s < L:
                e = min(s + rnd.uniform(1.5, 2.3), L)
                a = max(s, 0)
                mid = p + t * (a + e) / 2
                if e - a > 0.3 and tops((a + e) / 2) > k:
                    z = float(G0(*mid)) + k * course
                    c = p + t * (a + e) / 2 + n * (0.55 + rnd.uniform(-0.05, 0.05))
                    blocks.append(_block(c, t, e - a - 0.04, 1.1, z - (0.4 if k == 0 else 0), z + course - 0.03))
                s = e

    run((-112.2, 37), (-111.2, 102.6), 1, lambda s: 1 + 4 * np.clip((s - 6) / 52, 0, 1))
    run((-111.2, 102.6), (-71, 102.6), 1, lambda s: 5 - 4.4 * np.clip((s - 7) / 26, 0, 1))
    run((-112.2, 36.2), (-76, 35.6), -1, lambda s: 1 if s > 5 else 2)
    put("court wall", "granite", "photo", blocks)


def _block(c, t, l, w, z0, z1):
    n = V(-t[1], t[0])
    return prism(sg.Polygon([c + t * l * a / 2 + n * w * b / 2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]), z0, z1)


def fences():
    G1 = lambda x, y: float(G(x, y))
    # Court: tall black chain link with a middle rail. The opening is on the east side.
    mesh_fence("court fence south", [(-116.2, 33.7), (-76.4, 32.0)], G1, 10.2, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.13)
    mesh_fence("court fence corner", [(-76.4, 32.0), (-70.9, 38.3), (-70.9, 46.0)], G1, 8.2, "black", posts=8, rails=(0.03, 0.5, 1), pr=0.13)
    mesh_fence("court fence east", [(-70.7, 50.6), (-69.9, 103.7)], G1, 8.2, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.13)
    mesh_fence("court fence north", [(-69.9, 103.7), (-85.7, 103.4), (-116.5, 103.5)], G1, 6.2, "black", posts=10, rails=(0.04, 1), pr=0.12)
    mesh_fence("west fence", [(-116.2, 34.3), (-116.3, 88), (-117, 135.4), (-116.9, 157.6)], G1, 7.6, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.12)
    # South side, beside the yards of the brick rows, and round the garden.
    mesh_fence("yard fence west", [(-115.8, -43.8), (-116.4, -26), (-116.2, 1.0)], G1, 8, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.12)
    mesh_fence("yard fence", [(-116.2, 1.0), (-58.7, 0.2), (-12.1, -1.4), (22, -1.2), (41.6, -2.3)], G1, 8, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.12)
    mesh_fence("garden fence", [(41.6, -2.3), (44.8, 4.2), (49.8, 6.6), (118, 5.1), (128.3, 1.7), (132.6, -6.4)], G1, 8, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.12)
    mesh_fence("garden yard line", [(41.6, -2.3), (39.3, -38.4), (40.7, -107.4)], G1, 5, "black", posts=10, rails=(0.04, 1), pr=0.1)
    wavy("garden street fence", [(41.4, -107.4), (122.3, -107.6)], G1, h=3.9, mat="galvanized")
    # Wavy steel fences: the west gate, the toddler area and the path gate.
    wavy("west gate fence", WEST_GATE, G1)
    wavy("west gate leaf", [(-76.5, 20.2), (-76.45, 31.6)], G1, h=3.6, posts=5.7, ball_tops=False)
    wavy("toddler fence", TOT[:6] + [(0.0, 12.2)], G1)
    wavy("toddler fence south", [(0.2, 7.6), (0.3, -0.4)], G1)
    wavy("toddler fence west", [(-50.4, 17.1), (-51.2, 9.2), (-50.8, 0.8)], G1)
    wavy("path gate", [(142.0, -4.6), (137.3, -5.7)], G1, posts=5)
    wavy("path gate leaf", [(133.3, -6.2), (135.6, -2.6)], G1, h=3.6, posts=5)
    # Blue fences on both sides of the path to Sacramento Street.
    boards("path fence west", [(132.7, -7.2), (131.6, -69.7), (130.6, -94.7), (128.5, -100.8), (123.0, -107.4)], G1, 5.6, "blue fence", slats=1.4)
    boards("path fence east", [(141.6, -5.2), (140.8, -25.2), (138.6, -106.6)], G1, 5.6, "blue fence", slats=1.4)
    # Neighbors' board fence with gray chain link in front.
    boards("east board fence", [(154.6, -6.3), (157.8, 41.0)], G1, 5.4, "timber fence")
    boards("southeast board fence", [(141.9, -4.4), (155.6, -6.5), (242.5, -7.2), (242.6, -18.3)], G1, 5.4, "timber fence")
    mesh_fence("southeast chain link", [(142.2, -3.9), (154.0, -5.7), (157.2, 41.0)], G1, 7.2, "galvanized", posts=10, rails=(0.5, 1), pr=0.1)
    mesh_fence("east fence", [(157.8, 41.0), (161.6, 81.1), (163.6, 138.0)], G1, 7.6, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.12)
    north()


def north():
    G1 = lambda x, y: float(G(x, y))
    # Timber wall under the fence, then concrete block with a cap from about x = 92.
    line = [(-1.4, 150.5), (91.5, 145.2), (155.8, 144.5)]
    top = lambda x: 1.5 + 1.5 * np.clip((x - 40) / 40, 0, 1)

    def side(p, q, height, mat, name, w, d, gap):
        p, q = V(*p), V(*q)
        L = np.linalg.norm(q - p)
        t = (q - p) / L
        out = []
        rows = int(np.ceil(3.1 / d))
        for k in range(rows):
            s = -(gap / 2) * (k % 2)
            while s < L:
                a, e = max(s, 0), min(s + gap, L)
                m = p + t * (a + e) / 2
                if e - a > 0.2 and height(m[0]) > k * d + 0.05:
                    z = G1(*m) + k * d
                    out.append(_block(m, t, e - a - 0.03, w, z - (0.5 if k == 0 else 0), z + d - 0.03))
                s += gap
        put(name, mat, "photo", out)

    x = lambda v: tuple(V(*line[0]) + (V(*line[1]) - V(*line[0])) * (v - line[0][0]) / (line[1][0] - line[0][0]))
    side(x(36), line[1], top, "gray timber", "timber wall", 0.6, 0.55, 8)
    side(line[1], line[2], lambda _: 2.3, "block", "block wall", 0.7, 0.65, 1.33)
    G2 = lambda a, b: G1(a, b) + (float(top(a)) - 0.3 if 36 < a < 91.5 else 2.3 if a >= 91.5 else 0)
    mesh_fence("north fence", [x(-1), x(36)], G1, 6.2, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.11)
    mesh_fence("north fence on the timber wall", [x(36.2), x(58), x(80), (91.4, 145.2)], G2, 6, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.11)
    mesh_fence("north fence on the block wall", [line[1], line[2]], G2, 6, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.11)
    mesh_fence("northeast gate", [(155.8, 144.5), (158.6, 141.6)], G1, 6, "black", posts=5, rails=(0.03, 0.5, 1), pr=0.13)
    mesh_fence("north fence west", [(-65.3, 154.7), (-40.6, 153.5), (-1.4, 150.5)], G1, 6.2, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.11)
    mesh_fence("northwest chain link", [(-116.9, 157.6), (-65.3, 154.3)], G1, 6.2, "black", posts=10, rails=(0.03, 0.5, 1), pr=0.11)
    boards("northwest board fence", [(-104, 157.6), (-65.6, 155.2), (-52, 154.6)], G1, 6.2, "timber fence", slats=0.9)


def build():
    surfaces()
    lines()
    court_walls()
    fences()
