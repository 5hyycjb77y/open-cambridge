"""Furniture, play equipment and small things of Sacramento Field. See ground.py for the frame."""

import numpy as np
import shapely.geometry as sg
import trimesh

from ground import BOLLARDS, G
from shapes import V, along, ball, bar, boxz, curve, cyl, loft, log, pipe, plate, post, prism, put, stone, tube, words


def up(x, y, h=0.0):
    return V(x, y, float(G(x, y)) + h)


def heading(deg):
    """Unit vector for a compass heading."""
    a = np.radians(deg)
    return V(np.sin(a), np.cos(a), 0)


class Spot:
    """A place on the ground facing a compass heading: f ahead, r to its right, h above."""

    def __init__(self, x, y, deg=0.0):
        self.o, self.f, self.r = up(x, y), heading(deg), heading(deg + 90)

    def __call__(self, r, f, h):
        return self.o + self.r * r + self.f * f + V(0, 0, h)

    def box(self, r0, r1, f0, f1, h0, h1):
        c = [self(r, f, 0)[:2] for r, f in ((r0, f0), (r1, f0), (r1, f1), (r0, f1))]
        return prism(sg.Polygon(c), self.o[2] + h0, self.o[2] + h1)


# ---- seats and tables --------------------------------------------------------------------------


def bench(name, x, y, deg, wide=6.0, arms=True):
    """Perforated steel bench with a curved seat and splayed legs."""
    s = Spot(x, y, deg)
    side = [(0.95, 1.42), (0.8, 1.52), (0.3, 1.42), (-0.2, 1.4), (-0.48, 1.62), (-0.72, 2.2), (-0.92, 2.72), (-1.06, 2.8)]
    a, w = [], wide / 2
    for (f0, h0), (f1, h1) in zip(side, side[1:]):
        a.append(loft([np.array([s(r, f0, h0), s(r, f1, h1), s(r, f1, h1 - 0.07), s(r, f0, h0 - 0.07)]) for r in (-w, w)]))
    for r in (-w, w):
        a += pipe([s(r, f, h) for f, h in side], 0.05)
    k = w - 0.25
    for r in (-k, k):
        a += pipe([s(r, 0.75, 1.42), s(r, 0.62, 0.7), s(r, 0.85, 0)], 0.055)
        a += pipe([s(r, -0.4, 1.45), s(r, -0.55, 0.7), s(r, -0.95, 0)], 0.055)
        a.append(tube(s(r, 0.62, 0.7), s(r, -0.55, 0.7), 0.05))
        if arms:
            a += pipe(curve([s(r, 0.8, 1.5), s(r, 0.85, 2.0), s(r, 0.35, 2.16), s(r, -0.75, 2.12)], 0.4), 0.055)
    a.append(tube(s(-k, 0, 0.7), s(k, 0, 0.7), 0.05))
    put(name, "furniture", "photo", a)


def tables():
    top = sg.Polygon([(0, -2.2), (0, 2.2), *[(-2.2 * np.cos(t), 2.2 * np.sin(t)) for t in np.linspace(np.pi / 2, -np.pi / 2, 14)][1:-1]])
    a = []
    for x, y, turn in ((-56.5, 18.1, 40), (-61.9, 19.5, 44)):
        s = Spot(x, y, turn)
        for d, h in ((1, 2.45), (-1, 3.25)):  # the far half stands higher
            o = s(0, 0.28 * d, h)
            a.append(plate(top, o, -s.f * d, s.r, 0.2))
            leg = s(0, 0.7 * d, 0)
            a.append(post(leg[0], leg[1], s.o[2], s.o[2] + h, 0.34, np.radians(-turn)))
        for deg in (-14, 40, 92):
            q = s.o + heading(turn - 40 + deg) * 3.5
            z = up(q[0], q[1])[2]
            a += [cyl(q[0], q[1], z + 1.4, z + 1.52, 0.68, 20), post(q[0], q[1], z, z + 1.42, 0.26)]
    put("plaza tables and stools", "furniture", "photo", a)
    for i, (x, y, deg) in enumerate(((-52.9, 15.6, 330), (-56.5, 14.4, 20), (-59.4, 15.0, 30), (-65.0, 17.6, 60))):
        bench(f"armchair {i + 1}", x, y, deg, wide=2.1)


def benches():
    bench("bench by the toddler fence", -48.4, 12.6, 85)
    bench("bench by the swing", 28.4, 1.9, 350)
    bench("southeast bench", 139.6, 16.0, 327)
    bench("north bench", 126.0, 134.2, 192)
    bench("northwest bench", 56.2, 136.8, 181)
    bench("bench by the climber", -32.0, 135.6, 190)


# ---- west entry --------------------------------------------------------------------------------


