"""Check the roof, stairs and four porch shafts at Elm and Russell."""
import sys

import numpy as np

from roof_sections import ROOT, city_mesh, plane, section

WALL = [-2421.7878, 5674.0151, -.6765, .7364]
SECTION = ROOT / "viewer/civic/elm-section.json"


def approach(x, z, h):
    # Fit a common line of equally spaced round shafts. Only fragments
    # of each circumference are visible, especially for the inner pair.
    mask = (h > 9) & (h < 21) & (z > -5.5) & (z < 0) & (x > -.9) & (x < 30.2)
    i = np.rint(x[mask] / 9)
    params = np.array([1., 8.87, -1.4, .73])
    for _ in range(40):
        start, pitch, depth, radius = params
        a, b = x[mask] - start - i * pitch, z[mask] - depth
        d = np.hypot(a, b)
        err = d - radius
        weights = (1 + (err / .09) ** 2) ** (-.25)
        design = np.c_[a / d, i * a / d, b / d, np.ones(len(i))]
        params += np.linalg.lstsq(design * weights[:, None], err * weights, rcond=None)[0]
    flight = (x > 4.5) & (x < 24.5) & (z > -2.5) & (z < 8.13) & (h > -1.2) & (h < 8)
    _, slope, y = plane(x, z, h, flight)
    print(f"12861 shafts, {mask.sum()} returns, first centre {start:.3f} ft, "
          f"spacing {pitch:.3f} ft, depth {depth:.3f} ft, radius {radius:.3f} ft, "
          f"median radial residual {np.median(abs(err)):.3f} ft", file=sys.stderr)
    print(f"12861 stair run, {flight.sum()} returns, slope {slope:.3f}, "
          f"height at porch face {y:.3f} ft", file=sys.stderr)


def check(x, z, h, roof, write=False):
    approach(x, z, h)
    x, z, h = x[roof], z[roof], h[roof]
    held = (-z % 6) < 2

    def fit(a, b, c, d):
        return plane(x, z, h, ~held & (x > a) & (x < b) & (z > c) & (z < d))

    porch = fit(1, 13, -6.45, 0), fit(15, 27.6, -6.45, 0)
    nave = fit(-3, 12, -60, -22), fit(16, 34, -60, -22)
    top = fit(9.6, 19.7, -18.4, -9)
    old, faces = city_mesh(12861, WALL)
    new = old.copy()
    # A ridge can slide along its wall. Where interrupted by the belfry,
    # the intersections must stay exactly on the two return walls.
    ridge = {12: (10, 11), 19: (21, 20), 24: (23, 26), 27: (16, 14), 28: (6, 0), 29: (4, 1)}
    for i, (u, v, level) in enumerate(old):
        if level < .5:
            continue
        left, right = porch if i in (10, 11, 12, 14, 16, 27) else nave
        if i in ridge:
            j, k = ridge[i]
            a, b, c = left - right
            start, span = old[j, :2], old[k, :2] - old[j, :2]
            u, v = start - span * ((start @ [a, b] + c) / (span @ [a, b]))
        face = top if i in (2, 3, 5, 7) else left if u < 14.65 else right
        new[i] = [u, v, face @ [u, v, 1]]
    section(12861, SECTION, WALL, old, faces, new, x, z, h, held, write)
