"""Ground of Edward Alden Park: surfaces, stone walls, curbs and fences.

The frame is in feet: x runs away from Sacramento St (roughly south), y toward
Oxford St (roughly east) and z is height above 14.73 ft NAVD88. The lines were
traced from top-down pictures made from the photographs in walk/alden-park.md.
"""

from shapes import *

C = {}
C.update(
    asphalt="#8d8f90",
    blue="#456f90",
    chips="#80604a",
    sand="#a89b84",
    edge="#727a80",
    soil="#6d5746",
    concrete="#bdbab2",
    granite="#bcb8b0",
    granite2="#a9a59c",
    brick="#9a634e",
    line="#c9cac6",
    chalk="#8fb0cc",
    fence="#25282b",
    lattice="#e6e7e3",
    green="#2f6e55",
    chain="#4a4f53",
    wood="#7b6452",
    iron="#3c4043",
    bark="#5d5547",
    leaf="#4d6446",
    walk="#b4b2ab",
)
P = sg.Polygon
sm = lambda pts, step=0.7: curve(pts, step)


def lerp(v, xs, ys):
    return np.interp(v, xs, ys)


def court(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    w = np.clip((y - 65) / 6, 0, 1)
    base = lerp(x, [-165, -115], [0.95, 0.88])
    ramp = lerp(x, [-188, -182, -176, -170, -164], [2.45, 2.05, 1.5, 1.18, 0.95])
    return np.where(x < -164, base * (1 - w) + ramp * w, base)


def terr(x, y):
    return np.full(np.shape(np.asarray(x, float)), 2.45)


def zone(x, y):
    """Ground height for things standing on it."""
    return float(terr(x, y) if TER.contains(sg.Point(x, y)) else court(x, y))


west = [(-274.5, 42.5), (-271.2, 115)]
park = P(
    [
        (-274.5, 42.5),
        (-203, 42.8),
        (-110.6, 44.6),
        (-110.6, 53.6),
        (-113.6, 53.6),
        (-113.6, 58),
        (-110.8, 59.2),
        (-110.8, 73.6),
        (-114, 74),
        (-114, 97),
        (-110.2, 101),
        (-115.6, 104.6),
        (-127, 108),
        (-168, 110.6),
        (-168, 109),
        (-181, 109),
        (-194, 109.4),
        (-271.2, 115),
    ]
)
# stone wall between the court and the raised blue surface, then the arc around the low blue corner
sepL = sm(
    [
        (-174.7, 55.6),
        (-174.4, 59),
        (-174.4, 62.5),
        (-174.5, 65.2),
        (-176.3, 67.6),
        (-178.6, 70.3),
        (-180.6, 71.8),
        (-184.3, 72.3),
        (-188.0, 71.5),
        (-190.9, 69.7),
    ]
)
sepR = sm(
    [
        (-189.7, 68.4),
        (-187.3, 70.2),
        (-184, 70.7),
        (-181.4, 70.3),
        (-181.7, 69.1),
        (-178.2, 67.2),
        (-176.4, 65),
        (-176.1, 62),
        (-175.7, 59),
        (-176.6, 57.2),
        (-176.0, 55.4),
    ]
)
arcI = sm([(-174.4, 56), (-173.4, 54), (-171.7, 52), (-168, 50.2), (-163.5, 49.9), (-160, 51.3), (-157.2, 53.4)])
arcO = sm([(-155.9, 52.3), (-158.9, 50), (-163.3, 48.4), (-168.3, 48.6), (-172.7, 50.5), (-174.9, 53), (-176.0, 55.4)])
sep = P(np.vstack([sepL, sepR])).buffer(0)
arc = P(np.vstack([arcI, arcO])).buffer(0)
tw_out = sm(
    [
        (-187.1, 85.2),
        (-182.5, 84.8),
        (-178.6, 85),
        (-175.3, 87.2),
        (-173.7, 91.5),
        (-175.3, 96.8),
        (-178.4, 100.8),
        (-181.4, 103),
    ]
)
tw_in = sm(
    [
        (-182.6, 101.8),
        (-179.7, 99.6),
        (-177, 95.9),
        (-175.6, 91.8),
        (-176.7, 88.2),
        (-179.3, 86.6),
        (-182.6, 86.5),
        (-186.8, 86.9),
    ]
)
tw = P(np.vstack([tw_out, tw_in])).buffer(0)
low = P(
    np.vstack(
        [
            arcI,
            sm([(-157.2, 53.4), (-159, 57), (-161.4, 60), (-165, 63.3), (-169, 65.9), (-172.4, 67), (-174.5, 65.2)]),
            sepL[:18][::-1],
        ]
    )
).buffer(0.05)
lineX = np.vstack(
    [sepL[::-1], sm([(-174.7, 55.6), (-174.4, 56)]), arcI, [(-157.2, 53.4), (-155.9, 52.3), (-155.5, 51.2)]]
)
TER = P(
    np.vstack(
        [
            [(-275, 42)],
            [(-110.5, 42)],
            [(-110.5, 49.2), (-125, 49.8), (-140, 48.7), (-150, 48.6), (-155.5, 51.2)],
            lineX[::-1],
            [(-190.9, 69.7), (-188, 73), (-187.9, 84), (-187.1, 85.2)],
            tw_out,
            [(-181.4, 103), (-181, 109), (-181, 118), (-275, 118)],
        ]
    )
).buffer(0)
mulch = P(
    [
        (-155.7, 52),
        (-150, 48.8),
        (-140, 48.6),
        (-125, 49.6),
        (-113.6, 49.4),
        (-110.6, 48),
        (-110.6, 44.4),
        (-190, 42.6),
        (-190, 48.3),
        (-178.4, 49.8),
        (-174.9, 53),
        (-172.7, 50.5),
        (-168.3, 48.6),
        (-163.3, 48.4),
        (-158.9, 50),
    ]
).buffer(0)
blue = P(
    np.vstack(
        [
            sm([(-196, 49.6), (-193.3, 48.8), (-186.7, 48.4), (-178.6, 49.9), (-176.2, 53)]),
            [(-176, 56), (-175.6, 62)],
            sm([(-176.4, 65), (-178.2, 67.2), (-181.7, 69.1), (-184, 70.6)]),
            [(-185.7, 72.2)],
            sm(
                [
                    (-185.7, 72.2),
                    (-185.9, 76.7),
                    (-185.3, 81.5),
                    (-185.7, 85.4),
                    (-187.5, 90.6),
                    (-191.5, 89.9),
                    (-195.8, 89.3),
                    (-199.1, 93.2),
                    (-198, 96.6),
                    (-195.6, 99.6),
                    (-195.1, 103.4),
                    (-196.2, 107.3),
                    (-198.6, 109.3),
                    (-203.8, 109.7),
                    (-211, 109.6),
                    (-215, 107.6),
                    (-219, 106.4),
                    (-227.4, 106),
                    (-232, 105.2),
                    (-234.6, 103.2),
                    (-238.3, 100.3),
                    (-241.8, 95.4),
                    (-244.2, 95.3),
                    (-248.6, 97.5),
                    (-253, 100),
                    (-258, 101.2),
                    (-262.5, 101.6),
                    (-267, 101.4),
                    (-270.2, 97),
                    (-270, 90),
                    (-270.3, 83.5),
                    (-272.2, 81.2),
                    (-274, 76),
                    (-274, 70),
                    (-271.7, 67.4),
                    (-265, 67.8),
                    (-258, 69),
                    (-252, 67.8),
                    (-245.5, 67.2),
                    (-243.4, 64.2),
                    (-240.6, 60),
                    (-236.9, 55),
                ]
            ),
            sm(
                [
                    (-236.4, 55.2),
                    (-234.6, 57.2),
                    (-231.2, 58.5),
                    (-228.3, 57),
                    (-227, 52.5),
                    (-225.2, 48.6),
                    (-222, 47.8),
                    (-210, 47.8),
                    (-207, 52.4),
                    (-206.3, 57.4),
                    (-203.4, 61.4),
                    (-200, 61),
                    (-199.3, 57.5),
                    (-200, 53.8),
                    (-198.3, 50.8),
                    (-196, 49.6),
                ]
            ),
        ]
    )
).buffer(0)
chips = P(
    sm(
        [
            (-240.2, 78.6),
            (-240.4, 73),
            (-236, 69),
            (-231.8, 67.2),
            (-227.2, 66.4),
            (-221.5, 65.9),
            (-216, 66.2),
            (-213.2, 67.1),
            (-210.6, 70.5),
            (-208.6, 74),
            (-206.9, 78),
            (-206.3, 81.4),
            (-206.4, 83.8),
            (-206.9, 86.9),
            (-209.9, 90.3),
            (-213.4, 93.9),
            (-215.6, 94.7),
            (-218, 94.2),
            (-223, 92.6),
            (-230, 90.6),
            (-233, 88.3),
            (-232.5, 85.6),
            (-229.5, 84.6),
            (-225, 84.6),
            (-222, 85.4),
            (-221.2, 82.2),
            (-224.5, 80.6),
            (-231.5, 80.4),
        ]
        + [(-240.2, 78.6)]
    )
).buffer(0)
swing = P(
    [
        (-274.5, 42.8),
        (-236.4, 42.9),
        (-236.4, 54.8),
        (-240.6, 60),
        (-243.4, 64.2),
        (-245.5, 67.2),
        (-252, 67.8),
        (-258, 69),
        (-265, 67.8),
        (-271.7, 67.4),
        (-274, 70),
        (-274.8, 70),
    ]
).buffer(0.02)
box = P([(-265.7, 102.1), (-257.6, 101.8), (-257.6, 109.7), (-265.5, 109.9)])
sandy = unary_union(
    [
        P(
            sm(
                [
                    (-267, 101.5),
                    (-258, 101.3),
                    (-251, 99.6),
                    (-246.5, 99.4),
                    (-244.5, 103),
                    (-246, 108),
                    (-252, 110.6),
                    (-262, 111.6),
                    (-267.3, 108),
                    (-267, 101.5),
                ]
            )
        ),
        P(sm([(-259.5, 88.2), (-254, 89.8), (-251, 95), (-253, 97.5), (-256, 96), (-259, 92), (-259.5, 88.2)])),
        P(sm([(-260.6, 74.4), (-256, 73), (-253.6, 76), (-255.6, 80), (-259.6, 80.2), (-260.6, 74.4)])),
    ]
).buffer(0)
pits = dict(
    q=sg.Point(-200.7, 69.8).buffer(2.1),
    p=P(
        sm(
            [
                (-201.6, 89.3),
                (-199.7, 87.2),
                (-197.7, 88.6),
                (-196.2, 89.3),
                (-197.4, 91.6),
                (-199.6, 92.6),
                (-201.6, 89.3),
            ]
        )
    ),
    n=P(
        sm(
            [
                (-189.6, 68.4),
                (-188.6, 66.9),
                (-186, 67.2),
                (-184.4, 68.8),
                (-184.2, 70.5),
                (-187.3, 70.1),
                (-189.6, 68.4),
            ]
        )
    ),
    m=P(sm([(-187.4, 89.4), (-187.1, 86.8), (-184.4, 86.7), (-183.2, 88), (-184.6, 89.7), (-187.4, 89.4)])),
    r=sg.box(-206.3, 43, -201.8, 48.6),
    s=sg.box(-224, 43, -219.9, 48.2),
    w=sg.Point(-245, 92.1).buffer(2.4),
    x=sg.Point(-246.4, 72.6).buffer(2.3),
)
entry = P([(-181, 109), (-181.4, 103), (-178.4, 100.8), (-175.6, 97.2), (-168, 101.5), (-168, 110.6)]).buffer(0)
# Bricks between the gate and the City's sidewalk line, which Walk draws a few feet out.
apron = P([(-181.4, 104), (-168, 104), (-168, 111.8), (-181.4, 112.8)]).difference(park)
soilbed = P(
    [
        (-123.4, 101),
        (-122.6, 97.6),
        (-119.6, 95.4),
        (-114.2, 93.2),
        (-114, 97),
        (-110.2, 101),
        (-115.6, 104.6),
        (-121.4, 106.5),
        (-121.6, 101.8),
    ]
).buffer(0)


def terrain():
    used = unary_union([sep, arc, tw])
    Z = lambda g: g.difference(used)

    def lay(name, mat, g, zf, src="photo"):
        nonlocal used
        g = g.intersection(park).difference(used)
        put(name, mat, src, ground(g, zf))
        used = unary_union([used, g])

    lay("tree pit", "chips", unary_union(list(pits.values())), lambda x, y: terr(x, y) + 0.03)
    lay("sandbox floor", "sand", box, lambda x, y: terr(x, y) - 0.04)
    lay("wood chips under the climber", "chips", chips, lambda x, y: terr(x, y) - 0.33)
    lay("wood chips under the swings", "chips", swing, lambda x, y: terr(x, y) - 0.1)
    lay("spilled sand", "sand", sandy, terr)
    lay("blue rubber surface", "blue", blue, terr)
    lay("blue rubber corner", "blue", low, court)
    lay("planting bed", "soil", soilbed, lambda x, y: court(x, y) + 0.05)
    lay(
        "mulch along the fence",
        "soil",
        mulch,
        lambda x, y: np.interp(y, [44, 51.5], [1.9, 1.0]) * 1.0
        + np.where(np.asarray(x) < -158, 0.45, 0) * (np.asarray(y) < 52),
    )

    def bricks(x, y):
        """From the court's edge down to Walk's sidewalk, 0.42 ft over the City's terrain there."""
        out = np.clip((np.asarray(y) - 103) / 9, 0, 1)
        return np.interp(x, [-181, -168], [1.9, 1.2]) * (1 - out) + np.interp(x, [-181, -168], [1.02, 0.93]) * out

    lay("brick entry", "brick", entry, bricks)
    put("brick entry", "brick", "photo", ground(apron, bricks, cell=2.0))
    rest = park.difference(used)
    lay("asphalt terrace", "asphalt", rest.intersection(TER), terr)
    lay("asphalt court", "asphalt", rest.difference(TER), court)
    # painted lines and chalk on the court
    L = lambda *p, w=0.17: sg.LineString(p).buffer(w / 2, cap_style=2)
    ln = [
        L((-167.4, 75), (-148.5, 57.4)),
        L((-166.4, 79.4), (-154, 90.6)),
        L((-134.6, 61.6), (-129, 67.4)),
        L((-121.8, 69.7), (-115.4, 74.4)),
        L((-122, 63.2), (-118, 63), (-118.2, 59.3)),
        L((-166.4, 88.6), (-162.4, 88.6), (-162.4, 97.6)),
    ]
    put("court line", "line", "photo", [prism(g, 0.6, lambda x, y: court(x, y) + 0.015) for g in ln])
    put(
        "chalk square",
        "chalk",
        "photo",
        [
            prism(g, 0.6, lambda x, y: court(x, y) + 0.012)
            for g in (
                sg.box(-165.6, 90.8, -162.8, 94.8),
                sg.box(-143.8, 98.3, -141.2, 101.2),
                sg.Point(-168.7, 77).buffer(1.45),
            )
        ],
    )
    put("round cover", "iron", "photo", prism(sg.Point(-168.7, 77).buffer(1.0), 0.6, lambda x, y: court(x, y) + 0.02))
    g = sg.Point(-164.9, 65.2).buffer(1.0)
    bars = (
        unary_union(
            [
                L(
                    (-164.9 + c * np.cos(a) - 3 * np.sin(a), 65.2 + c * np.sin(a) + 3 * np.cos(a)),
                    (-164.9 + c * np.cos(a) + 3 * np.sin(a), 65.2 + c * np.sin(a) - 3 * np.cos(a)),
                    w=0.09,
                )
                for a in (0.75, 0.75 + np.pi / 2)
                for c in np.arange(-1, 1, 0.25)
            ]
        )
        .intersection(g)
        .union(g.difference(g.buffer(-0.12)))
    )
    put("drain", "iron", "photo", prism(bars, 0.6, lambda x, y: court(x, y) + 0.03))
    put("drain pit", "fence", "photo", prism(g, 0.6, lambda x, y: court(x, y) + 0.008))


def stones(name, outer, inner, z0f, top, n, seed=1):
    """A row of rough granite blocks between two lines."""
    rs = np.random.default_rng(seed)
    O, I = sg.LineString(outer), sg.LineString(inner)
    a = [[], []]
    cut = np.cumsum(rs.uniform(0.8, 1.25, n))
    cut = np.r_[0, cut / cut[-1]]
    for k in range(n):
        s = np.linspace(cut[k] + 0.004, cut[k + 1] - 0.004, 4)
        q = P(
            [O.interpolate(t, normalized=True).coords[0] for t in s]
            + [I.interpolate(t, normalized=True).coords[0] for t in s[::-1]]
        ).buffer(-0.03)
        t = top + rs.uniform(-0.05, 0.05)
        if q.area < 0.05:
            continue
        q = q.buffer(-0.06).buffer(0.06)
        c = max(polys(q), key=lambda g: g.area)
        m = prism(c, 0.4, t - 0.1)
        a[k % 2] += [m, prism(c.buffer(-0.09), t - 0.12, t)]
    put(name, "granite", "photo", a[0])
    put(name + " (darker)", "granite2", "photo", a[1])


def walls():
    stones("granite wall", sepL, sepR[::-1], court, 2.62, 11, 2)
    stones("granite wall arc", arcO[::-1], arcI, court, 2.6, 13, 3)
    stones("granite table wall", tw_out, tw_in[::-1], court, 2.62, 12, 4)
    stones(
        "granite edge",
        sm([(-124, 102.6), (-124, 100), (-123, 97.4), (-120.4, 95.2), (-117.4, 93.6), (-114.6, 92.6)]),
        sm([(-122, 102.4), (-122.2, 100.6), (-121.2, 98.6), (-119, 97), (-116.4, 95.6), (-114.2, 94.8)]),
        court,
        1.6,
        7,
        5,
    )
    put(
        "loose stone",
        "granite",
        "photo",
        [
            fix(prism(shapely.affinity.rotate(sg.box(a - 1.1, b - 0.5, a + 1.1, b + 0.5), r), 0.8, 1.75))
            for a, b, r in ((-118.6, 46.6, 25), (-117.2, 47.6, 65))
        ],
    )
    # timber edge of the sandbox
    q = np.array(box.exterior.coords)
    put("sandbox edge", "edge", "photo", [bar((*a, 2.44), (*b, 2.44), 0.42, 0.34) for a, b in zip(q, q[1:])])


cz = lambda x, y: float(court(x, y))


def fences():
    tf = [(-181.3, 109), (-182.3, 103), (-179.9, 99.9), (-177.3, 96.4), (-175.7, 91.8), (-177.9, 87.2), (-183.2, 87.2)]
    pickets("table fence", tf, lambda x, y: 2.45, 4.3)
    curbs = [
        [
            (-168, 110.6),
            (-150, 109.5),
            (-149.6, 105),
            (-144.6, 104.8),
            (-144.6, 109.2),
            (-127, 108.1),
            (-126.7, 102.2),
            (-121.6, 101.8),
            (-121.6, 106.4),
            (-115.6, 104.6),
            (-110.2, 101),
            (-113.9, 97),
            (-114.4, 92.6),
        ],
        [
            (-114, 79),
            (-113.8, 73.8),
            (-110.8, 73.6),
            (-110.8, 59.2),
            (-113.8, 57.8),
            (-113.8, 53.6),
            (-110.8, 53.6),
            (-110.7, 45.6),
        ],
    ]
    for k, c in enumerate(curbs):
        put(
            f"concrete curb {k+1}",
            "concrete",
            "photo",
            prism(
                sg.LineString(c).buffer(0.45, join_style=2, cap_style=2), 0.3, lambda x, y: np.full(np.shape(x), 1.42)
            ),
        )
        pickets(f"street fence {k+1}", c, lambda x, y: 1.42, 4.75)
    put(
        "table fence curb",
        "concrete",
        "photo",
        prism(sg.LineString([(-181.6, 103.2), (-181.2, 109)]).buffer(0.5, cap_style=2), 1, 2.62),
    )
    pickets("Oxford St fence", [(-271.2, 115), (-194, 109.4), (-181.3, 109)], lambda x, y: 2.45, 4.4, src="record")
    pickets("gate leaf", [(-114, 79.2), (-112.2, 86.4)], cz, 5.2, base=0.6, posts=9)
    pickets("gate leaf 2", [(-114.6, 94.4), (-114.2, 91.6)], cz, 5.6, posts=9)
    pickets("entry side fence", [(-168, 110.6), (-168, 103)], lambda x, y: 1.4, 4.7)
    pickets(
        "corner enclosure by the swings",
        [(-270.9, 42.6), (-270.9, 46.6), (-274.4, 46.6)],
        lambda x, y: 2.3,
        3.4,
        posts=9,
    )
    # lattice on a green chain-link frame
    x0, x1, y0, z0, h = -203.2, -110.9, 44.4, 1.55, 10.6
    n = 12
    xs = np.linspace(x0, x1, n + 1)
    Y = lambda x: 42.9 + (x + 203.2) / 92.3 * 1.6
    zb = lambda x: np.interp(x, [-203, -175, -120], [2.4, 2.2, 1.4])
    top = lambda x: np.interp(x, [-203, -120], [12.9, 12.1])
    put(
        "lattice fence frame",
        "green",
        "photo",
        [cyl(x, Y(x) + 0.12, zb(x) - 0.3, top(x) + 0.1, 0.14, 10) for x in xs]
        + [
            tube(
                (a, Y(a) + 0.12, zb(a) + (top(a) - zb(a)) * e), (b, Y(b) + 0.12, zb(b) + (top(b) - zb(b)) * e), 0.09, 8
            )
            for a, b in zip(xs, xs[1:])
            for e in (0.02, 0.26, 0.42, 0.72, 0.995)
        ],
    )
    MESH.append(
        (
            "white lattice",
            "lattice",
            (x0, Y(x0), zb(x0) + 0.1),
            (x1, Y(x1), zb(x1) + 0.1),
            float(top(x0) - zb(x0) - 0.1),
        )
    )
    mesh_fence(
        "back chain-link fence",
        [(-274.5, 42.3), (-236, 42.6), (-203.4, 42.9)],
        lambda x, y: 2.3,
        6.0,
        "fence",
        rails=(0.5, 1),
    )
    mesh_fence(
        "west chain-link fence",
        [(-274.5, 42.3), (-271.2, 115)],
        lambda x, y: 2.4,
        6.6,
        "fence",
        rails=(0.5, 1),
        src="record",
    )
    mesh_fence(
        "low chain-link divider",
        [
            (-236.4, 54.9),
            (-239.4, 60),
            (-242, 65),
            (-244.2, 71),
            (-245.3, 77),
            (-245.3, 83),
            (-243.9, 89),
            (-241.3, 95.2),
            (-238, 100),
            (-234, 103.1),
        ],
        lambda x, y: 2.42,
        3.15,
        "fence",
        rails=(0.03, 1),
    )
    rs = np.random.default_rng(7)
    w = []
    for x in np.arange(-272.5, -237, 0.5):
        w.append(prism(sg.box(x + 0.02, 40.6, x + 0.47, 40.68), 2.1, 7.3 + rs.uniform(-0.12, 0.12)))
    put("wood fence behind the swings", "wood", "photo", w)
    v = []
    for x in rs.uniform(-263, -237.5, 70):
        q = V(x, 42.4 + rs.normal() * 0.15, 8.1 + rs.normal() * 0.45)
        d = V(rs.normal(), rs.normal() * 0.2, rs.normal() * 0.45)
        d /= np.linalg.norm(d)
        for _ in range(3):
            e = q + d * rs.uniform(0.6, 1.2)
            v.append(bar(q, e, 0.05))
            q = e
            d = d + V(rs.normal() * 0.4, rs.normal() * 0.15, rs.normal() * 0.4)
            d /= np.linalg.norm(d)
    put("dry vines on the back fence", "vine", "photo", v)


def build():
    terrain()
    walls()
    fences()