def entry():
    a = []
    for x, y in BOLLARDS:
        z = up(x, y)[2]
        a.append(cyl(x, y, z, z + 2.7, 0.27, 14))
        for k in range(5):
            a.append(cyl(x, y, z + 2.74 + k * 0.13, z + 2.82 + k * 0.13, 0.3, 14))
        a.append(cyl(x, y, z + 2.7, z + 3.42, 0.22, 14))
    put("bollards", "black", "photo", a)
    a = []
    for x in (-89.4, -92.2, -95.1, -97.9):
        z = up(x, 13)[2]
        arc = [V(x, 12.85 + 1.15 * np.cos(t), z + 1.85 + 1.15 * np.sin(t)) for t in np.linspace(0, np.pi, 11)]
        a += pipe([V(x, 14, z), *arc, V(x, 11.7, z)], 0.095, 8)
    put("bicycle racks", "steel", "photo", a)
    for name, x, y, size, turn, k in (
        ("entry boulder", -114.6, 11.4, (4.9, 3.0, 2.5), 0.1, 3), ("entry boulder behind", -110.4, 12.9, (2.0, 1.7, 1.7), 0.5, 5),
        ("flat entry boulder", -115.4, 28.6, (4.6, 2.2, 0.95), 0.05, 8), ("boulder by the defibrillator", -70.9, 17.0, (2.6, 2.0, 2.3), 0.7, 11),
        ("plaza boulder", -62.4, 14.2, (3.0, 1.5, 1.2), 0.3, 13), ("plaza boulder 2", -57.9, 12.4, (2.4, 1.6, 1.3), -0.3, 14),
        ("boulder by the court", -64.6, 36.8, (1.5, 1.2, 1.1), 0.4, 17), ("boulder by the spinner", 50.6, 11.0, (3.6, 2.2, 0.75), -0.2, 19),
    ):  # fmt: skip
        put(name, "boulder", "photo", stone(x, y, up(x, y)[2], size, turn, k))
    # Two big compactor bins by the court fence.
    bigbelly("entry bin", -83.6, 29.3, 180, ("#2c7fb8", None))
    bigbelly("entry bin 2", -80.9, 29.5, 180, None)
    # The notice board has a curved top and stands beside the gate.
    s = Spot(-80.2, 17.4, 292)
    a = [s.box(r - 0.17, r + 0.17, -0.17, 0.17, 0, 7.0) for r in (-2.15, 2.15)]
    a += [s.box(-2.15, 2.15, -0.1, 0.1, 6.35, 6.6), s.box(-2.15, 2.15, -0.1, 0.1, 2.0, 2.2), s.box(-2.0, 2.0, -0.05, 0.05, 2.2, 6.4)]
    arc = [s(1.75 * np.cos(t), 0, 6.55 + 1.6 * np.sin(t)) for t in np.linspace(0, np.pi, 13)]
    a += [bar(p, q, 0.22) for p, q in zip(arc, arc[1:])]
    a.append(plate(sg.Polygon([(1.7 * np.cos(t), 1.5 * np.sin(t)) for t in np.linspace(0, np.pi, 13)]), s(0, 0, 6.55), s.r, (0, 0, 1), 0.06))
    put("notice board", "black", "photo", a)
    sheets = [(-0.9, 5.5, 0.7, 0.9), (0.3, 5.0, 0.75, 1.1), (-0.3, 3.9, 0.7, 0.9), (1.0, 3.7, 0.8, 0.9), (0.1, 2.8, 0.8, 0.7)]
    put("papers", "white", "photo", [s.box(r - w / 2, r + w / 2, 0.06, 0.08, h, h + t) for r, h, w, t in sheets])
    # Defibrillator on a post.
    s = Spot(-72.9, 19.1, 20)
    put("defibrillator post", "black", "photo", [s.box(-0.4, 0.4, -0.4, 0.4, 0, 0.25), s.box(-0.17, 0.17, -0.17, 0.17, 0, 4.3)])
    put("defibrillator", "yellow", "photo", [s.box(-0.55, 0.55, 0.1, 0.65, 2.95, 4.2)])
    words("defibrillator letters", [("AED", 0.32, 0)], s(0, 0.67, 3.5), -s.r, "#b5362a")
    # Emergency telephone.
    s = Spot(-67.1, 45.0, 120)
    put("emergency post", "bronze", "photo", [s.box(-0.45, 0.45, -0.45, 0.45, 0, 7.9)])
    put("emergency light", "white", "photo", [s.box(-0.36, 0.36, -0.36, 0.36, 7.9, 8.5), s.box(-0.24, 0.24, 0.45, 0.5, 3.9, 4.5)])
    for side in (0, 90):
        q = Spot(-67.1, 45.0, 120 + side)
        words("emergency letters", [(c, 0.36, 0.42 * i) for i, c in enumerate("EMERGENCY")], q(0, 0.48, 7.3), -q.r, "#e8e8e4")


def bigbelly(name, x, y, deg, mark):
    s = Spot(x, y, deg)
    side = [(-1.15, 0.1), (1.15, 0.1), (1.15, 3.6), (0.75, 4.25), (-1.15, 4.35)]
    put(name, "black", "photo", [loft([np.array([s(r, f, h) for f, h in side]) for r in (-1.05, 1.05)]), s.box(-1.0, 1.0, -1.1, 1.1, 0, 0.12)])
    put(name + " handle", "steel", "photo", [tube(s(-0.7, 1.28, 3.35), s(0.7, 1.28, 3.35), 0.06), s.box(-0.85, 0.85, 1.14, 1.24, 0.3, 0.5)])
    if mark:
        put(name + " label", "sky blue", "photo", s.box(-0.6, 0.6, 1.15, 1.18, 2.7, 3.05))


def lamps():
    """Black posts on square feet with a flat round head."""
    a, light = [], []
    for x, y in ((-66.5, 41.7), (50.2, 2.2), (117.6, 6.4), (137.5, -26.6)):
        z = up(x, y)[2]
        a += [post(x, y, z, z + 0.5, 1.3), post(x, y, z + 0.5, z + 0.7, 0.8), cyl(x, y, z + 0.5, z + 13.4, 0.19, 10)]
        a += [cyl(x, y, z + 13.4, z + 14.5, 0.16, 14, 0.85), cyl(x, y, z + 14.75, z + 14.92, 1.0, 16, 0.7)]
        light.append(cyl(x, y, z + 14.5, z + 14.75, 0.84, 16))
    put("lamps", "black", "photo", a)
    put("lamp glass", "white", "photo", light)


# ---- court -------------------------------------------------------------------------------------


