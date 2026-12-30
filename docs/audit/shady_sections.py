"""Local sections at 178 Coolidge Hill. Elevations in NAVD88 feet."""
import json
from pathlib import Path

import numpy as np

FOLDER = Path(__file__).resolve().parents[2] / "viewer/civic/shady"


def wall(name):
    return json.loads((FOLDER / f"{name}-roof.json").read_text())["wall"]


SECTIONS = {
    6185: (wall("second"),
           {"west stack": (-34, -33, -26, -19), "upper ridge": (15.6, -37, 16.7, -20),
            "long ridge": (-24, -25.44, -2, -24.61), "porch": (10.5, -47.9, 14, -45),
            "ramp head": (7, -47.7, 9, -44), "middle": (-1, -47.7, 1, -44),
            "foot": (-11, -47.7, -9, -44), "stair top": (13, -49, 20, -48),
            "stair toe": (13, -52, 20, -51), "path": (13, -54, 20, -53),
            "south west": (-10, -7.92, -2, -7.21), "south east": (34, -7.92, 41, -7.21)}),
    6195: (wall("beehive"),
           {"east door": (95, -57, 104, -51), "east walk": (96, -99, 104, -84),
            "west door": (17, -56, 27, -51), "west walk": (17, -84, 27, -73),
            "ridge": (5, -37.4, 58, -36.3), "upper light": (86, -32.4, 92, -29.5),
            "west skylight": (5.2, -46, 14.7, -41.4), "east skylight": (105, -46, 114.4, -41.4),
            "service box": (101, 2.5, 112, 9.5), "duct": (118, 1, 120.5, 8),
            "yard screen": (97, 15.5, 121.5, 16.6)}),
    6216: (wall("seventh"),
           {"field landing": (-28.6, -3.2, -25.9, 1.6), "field stair": (-34, -3, -33.2, 1.5),
            "west landing": (-37, -31, -34, -27), "west stair": (-42.4, -31, -41.2, -27),
            "roof light": (3, -11, 12, -2), "court": (19, -44, 32, -41),
            "old stair": (18, 7, 31, 12)}),
    6269: (wall("beginners"),
           {"east eave": (46, -39, 48, -1), "north landing": (-8, -42, -1, -40),
            "north approach": (-8, -50, -1, -46), "north path": (-8, -57, -1, -55),
            "south landing": (-10, 0, -2, 3), "south step": (-10, 4, -2, 5),
            "south path": (-10, 7, -2, 10), "cupola": (18, -24, 26, -17),
            "west ridge": (-44, -21, -28, -19.7), "skylight": (-25, -23, -15, -18),
            "web top": (-39, -86, -36, -84), "web sling": (-42, -89, -33, -80),
            "web rail": (-42, -89, -33, -80), "web shoulder": (-47, -94, -28, -75)}),
    6361: (wall("eighth"),
           {"canopy": (1, .25, 16, 4.1), "deck": (1, 4.5, 16, 7), "lip": (2, 13, 16, 15),
            "court": (2, 18, 16, 25), "stack": (36.48, -24.4, 40.83, -19.85)}),
    6380: (wall("flex"),
           {"landing": (2.4, 0, 7, 7.9), "foot": (11.7, 3, 14, 8),
            "upper tread": (37, 13.25, 50, 13.93), "field": (37, 17, 50, 20),
            "under porch": (-80, -36, -76, -14), "light": (9, -23.7, 24, -17.8)}),
    6443: (wall("classroom"),
           {"ramp foot": (2.2, .25, 5.3, 3.5), "ramp middle": (18, .25, 22, 3.5),
            "ramp top": (34, .25, 37, 3.5), "landing": (38, -.5, 55, 3.5),
            "stairs": (42, 5, 48, 6), "path": (42, 8, 48, 12),
            "west cap": (14.5, -14.5, 20.5, -13), "middle cap": (36, -14.5, 51.7, -13),
            "east cap": (67, -14.5, 72, -13)}),
    6458: (wall("kindergarten"),
           {"approach": (7.5, -61, 10, -58.5), "ramp foot": (10, -58.5, 12.5, -56),
            "ramp middle": (15, -53.5, 17.5, -51), "ramp head": (20, -48.5, 22, -46),
            "landing": (24, -48, 33, -43), "walk": (32, -51, 35, -43),
            "west step": (.05, -41, 1.35, -37.7), "west ground": (-3, -41, -.5, -37.7),
            "porch roof": (9, -42, 27, -41),
            "west door": (-9, -7, -4, -5), "east door": (38, -7, 43, -5),
            "gable": (16.75, -34, 17.95, -6), "monitor": (-21, -23.4, -2, -22.4)}),
    6592: (wall("green"),
           {"west steps": (5.5, .3, 9.2, 2.2), "assembly landing": (34, .75, 38, 3),
            "east steps": (65.8, 1, 69.1, 2.8), "lower walk": (33, 8, 38, 12.5),
            "side landing": (113, -30.9, 115.8, -28.4), "side ramp": (113, -37, 115.8, -33),
            "ramp foot": (113, -43.3, 115.8, -40),
            "hall ridge": (8, -20, 60, -18.8), "north ridge": (2.3, -55, 4.5, -37),
            "skylight": (91, -20.4, 98.3, -18.1)}),
    6421: (wall("fifth"),
           {"south ridge": (17, -7.95, 26, -6.82), "light": (14, -3.62, 29, -2.95),
            "eave": (14, -2.38, 29, -1.14), "north light": (13, -28.1, 27, -26.98),
            "head": (25, -49, 28, -45.1), "mid": (32.5, -49.35, 36.5, -45.45),
            "toe": (43.5, -49.5, 47, -44.43), "walk": (43.5, -53.5, 47, -50),
            "west step": (-8.88, -15.79, -5.1, -13.7), "west path": (-9, -9.8, -5, -6),
            "east step": (46, -15.3, 50, -13.38), "east path": (46, -10, 50, -6)}),
    6453: (wall("music"),
           {"ridge": (25, -21.67, 65, -20.53), "west eave": (15, -4.1, 58, -2.66),
            "stack": (15.7, -19.1, 19.3, -14.8), "west passage": (34, .5, 58, 7.4),
            "south deck": (84.2, -18, 102.3, -4), "northwalk": (-10, -28, -2, -9)}),
    6300: (wall("studio"),
           {"ridge": (12, -15.7, 97, -14.35), "east glass": (10.2, -13.39, 30.1, -8.75),
            "west glass": (69.1, -13.39, 89.48, -8.75), "planks": (20.5, 1.2, 70.6, 6.81),
            "stone": (30.2, 11, 72.4, 34.5), "drain": (42, 17.4, 50.6, 22.1),
            "bridge head": (-6, 23, 1.27, 26.82), "bridge mid": (-35, 23, -27, 27.31)}),
    6629: (wall("third"),
           {"west ridge": (0, -14.65, 23, -13.57), "east ridge": (-47.6, -61, -46.55, -24),
            "former box": (-26.5, 2.25, -20.5, 8.5), "west porch": (40, -16.5, 43, -12.5),
            "deck": (2, 3, 14, 20), "head": (-7, 23, -4, 28.7), "mid": (-15, 23, -12, 28.7),
            "toe": (-23, 23, -20, 28.7), "bow": (23.5, 14, 25, 20),
            "yardarm": (5, 15, 9, 21), "hood": (-55, 27, -29, 34),
            "court": (-14, -42, -7, -37.5), "side": (-30, -46, -27, -42)}),
    6489: (wall("fourth"),
           {"east ridge": (-43, -19, -38, -17.75), "central ridge": (-22, -18.7, -8, -17.6),
            "west ridge": (8, -18.6, 14, -17.3), "porch": (-19, 3.5, -11.5, 6.7),
            "ramp head": (-24, 2.1, -20, 5.8), "ramp mid": (-29, 2, -26, 5.7),
            "ramp toe": (-37, 1.7, -32, 5.7), "rear deck": (-49, -32, -37, -28.25),
            "rear walk": (-49, -45, -37, -40)}),
    6551: (wall("admissions"),
           {"front lawn": (12, -2, 21, .5), "east door": (23.5, -24, 27.5, -18.3),
            "turn": (29.6, -24, 33.8, -18.6), "walk": (37.5, -24, 42, -18.5),
            "return": (29.6, -32.8, 33.8, -26), "roof light": (.4, -19, 7, -13.2),
            "rear flat": (-5, -47, 6, -36)}),
    6445: (wall("sixth"),
           {"hood": (1, -2, 15, 1), "door": (3, 3, 14, 8), "deck": (17, -53, 28, -49),
            "well": (24, -11, 38, 0), "stairs": (39, -55, 45, -49)}),
}


