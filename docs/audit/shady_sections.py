"""Local sections at 178 Coolidge Hill. Elevations in NAVD88 feet."""
import json
from pathlib import Path

FOLDER = Path(__file__).resolve().parents[2] / "viewer/civic/shady"


def wall(name):
    return json.loads((FOLDER / f"{name}-roof.json").read_text())["wall"]


SECTIONS = {
    6216: (wall("seventh"),
           {"field landing": (-28.6, -3.2, -25.9, 1.6), "field stair": (-34, -3, -33.2, 1.5),
            "west landing": (-37, -31, -34, -27), "west stair": (-42.4, -31, -41.2, -27),
            "roof light": (3, -11, 12, -2), "court": (19, -44, 32, -41),
            "old stair": (18, 7, 31, 12)}),
    6361: (wall("eighth"),
           {"canopy": (1, .25, 16, 4.1), "deck": (1, 4.5, 16, 7), "lip": (2, 13, 16, 15),
            "court": (2, 18, 16, 25), "stack": (36.48, -24.4, 40.83, -19.85)}),
    6380: (wall("flex"),
           {"landing": (2.4, 0, 7, 7.9), "foot": (11.7, 3, 14, 8),
            "upper tread": (37, 13.25, 50, 13.93), "field": (37, 17, 50, 20),
            "under porch": (-80, -36, -76, -14), "light": (9, -23.7, 24, -17.8)}),
    6445: (wall("sixth"),
           {"hood": (1, -2, 15, 1), "door": (3, 3, 14, 8), "deck": (17, -53, 28, -49),
            "well": (24, -11, 38, 0), "stairs": (39, -55, 45, -49)}),
}


def check(i, s, t, z, roof):
    from shady_roofs import sixth, seventh, eighth, flex
    studies = {6216: seventh, 6361: eighth, 6380: flex, 6445: sixth}
    studies[i](s, t, z, roof)


def samples(i, name, z, base, roof):
    """Separate the low returns under each porch from its roof."""
    if i == 6216:
        sample = roof if name == "roof light" else (z > 3) & (z < 10)
    elif i == 6361:
        if name == "canopy":
            sample = (z > 18) & (z < 21)
        elif name == "stack":
            sample = roof
        else:
            sample = (z > 7) & (z < 10.5)
    elif i == 6380:
        sample = roof if name == "light" else (z > 3) & (z < 10.5)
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