def hoops():
    a, board, ring = [], [], []
    for x, y, face, tall, low in ((-90.7, 39.3, 1, 11.4, False), (-91.6, 98.7, -1, 8.3, True)):
        z = up(x, y)[2]
        b = y + face * 4.7
        c = 10.9 if not low else 7.6  # middle of the backboard
        a.append(post(x, y, z - 0.2, z + tall - 1.2, 0.48))
        for w in (-0.5, 0.5):
            a += [bar((x, y, z + tall - 1.4), (x + w, b - face * 0.25, z + c - 0.75), 0.16), bar((x, y, z + tall - 2.6), (x + w, b - face * 0.25, z + c - 1.35), 0.16)]
        a.append(bar((x, y - face * 0.9, z + tall - 1.9), (x, y + face * 0.4, z + tall - 1.5), 0.28))
        w, h = (2.9, 1.7) if not low else (2.2, 1.45)
        frame = [V(x + p * w, b, z + c + q * h) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))]
        a += [bar(p, q, 0.12, 0.12, (0, 1, 0)) for p, q in zip(frame, frame[1:])]
        board.append(boxz(x - w, x + w, b - 0.05, b + 0.05, z + c - h, z + c + h))
        a += [bar((x - 0.95, b + face * 0.08, z + c - h + k), (x + 0.95, b + face * 0.08, z + c - h + k), 0.09) for k in (0.55, 1.95)]
        a += [bar((x + p, b + face * 0.08, z + c - h + 0.55), (x + p, b + face * 0.08, z + c - h + 1.95), 0.09) for p in (-0.95, 0.95)]
        r = [V(x + 0.75 * np.cos(t), b + face * (1.25 + 0.75 * np.sin(t)), z + c - h + 0.5) for t in np.linspace(0, 2 * np.pi, 15)]
        ring += [*pipe(r, 0.05), bar((x, b, z + c - h + 0.5), (x, b + face * 0.5, z + c - h + 0.5), 0.3, 0.12)]
    put("hoop posts", "black", "photo", a)
    put("backboards", "white", "photo", board)
    put("hoop rims", "orange", "photo", ring)


# ---- toddler area ------------------------------------------------------------------------------


def playhouse():
    s = Spot(-13.3, 13.0, 0)
    w, d, floor = 2.1, 2.1, 3.0
    corners = [(r, f) for r in (-w, w) for f in (-d, d)]
    a = [s.box(r - 0.24, r + 0.24, f - 0.24, f + 0.24, -0.1, 7.3) for r, f in corners]
    a += [s.box(-w, w, -d, d, floor - 0.35, floor)]
    a += [s.box(-w, w, k - 0.1, k + 0.1, 6.6, 6.95) for k in (-d, d)] + [s.box(k - 0.1, k + 0.1, -d, d, 6.9, 7.2) for k in (-w, w)]
    for f in (-d - 0.35, d + 0.35):  # gable boards
        a += [bar(s(k * 3.5, f, 6.35), s(0, f, 9.2), 0.18, 0.5, (0, 1, 0)) for k in (-1, 1)]
    a += [s.box(-w - 0.1, -w + 0.1, k - 0.13, k + 0.13, 0.6, floor + 2.6) for k in np.arange(-1.7, 1.9, 0.42)]
    # Ramp to the east between picket rails.
    z = lambda r: floor - (r - w) * (floor - 0.35) / 8.3
    a += [bar(s(w, f, floor - 0.15), s(w + 8.3, f, 0.2), 0.22, 0.4) for f in (-1.65, 1.65)]
    a.append(loft([np.array([s(r, -1.65, z(r) - 0.05), s(r, 1.65, z(r) - 0.05), s(r, 1.65, z(r) - 0.18), s(r, -1.65, z(r) - 0.18)]) for r in (w, w + 8.3)]))
    for f in (-1.75, 1.75):
        a.append(bar(s(w, f, floor + 2.9), s(w + 8.3, f, 3.2), 0.28, 0.32))
        for r in np.linspace(w + 0.35, w + 8.2, 16):
            foot = -0.05 if (r - w) > 7.8 else max(0.1, z(r) - 1.2)
            a.append(s.box(r - 0.17, r + 0.17, f + np.sign(f) * 0.12 - 0.07, f + np.sign(f) * 0.12 + 0.07, foot, z(r) + 2.95))
    put("playhouse timber", "deck", "photo", a)
    put("ramp hand rails", "furniture", "photo", [bar(s(w + 0.3, f, floor + 1.5), s(w + 8.2, f, 1.85), 0.09) for f in (-1.5, 1.5)])
    r = []
    for k in (-1, 1):  # shingle courses on both slopes
        for i in range(8):
            a0, a1 = 3.6 * (1 - i / 8), 3.6 * (1 - (i + 1) / 8)
            h0, h1 = 6.35 + 3.05 * i / 8, 6.35 + 3.05 * (i + 1) / 8
            r.append(loft([np.array([s(k * a0, f, h0 + 0.12), s(k * a1, f, h1 + 0.06), s(k * a1, f, h1 - 0.04), s(k * a0, f, h0 - 0.02)]) for f in (-2.65, 2.65)]))
    r.append(bar(s(0, -2.65, 9.46), s(0, 2.65, 9.46), 0.4, 0.14))
    put("playhouse roof", "shingles", "photo", r)
    # Tan panels: a slotted one with a ship's wheel on the north, a hooded arch over the slide on the south.
    p = [s.box(-1.8, -0.9, d + 0.02, d + 0.14, floor, floor + 3.0), s.box(-0.75, 0.75, d + 0.02, d + 0.14, floor, floor + 3.0), s.box(0.9, 1.8, d + 0.02, d + 0.14, floor, floor + 3.0)]
    p += [s.box(-1.8, 1.8, d + 0.02, d + 0.14, h, h + 0.4) for h in (floor, floor + 2.6)]
    hood = sg.box(-1.8, 0, 1.8, 3.4).difference(sg.box(-0.85, -1, 0.85, 1.7).union(sg.Point(0, 1.7).buffer(0.85)))
    p.append(plate(hood, s(0, -d - 0.12, floor), s.r, (0, 0, 1), 0.2))
    ringed = sg.Point(0, 1.7).buffer(1.25).union(sg.box(-1.25, 0, 1.25, 1.7)).difference(sg.Point(0, 1.7).buffer(0.85).union(sg.box(-0.85, -1, 0.85, 1.7)))
    p.append(plate(ringed, s(0, -d - 0.45, floor), s.r, (0, 0, 1), 0.7))
    wheel = [s(1.0 + 0.55 * np.cos(t), d + 0.35, 1.9 + 0.55 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 13)]
    p += [bar(u, v, 0.1) for u, v in zip(wheel, wheel[1:])]
    p += [bar(s(1.0 - 0.78 * np.cos(t), d + 0.35, 1.9 - 0.78 * np.sin(t)), s(1.0 + 0.78 * np.cos(t), d + 0.35, 1.9 + 0.78 * np.sin(t)), 0.08) for t in np.radians((0, 45, 90, 135))]
    # Slide with raised edges.
    line = [(-d - 0.2, floor), (-d - 1.4, floor - 0.35), (-d - 3.4, 1.35), (-d - 4.7, 0.72), (-d - 5.8, 0.62)]
    line = curve([(f, h, 0) for f, h in line], 0.5)[:, :2]
    cut = [(-0.95, 0.5), (-0.8, 0.52), (-0.68, 0.05), (0.68, 0.05), (0.8, 0.52), (0.95, 0.5), (0.85, -0.08), (-0.85, -0.08)]
    p.append(loft([np.array([s(u, f, h + v) for u, v in cut]) for f, h in line]))
    put("playhouse panels and slide", "play tan", "photo", p)


