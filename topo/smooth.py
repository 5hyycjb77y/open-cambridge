"""The smooth warp that scans.py and other_scans.py both use to fit a map to street corners."""
import numpy as np


def smooth(at, values, damping):
    """A smooth surface through the values at some points (a spline with a linear kernel).

    at: positions in metres, one row each. values: one row for each position.
    More damping lets the surface miss the points a little, so one bad corner bends it less.
    Returns a function from positions to values.
    """
    at = np.asarray(at) / 1000
    n, center = len(at), at.mean(0)

    def terms(p):
        return np.c_[-np.linalg.norm(p[:, None] - at[None], axis=2), np.ones(len(p)), p - center]

    known = terms(at)
    flat = known[:, n:]
    known[:, :n] += damping * np.eye(n)
    weights = np.linalg.solve(np.vstack([known, np.c_[flat.T, np.zeros((3, 3))]]), np.vstack([values, np.zeros((3, 2))]))
    return lambda p: terms(np.asarray(p) / 1000) @ weights