def yellowwood(s, t, z, cls):
    """Verify the single tree in the Arts Court independently of the street inventory."""
    inside = (s > 27) & (t > 8) & (s < 61) & (t < 39)
    crown = inside & (cls >= 3) & (cls <= 5) & (z > 9) & (z < 36)
    low = crown & (z < 15.5)
    assert crown.sum() == 180 and low.sum() == 6
    X, Y, u, v = wall("studio")
    a, b = X+s*u+t*v, Y+s*v-t*u
    x, y = round(np.median(a[low]), 1), round(np.median(b[low]), 1)
    assert (x, y) == (-7194.1, -2343.3)
    # Use the median stone level on this small, nearly flat court.
    # As in tree-models/extra.py, eight reaches and six vertical
    # slices describe the canopy. Diameter is an illustration.
    dx, dy, h = a[crown]-x, b[crown]-y, z[crown]-7.71
    r = np.hypot(dx, dy)
    sector = ((np.arctan2(dy, dx)*4/np.pi + .5)//1) % 8
    reach = [np.percentile(r[sector == k], 92) for k in range(8)]
    top, bottom = np.percentile(h, [99.5, 8])
    bins = np.linspace(bottom, top, 7)
    slices = [r[(h >= l) & (h <= u)] for l, u in zip(bins, bins[1:])]
    wide = np.array([np.percentile(q, 85) if len(q) > 5 else 0 for q in slices])
    profile = [top, bottom, *(2*p for p in reach), *(20*wide/wide.max())]
    assert np.rint(profile).tolist() == [23, 9, 17, 19, 21, 22, 18, 24, 20, 24, 13, 19, 20, 19, 16, 16]


def check(i, s, t, z, roof, base, cls, footprint):
    from shady_roofs import (sixth, seventh, eighth, flex, classroom, admissions, green,
                             beehive, beginners, kindergarten, second, third, fourth, fifth, arts)
    studies = {6185: second, 6195: beehive, 6216: seventh, 6269: beginners, 6361: eighth, 6380: flex,
               6443: classroom, 6445: sixth, 6458: kindergarten, 6592: green}
    if i == 6421:
        # Below the canopy near the projecting hip. The stem is
        # estimated from the lower branches, excluding the hedge.
        plant = (cls >= 3) & (cls <= 5)
        strip = (s > -36.5) & (s < -22.21)
        low = (plant & strip & (t > -41.3) & (t < -35.97)
               & (z > base + 6) & (z < base + 14))
        assert low.sum() == 9
        x, y, u, v = wall("fifth")
        a, b = np.median(s[low]), np.median(t[low])
        assert (round((x + u*a + v*b)*10), round((y + v*a - u*b)*10)) == (-68111, -22972)
        over = plant & strip & (t >= -35.97) & (t < -17.25) & (z > base + 6)
        assert over.sum() == 212 and z[over].min() > base + 21
        return fifth(s, t, z, roof, footprint)
    if i == 6300:
        yellowwood(s, t, z, cls)
    if i in (6300, 6453):
        return arts(i, s, t, z, roof, footprint)
    if i == 6629:
        return third(s, t, z, roof, footprint)
    if i == 6489:
        return fourth(s, t, z, roof, footprint)
    if i == 6551:
        return admissions(s, t, z, roof, cls)
    studies[i](s, t, z, roof)
    if i == 6185:
        # A flue at this spot in the west view. The three high
        # returns are vegetation class and excluded from the roof fit.
        high = (s > -34) & (s < -26) & (t > -33) & (t < -19) & (z > 25.28)
        assert high.sum() == 3 and (cls[high] == 5).all()
    if i == 6443:
        # Inside the planting strip west of 505. Estimate the location of
        # the lower branches independently of the 2024 crown center.
        low = ((s > -10) & (s < -2) & (t > -26) & (t < -7)
               & (cls == 4) & (z > base + 5.1) & (z < base + 13))
        assert low.sum() == 4
        x, y, u, v = wall("classroom")
        a, b = np.median(s[low]), np.median(t[low])
        assert (round((x + u*a + v*b)*10), round((y + v*a - u*b)*10)) == (-69727, -22902)


def samples(i, name, z, base, roof):
    """Separate the low returns under each porch from its roof."""
    if i == 6185:
        if name == "west stack":
            sample = z > 25.28
        elif name.endswith("ridge"):
            sample = roof
        else:
            sample = (z > 5.9) & (z < 9.16)
    elif i == 6195:
        if name == "yard screen":
            sample = (z > 12.8) & (z < 14)
        elif name in ("service box", "duct"):
            sample = (z > 10) & (z < 15)
        else:
            sample = (z > 3) & (z < 8) if name.endswith(("door", "walk")) else roof
    elif i == 6216:
        sample = roof if name == "roof light" else (z > 3) & (z < 10)
    elif i == 6269:
        # Isolate the three levels of the steel frame from the ropes
        # below and the path under the low eaves from the roof above.
        if name in ("west ridge", "skylight", "cupola"):
            sample = (roof & (z > 43)) if name == "cupola" else roof
        else:
            low, high = {"east eave": (15, 16.25), "web top": (26, 28),
                         "web sling": (17, 18.6), "web rail": (21, 22.2),
                         "web shoulder": (12, 13.1)}.get(name, (4, 9))
            sample = (z > low) & (z < high)
    elif i == 6361:
        if name == "canopy":
            sample = (z > 18) & (z < 21)
        elif name == "stack":
            sample = roof
        else:
            sample = (z > 7) & (z < 10.5)
    elif i == 6380:
        sample = roof if name == "light" else (z > 3) & (z < 10.5)
    elif i == 6443:
        sample = roof if name.endswith("cap") else (z > 8) & (z < 13)
    elif i == 6458:
        if name == "porch roof":
            sample = (z > 17) & (z < 20)
        elif name in ("gable", "monitor"):
            sample = roof
        else:
            sample = (z > 6.5) & (z < 9.73)
    elif i == 6592:
        sample = roof if name.endswith("ridge") or name == "skylight" else (z > 10) & (z < 15)
    elif i == 6421:
        sample = roof if name in ("south ridge", "light", "eave", "north light") else abs(z - base) < 3
    elif i in (6300, 6453):
        if name == "stack":
            sample = roof & (z > base + 31)
        elif name.endswith("glass") or name in ("ridge", "west eave"):
            sample = roof
        else:
            sample = (z > 6.35) & (z < 8.95)
    elif i == 6629:
        if name.endswith("ridge") or name == "former box":
            sample = roof
        else:
            low, high = {"west porch": (10, 14), "hood": (7, 11), "yardarm": (14, 16),
                         "bow": (4.4, 7.5)}.get(name, (-2, 3))
            sample = (z > base + low) & (z < base + high)
    elif i == 6489:
        sample = roof if name.endswith("ridge") else abs(z - base) < 3
    elif i == 6551:
        sample = roof if name in ("roof light", "rear flat") else (z > 9) & (z < 14)
    elif i == 6445:
        # Keep the ground returns below the overhangs. The
        # walk behind this wing meets the floor above.
        sample = {"hood": (z > base + 9) & (z < base + 13),
                  "door": abs(z - base) < 2, "well": z < base + 1,
                  "deck": (z > base + 4) & (z < base + 9),
                  "stairs": z < base + 3}[name]
    else:
        raise KeyError(i)
    return sample