def toddler():
    playhouse()
    # Low deck in two halves, tipped a little on its beams.
    s = Spot(-29.6, 11.6, 14)
    a = []
    for k, tip in ((-1, 0.0), (1, 0.12)):
        for i in range(9):
            f = -2.8 + i * 0.7
            a.append(s.box(k * 1.95 - 1.75, k * 1.95 + 1.75, f - 0.33, f + 0.33, 0.55 + tip, 0.68 + tip))
        a += [s.box(k * 1.95 + e - 0.08, k * 1.95 + e + 0.08, -3.15, 3.15, 0.08 + tip, 0.56 + tip) for e in (-1.67, 1.67)]
    a += [s.box(-5.6, 5.6, f - 0.18, f + 0.18, -0.1, 0.22) for f in (-2.2, 2.2)]
    put("low deck", "deck", "photo", a)
    s = Spot(-37.2, 21.6, 0)
    put("toddler sign", "black", "photo", s.box(-0.95, 0.95, 0.12, 0.2, 1.3, 3.2))
    words("toddler sign letters", [("Toddler Area", 0.2, 0)], s(0, 0.22, 2.85), -s.r)
    words("toddler sign letters inside", [("Toddler Area", 0.2, 0)], s(0, 0.09, 2.85), s.r)
    put("stone by the tree", "granite", "photo", Spot(-5.4, 6.4, 20).box(-0.75, 0.75, -0.45, 0.45, 0, 0.3))


# ---- swing and spinner -------------------------------------------------------------------------


def swing():
    x0, x1, y = 10.6, 20.4, 11.5
    z = up((x0 + x1) / 2, y)[2]
    put("swing posts", "sage", "photo", [tube((x, y, up(x, y)[2] - 0.2), (x + d, y, z + 8.2), 0.3, 14) for x, d in ((x0, 0.15), (x1, -0.15))])
    c = V((x0 + x1) / 2, y, z + 1.6)
    ringed = lambda r, h, n=22: [c + V(r * np.cos(t), r * np.sin(t), h) for t in np.linspace(0, 2 * np.pi, n)]
    a = pipe(ringed(1.95, 0.12), 0.17, 8)
    for r, h in ((1.35, -0.14), (0.75, -0.28)):
        a += pipe(ringed(r, h, 13), 0.035)
    for t in np.linspace(0, 2 * np.pi, 13)[:-1]:
        a += pipe([c + V(1.9 * np.cos(t), 1.9 * np.sin(t), 0.05), c + V(0.75 * np.cos(t + 0.25), 0.75 * np.sin(t + 0.25), -0.28), c + V(0, 0, -0.34)], 0.035)
    for k, x in ((-1, x0 + 0.15), (1, x1 - 0.15)):
        m = V(x - k * 2.0, y, z + 5.4)
        a += [tube((x, y, z + 7.9), m, 0.045)] + [tube(m, c + V(k * 1.25, e, 0.15), 0.045) for e in (-1.45, 1.45)]
    put("basket swing", "black", "photo", a)
    s = Spot(38.9, 13.2)
    a = [cyl(*s.o[:2], s.o[2] + 0.78, s.o[2] + 0.9, 1.55, 28), cyl(*s.o[:2], s.o[2] + 0.3, s.o[2] + 0.78, 0.5, 16)]
    e = [s(0.05 + 0.62 * np.cos(t), 0, 3.6 + 0.62 * np.sin(t)) for t in np.linspace(0, 2 * np.pi, 17)]
    put("spinner", "steel", "photo", a + [tube(s(0, 0, 0.9), s(0.05, 0, 3.0), 0.09)] + pipe(e, 0.085, 8) + pipe([s(1.55 * np.cos(t), 1.55 * np.sin(t), 0.85) for t in np.linspace(0, 2 * np.pi, 25)], 0.08, 6))
    put("spinner knob", "black", "photo", [ball(s(-0.6, 0, 3.35), 0.28), cyl(*s.o[:2], s.o[2] - 0.05, s.o[2] + 0.3, 0.34, 14)])
    cover = lambda x, y, r: [cyl(x, y, up(x, y)[2] - 0.05, up(x, y)[2] + 0.03, r, 24)]
    put("manhole covers", "iron", "photo", cover(28.0, 13.2, 1.25) + cover(66.0, 20.0, 1.25))
    s = Spot(87.1, 9.2, 8)
    a = [s.box(-1.1 + 0.44 * k - 0.05, -1.1 + 0.44 * k + 0.05, -1.1, 1.1, -0.02, 0.04) for k in range(6)]
    put("square drain", "iron", "photo", a + [s.box(-1.15, 1.15, -1.1 + 0.44 * k - 0.05, -1.1 + 0.44 * k + 0.05, -0.02, 0.04) for k in range(6)])


