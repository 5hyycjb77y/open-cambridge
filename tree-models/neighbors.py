"""How each tree's neighbours limit it: crowns meet with a gap, and shade each other."""
import numpy as np
from scipy.spatial import cKDTree

SECTORS = 8
GAP = 1.0  # feet left between touching crowns, which wear each other back in the wind
ANGLES = np.arange(SECTORS) * 2 * np.pi / SECTORS


def toward(reach, angle):
    """Reach in one direction, between the eight measured or estimated ones."""
    s = (angle / (2 * np.pi)) % 1 * SECTORS
    j = int(s) % SECTORS
    return reach[j] + (reach[(j + 1) % SECTORS] - reach[j]) * (s - int(s))


def crowding(trees):
    """trees: dicts with e, n, height, base, reach (8 values, feet) and measured.

    Returns {index: (caps, tops)} for crowded trees. caps limit the crown's reach in
    each direction. tops hold the height of a touching neighbour on that side, or 0.
    """
    points = np.array([(t["e"], t["n"]) for t in trees])
    index = cKDTree(points)
    widest = np.array([max(t["reach"]) for t in trees])
    out = {}
    for i, t in enumerate(trees):
        reach = np.asarray(t["reach"], float)
        caps, tops = reach.copy(), np.zeros(SECTORS)
        for j in index.query_ball_point(points[i], widest[i] + widest.max() + 3):
            o = trees[j]
            apart = float(np.hypot(*(points[j] - points[i])))
            # Records closer than this are doubles or stems of one tree.
            if i == j or apart < 3 or apart > widest[i] + widest[j] + 3:
                continue
            # A crown wholly above or below this one does not meet it.
            if o["base"] >= t["height"] or t["base"] >= o["height"]:
                continue
            angle = float(np.arctan2(*(points[j] - points[i])[::-1]))
            mine, theirs = toward(reach, angle), toward(o["reach"], angle + np.pi)
            facing = np.cos(ANGLES - angle)
            if mine + theirs > apart - GAP and not (t["measured"] and not o["measured"]):
                # A lidar crown is real, so an estimated one gives way to it.
                edge = apart - theirs if o["measured"] and not t["measured"] else apart * mine / (mine + theirs)
                edge = max(edge - GAP / 2, 0.35 * mine)
                # Lidar has already seen the sides of a measured crown.
                for k in np.flatnonzero(facing > (0.85 if t["measured"] else 0.25)):
                    caps[k] = min(caps[k], edge / facing[k])
            if mine + theirs > apart - 3:
                tops[facing > 0.7] = np.maximum(tops[facing > 0.7], o["height"])
        if tops.any() or (caps < reach).any():
            out[i] = np.maximum(caps, 1), tops
    return out