# ---- south and east side -----------------------------------------------------------------------


def southeast():
    bigbelly("bin by the garden", 124.6, 6.8, 340, None)
    s = Spot(147.8, 27.0, 280)
    put("drinking fountain", "black", "photo", [s.box(-0.42, 0.42, -0.42, 0.42, 0, 3.3), s.box(-0.42, 0.42, 0.42, 1.9, 2.1, 2.45)])
    put("fountain bowl", "steel", "photo", [s.box(-0.38, 0.38, 0.5, 1.85, 2.45, 2.5), s.box(-0.38, 0.38, -0.38, 0.38, 3.3, 3.34)])
    s = Spot(152.3, 10.4, 272)
    a = [s.box(-2.0, 2.0, -0.95, 0.95, 0.1, 3.8)]
    s2 = Spot(152.2, 3.9, 270)
    a.append(loft([np.array([s2(r, f, h) for f, h in ((-1.2, 0.1), (1.2, 0.1), (1.2, 2.5), (-1.2, 2.8))]) for r in (-2.9, 2.9)]))
    put("equipment boxes", "black", "photo", a)
    s = Spot(145.3, -1.7, 318)
    side = [(-1.6, 0.25), (1.3, 0.25), (1.6, 2.05), (0.4, 3.2), (-1.6, 3.2)]
    put("yellow box", "yellow", "photo", [loft([np.array([s(r, f, h) for f, h in side]) for r in (-2.7, 2.7)])])
    put("yellow box trim", "rust", "photo", [s.box(-2.75, 2.75, 1.3, 1.62, 1.92, 2.06), s.box(-2.4, 2.4, -1.3, 1.1, 0, 0.26), s.box(1.7, 2.72, 1.2, 1.5, 0.6, 1.5)])
    words("yellow box letters", [("HUSKY", 0.5, 0)], s(-0.9, 1.56, 1.2), -s.r, "#2f2c22")
    for name, x, y, size, turn, k, mat in (
        ("standing stone", 142.6, 125.6, (2.6, 1.9, 2.5), 0.1, 23, "warm boulder"), ("north boulder", 139.4, 127.8, (3.4, 2.0, 1.5), 0.0, 24, "boulder"),
        ("east boulder", 147.4, 114.6, (3.8, 2.3, 1.5), 0.6, 27, "boulder"), ("boulder at the street", 140.6, -104.4, (3.6, 2.4, 2.1), 0.8, 29, "boulder"),
    ):  # fmt: skip
        put(name, mat, "photo", stone(x, y, up(x, y)[2], size, turn, k))
    # Orange winter stems of the shrub in the northeast corner, with summer leaves left off.
    rnd, a = np.random.default_rng(6), []
    for x, y in ((151.5, 117.5), (155.6, 113.0), (152.6, 109.0)):
        for _ in range(9):
            t, r, h = rnd.uniform(0, 2 * np.pi), rnd.uniform(1.4, 3.6), rnd.uniform(4.5, 8)
            o = up(x + rnd.uniform(-0.4, 0.4), y + rnd.uniform(-0.4, 0.4))
            m = o + V(0.4 * r * np.cos(t), 0.4 * r * np.sin(t), 0.6 * h)
            a += pipe([o, m, o + V(r * np.cos(t), r * np.sin(t), h)], 0.05)
            for _ in range(3):
                q = rnd.uniform(-0.9, 0.9, 3)
                a.append(tube(m, m + V(q[0] + 0.5 * r * np.cos(t), q[1] + 0.5 * r * np.sin(t), 1.2 + q[2]), 0.03))
    put("orange-stemmed shrubs", "orange", "photo", a)
    # Planter box in front of the timber wall.
    s = Spot(71.4, 145.0, 183)
    put("planter box", "gray timber", "photo", [s.box(-3, 3, -0.2, 2.2, k * 0.55 + 0.02, k * 0.55 + 0.53) for k in range(4)])
    # Sign at Sacramento Street.
    s = Spot(140.2, -108.0, 180)
    put("street sign post", "black", "photo", [cyl(*s.o[:2], s.o[2], s.o[2] + 9.2, 0.13, 10), ball(s(0, 0, 9.3), 0.2), s.box(0.15, 2.3, -0.05, 0.05, 6.1, 9.0)])
    for f, r in ((0.07, -s.r), (-0.07, s.r)):
        words("street sign letters", [("Sacramento", 0.3, 0), ("Field", 0.3, 0.45)], s(1.22, f, 7.6), r)


def garden():
    """Raised beds. The ones along the fence follow the photographs; the rest stand in for the many small plots."""
    rnd = np.random.default_rng(12)
    beds = [(x, 1.6, 2.6, 1.9, 1.9) for x in (55, 62.5, 70, 77.5, 85)]
    beds += [(x + rnd.uniform(-0.8, 0.8), y + rnd.uniform(-0.8, 0.8), rnd.uniform(2.0, 2.6), rnd.uniform(3.2, 4.4), rnd.choice([0.6, 0.8, 1.1])) for y in range(-14, -100, -13) for x in range(50, 126, 8)]
    wood, soil, leaf, dark, straw = [], [], [], [], []
    for x, y, w, l, h in beds:
        z = up(x, y)[2]
        for a in ((x - w, x + w, y - l, y - l + 0.18), (x - w, x + w, y + l - 0.18, y + l), (x - w, x - w + 0.18, y - l, y + l), (x + w - 0.18, x + w, y - l, y + l)):
            wood.append(boxz(*a, z - 0.2, z + h))
        soil.append(boxz(x - w + 0.15, x + w - 0.15, y - l + 0.15, y + l - 0.15, z, z + h - 0.15))
        for _ in range(int(rnd.integers(5, 12))):
            px, py = x + rnd.uniform(-w + 0.6, w - 0.6), y + rnd.uniform(-l + 0.6, l - 0.6)
            s, t = rnd.uniform(0.35, 0.8), rnd.uniform(0.4, 1.3)
            blade = []
            for k in range(6):
                c = k * 2.4 + rnd.uniform(0, 1)
                side = 0.13 * V(-np.sin(c), np.cos(c), 0)
                foot, tip = V(px, py, z + h - 0.15), V(px + s * np.cos(c), py + s * np.sin(c), z + h + t * rnd.uniform(0.6, 1))
                mid = (foot + tip) / 2 + V(0, 0, 0.15 * t)
                blade.append(trimesh.Trimesh([foot, mid + side, tip, mid - side], [[0, 1, 2], [0, 2, 3]], process=False))
            (leaf if rnd.random() < 0.55 else dark if rnd.random() < 0.7 else straw).extend(blade)
    put("garden beds", "gray timber", "estimate", wood)
    put("garden soil", "soil", "estimate", soil)
    for name, mat, m in (("plants", "plant", leaf), ("dark plants", "plant dark", dark), ("dry plants", "straw", straw)):
        put("garden " + name, mat, "estimate", m)


# ---- nature play -------------------------------------------------------------------------------


def slide():
    """Steel tube slide lying down the hill. The low end is cut back into an open scoop."""
    hi, lo = up(-86.0, 135.0, 1.45), up(-77.3, 126.1, 1.12)
    x = (lo - hi) / np.linalg.norm(lo - hi)
    side = np.cross(x, [0, 0, 1.0])
    side /= np.linalg.norm(side)
    over = np.cross(side, x)
    L, r = np.linalg.norm(lo - hi), 1.32
    A = np.linspace(0, 2 * np.pi, 21)[:-1]
    end = lambda t: L - 3.4 * ((1 + np.sin(t)) / 2) ** 1.2
    ringat = lambda f, k: np.array([hi + x * f(t) + k * (side * np.cos(t) + over * np.sin(t)) for t in A])
    n = 8
    shell = [loft([ringat(lambda t, i=i: end(t) * i / n, r) for i in range(n + 1)], cap=False), loft([ringat(lambda t, i=i: end(t) * i / n, r - 0.05) for i in range(n + 1)], cap=False)]
    rim = ringat(end, r)
    bands = [loft([ringat(lambda t, d=d: d, k) for d, k in ((e - 0.12, r), (e - 0.12, r + 0.09), (e + 0.12, r + 0.09), (e + 0.12, r))], cap=False) for e in (0.15, 3.4, 6.7)]
    put("tube slide", "steel", "photo", shell + bands + pipe([*rim, rim[0]], 0.075, 6))
    bed = [hi + x * d - over * (r - 0.22) for d in (0.2, L - 0.1)]
    put("slide bed", "dark steel", "photo", [bar(bed[0], bed[1], 1.7, 0.07, over)])


def stump(x, y, h, r, seed, hollow=0.0, base=0.0):
    """Cut trunk with a fluted side. Hollow ones hold a basin."""
    rnd = np.random.default_rng(seed)
    z = up(x, y)[2]
    n = 22
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    k = 1 + 0.07 * np.sin(5 * a + rnd.uniform(0, 6)) + 0.05 * np.sin(9 * a + rnd.uniform(0, 6)) + rnd.uniform(-0.035, 0.035, n)
    ringed = lambda q, e: np.c_[x + r * k * q * np.cos(a), y + r * k * q * np.sin(a), np.full(n, z + e)]
    if not hollow:
        return [loft([ringed(1.1, base - 0.2), ringed(1.0, base + 0.25 * (h - base)), ringed(0.97, h - 0.07), ringed(0.9, h)])], []
    rim = hollow / r
    return [loft([ringed(1.1, -0.2), ringed(1.0, 0.25 * h), ringed(0.98, h - 0.08), ringed(0.92, h), ringed(rim, h), ringed(rim, h - 0.2)], cap=False)], [loft([ringed(rim, h - 0.02), ringed(rim * 0.98, h - 0.55), ringed(rim * 0.6, h - 0.62)])]


def water_table():
    wood, basin = [], []
    for x, y, h, r, k, hollow in (
        (-63.4, 117.2, 3.0, 1.15, 31, 0.8), (-67.2, 117.4, 1.75, 1.1, 32, 0.82), (-64.9, 120.6, 1.8, 1.15, 33, 0.85),
        (-64.5, 114.6, 1.05, 1.05, 34, 0), (-60.9, 116.0, 1.75, 1.05, 35, 0), (-61.6, 119.0, 1.0, 0.95, 36, 0), (-66.8, 120.2, 0.6, 0.6, 37, 0),
    ):  # fmt: skip
        a, b = stump(x, y, h, r, k, hollow)
        wood += a
        basin += b
    for p, q in (((-64.2, 117.3, 2.75), (-66.7, 117.4, 1.95)), ((-63.7, 118.0, 2.75), (-64.7, 120.1, 1.98))):  # hollow half logs
        a, b = up(*p), up(*q)
        x = (b - a) / np.linalg.norm(b - a)
        s = np.cross(x, [0, 0, 1.0])
        s /= np.linalg.norm(s)
        u = np.cross(s, x)
        cut = [(0.3 * np.cos(t), 0.3 * np.sin(t)) for t in np.linspace(-0.2, -np.pi + 0.2, 8)] + [(0.2 * np.cos(t), 0.2 * np.sin(t)) for t in np.linspace(-np.pi + 0.1, -0.1, 8)]
        wood.append(loft([np.array([o + s * c + u * d for c, d in cut]) for o in (a - x * 0.5, b + x * 0.35)]))
    put("water table stumps", "old log", "photo", wood)
    put("water table basins", "basin", "photo", basin)
    s = Spot(-62.0, 114.8)
    a = [cyl(*s.o[:2], s.o[2] - 0.1, s.o[2] + 2.45, 0.24, 14), cyl(*s.o[:2], s.o[2] + 2.45, s.o[2] + 2.6, 0.36, 14)]
    put("water pump", "pump", "photo", a + [cyl(*s.o[:2], s.o[2] + e, s.o[2] + e + 0.07, 0.29, 14) for e in (0.35, 0.8, 1.25, 1.7, 2.1)])
    # Upright logs from the water table toward the climber.
    rnd, a = np.random.default_rng(9), []
    line = curve([(-60.3, 123.6, 0), (-58.6, 122.0, 0), (-56.0, 121.6, 0), (-53.8, 122.8, 0), (-52.6, 125.4, 0), (-54.2, 127.8, 0)], 0.5)[:, :2]
    for i, (x, y) in enumerate(along(line, 0.62)):
        side = (-1) ** i * rnd.uniform(0.2, 0.55)
        a += stump(x + side * 0.6, y + side, rnd.choice([0.6, 0.8, 1.1, 1.45, 1.7]), rnd.uniform(0.3, 0.42), 50 + i)[0]
    put("log steps", "old log", "photo", a)
    # Loose logs stacked on the hill.
    a = []
    for i, (p, q, r) in enumerate((
        ((-101.5, 116.5, 0.4), (-90.5, 120.5, 0.45), 0.36), ((-100.2, 121.0, 0.4), (-91.0, 116.0, 1.1), 0.3), ((-99.0, 114.5, 0.35), (-95.5, 123.5, 1.2), 0.32),
        ((-104.0, 119.0, 0.35), (-94.5, 122.8, 1.0), 0.33), ((-93.0, 113.0, 0.3), (-90.6, 120.6, 1.3), 0.26), ((-89.0, 111.5, 0.3), (-81.0, 109.0, 0.3), 0.34),
        ((-107.0, 126.0, 0.35), (-97.0, 129.0, 0.35), 0.36), ((-103.6, 124.6, 1.0), (-98.0, 116.0, 1.4), 0.28), ((-104.5, 137.5, 0.3), (-95.0, 142.5, 0.3), 0.32),
    )):  # fmt: skip
        a.append(log([up(*p), (up(*p) + up(*q)) / 2 + V(0.2, 0.1, 0.12), up(*q)], [r, r * 0.95, r * 0.8], n=8, wobble=0.05, seed=i))
    put("loose logs", "old log", "photo", a)


CX, CY = -50.3, 136.8


def ringpoint(b, r, h):
    t = np.radians(b)
    return up(CX + r * np.sin(t), CY + r * np.cos(t), h)


def climber():
    """Ring of peeled robinia logs. Going round by compass heading from its middle."""
    P, rnd = ringpoint, np.random.default_rng(21)
    post_, thin, grey, dark, end = [], [], [], [], []
    # South: two walls of poles with wooden balls, joined by a long curved beam.
    for a, b in (((-53.2, 131.7), (-49.6, 131.2)), ((-47.4, 131.6), (-44.5, 133.4))):
        a, b = V(*a), V(*b)
        t = (b - a) / np.linalg.norm(b - a)
        n = V(-t[1], t[0])
        for i, k in enumerate(np.linspace(0, 1, 6)):
            o = a + (b - a) * k
            big = i in (0, 5)
            top = 5.95 + 0.35 * np.sin(np.pi * ((o[0] + 53.2) / 8.7))
            lean = 0.5 * (0.5 - k)
            bend = [up(*(o + t * lean * e + n * 0.25 * np.sin(e * 5 + i)), h) for e, h in ((-1, -0.2), (-0.3, 1.5), (0.4, 3.4), (0.2, top))]
            (post_ if big else thin).append(log(bend, [0.36, 0.3, 0.27] if big else [0.13, 0.11], n=8 if big else 6, wobble=0.05, seed=i))
            if not big:
                for h in rnd.uniform(0.6, 5.2, 3):
                    q = o + t * lean * (h / 3 - 0.8) + n * 0.12
                    grey.append(ball(up(*q, h), rnd.uniform(0.17, 0.24), 1))
    dark.append(log([up(-54.4, 131.6, 5.5), up(-52.6, 131.4, 6.25), up(-49.2, 131.3, 6.75), up(-46.0, 132.3, 6.4), up(-43.6, 134.0, 5.7)], [0.3, 0.36, 0.36, 0.34, 0.27], n=9, wobble=0.06, seed=1))
    # Two curved benches on rows of short balusters.
    for b0, b1 in ((210, 244), (84, 124)):
        B = np.linspace(b0, b1, 9)
        inner, outer = [P(b, 5.3, 1.95 + 0.12 * np.sin(b * 0.2)) for b in B], [P(b, 6.35, 1.95 + 0.12 * np.sin(b * 0.2)) for b in B]
        seat = [np.array([i, o, o - V(0, 0, 0.26), i - V(0, 0, 0.26)]) for i, o in zip(inner, outer)]
        grey.append(loft(seat))
        grey.append(log([P(b, 5.75, 0.35) for b in B[::2]], 0.17, n=7))
        for j, b in enumerate(np.linspace(b0 + 2, b1 - 2, 11)):
            thin.append(tube(P(b, 5.6 + 0.12 * (j % 2), 0.0), P(b, 5.8, 1.8), 0.13 if j % 4 else 0.24, 7))
    # West: rungs between two bowed logs under a short beam.
    bow = [(5.0, -0.1), (5.9, 1.2), (6.0, 2.8), (5.6, 4.4), (5.5, 5.5)]
    for b in (246, 266):
        post_.append(log([P(b, r, h) for r, h in bow], [0.27, 0.22], n=8, wobble=0.05, seed=b))
    for h in np.arange(0.5, 5.3, 0.52):
        r = np.interp(h, [h for _, h in bow], [r for r, _ in bow])
        grey.append(tube(P(245, r, h), P(267, r, h + 0.06), 0.115, 7))
    dark.append(log([P(240, 5.6, 5.4), P(256, 5.6, 5.85), P(272, 5.4, 5.6)], 0.29, n=8, wobble=0.06, seed=4))
    # Forked post with a bird house.
    dark.append(log([P(274, 5.7, -0.2), P(273, 5.5, 2.0), P(270, 5.2, 3.9), P(272, 5.3, 6.0), P(274, 5.6, 7.9)], [0.42, 0.36, 0.36, 0.32, 0.36], n=9, wobble=0.07, seed=6))
    dark.append(log([P(270, 5.2, 3.7), P(279, 5.5, 2.7), P(286, 5.9, 2.0), P(287, 6.0, -0.1)], [0.32, 0.27, 0.27], n=8, wobble=0.06, seed=7))
    o = P(274, 5.7, 7.9)
    roof = [loft([np.array([o + V(-0.65, k * 0.65, 0.62), o + V(0, k * 0.65, 1.12), o + V(0.65, k * 0.65, 0.62), o + V(0, k * 0.65, 0.98)]) for k in (-1, 1)])]
    put("bird house", "iron", "photo", roof)
    end.append(boxz(o[0] - 0.4, o[0] + 0.4, o[1] - 0.4, o[1] + 0.4, o[2] - 0.35, o[2] + 0.72))
    # Northwest: slatted bench with a log behind it.
    for r in (4.7, 5.9):
        grey.append(log([P(b, r, 1.3) for b in (281, 300, 320)], 0.17, n=7))
    for b in np.linspace(283, 319, 12):
        grey.append(bar(P(b, 4.45, 1.55), P(b, 6.15, 1.58), 0.27, 0.16))
    for b, r in ((282, 5.0), (282, 5.9), (320, 4.8), (320, 5.8)):
        thin.append(tube(P(b, r, -0.1), P(b, r - 0.05, 1.3), 0.2, 8))
    dark.append(log([P(276, 5.8, 2.7), P(288, 6.1, 3.1), P(303, 6.2, 2.95), P(323, 6.0, 3.25)], [0.3, 0.27, 0.25], n=8, wobble=0.07, seed=8))
    post_.append(log([P(324, 5.9, -0.1), P(324, 5.9, 2.4), P(323, 5.8, 4.7)], [0.32, 0.27], n=8, seed=9))
    dark.append(tube(P(323, 4.9, 3.2), P(323, 6.4, 3.25), 0.34, 10))
    # North: a small gate frame, a deck in front of the maple, then rails.
    for b in (328, 341):
        post_.append(log([P(b, 5.8, -0.1), P(b, 5.75, 2.2), P(b, 5.6, 4.2)], [0.24, 0.2], n=7, seed=b))
    dark.append(log([P(323, 5.7, 4.2), P(334, 5.7, 4.45), P(345, 5.6, 4.2)], 0.24, n=8, seed=10))
    for h in (1.0, 1.7, 3.6):
        thin.append(tube(P(328, 5.8, h), P(341, 5.7, h + 0.05), 0.12, 7))
    for x in np.linspace(-1.5, 1.7, 8):
        grey.append(tube(up(CX - 0.4 + x, CY + 2.1, 1.35), up(CX - 0.4 + x, CY + 3.35, 1.4), 0.2, 8))
    for y in (2.25, 3.15):
        grey.append(tube(up(CX - 2.2, CY + y, 1.05), up(CX + 1.6, CY + y, 1.05), 0.16, 7))
    thin += [tube(up(CX + x, CY + 2.3, -0.1), up(CX + x * 0.92, CY + 2.6, 1.1), 0.18, 7) for x in (-2.1, 1.5)]
    post_.append(log([up(CX + 2.1, CY + 4.2, -0.1), up(CX + 1.6, CY + 4.4, 3.0), up(CX + 0.8, CY + 4.6, 6.4)], [0.27, 0.2], n=8, seed=11))
    for h in (1.2, 3.0, 4.1):
        thin.append(log([up(CX + 1.9 - 0.12 * h, CY + 4.3, h), (P(14, 5.6, h + 0.1) + up(CX + 1.8, CY + 4.5, h)) / 2, P(24, 5.9, h - 0.05)], 0.13, n=6))
    # Northeast: a rung wall under a peaked beam, and a leaning ladder.
    tall = {24: 5.3, 42: 6.3, 60: 5.0}
    for b, h in tall.items():
        post_.append(log([P(b, 5.8, -0.2), P(b, 5.95, h * 0.5), P(b, 5.8, h)], [0.33 if b == 42 else 0.24, 0.24 if b == 42 else 0.18], n=8, seed=b))
    for a, b in ((24, 42), (42, 60)):
        for h in np.arange(0.55, 5.2, 0.62):
            grey.append(tube(P(a, 5.85, h), P(b, 5.85, h + rnd.uniform(-0.12, 0.12)), 0.12, 7))
    dark.append(log([P(17, 5.8, 4.8), P(30, 5.75, 5.6), P(42, 5.7, 6.55), P(54, 5.8, 5.65), P(67, 5.9, 4.7)], [0.27, 0.31, 0.33, 0.27], n=9, wobble=0.05, seed=12))
    foot, head = {64: 5.0, 81: 5.2}, {}
    for b, r in foot.items():
        post_.append(log([P(b, r, -0.1), P(b, r + 0.5, 1.6), P(b - 2, r + 1.0, 3.4), P(b - 3, r + 1.0, 4.9)], [0.22, 0.17], n=7, seed=b))
    for h in np.arange(0.45, 4.8, 0.56):
        k = np.interp(h, [0, 1.6, 3.4, 4.9], [0, 0.5, 1.0, 1.0])
        grey.append(tube(P(64, 5.0 + k, h), P(81, 5.2 + k, h), 0.115, 7))
    put("climber posts", "log", "photo", post_)
    put("climber poles", "log", "photo", thin)
    put("climber seats and rungs", "log worn", "photo", grey)
    put("climber beams", "log dark", "photo", dark)
    put("climber end grain", "log dark", "photo", end)


def build():
    tables()
    benches()
    entry()
    lamps()
    hoops()
    toddler()
    swing()
    southeast()
    garden()
    slide()
    water_table()
    climber()
