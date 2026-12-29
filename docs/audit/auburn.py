"""Mount Auburn Hospital. Fit separate wings in a single 2010 City solid."""
import sys

import numpy as np

from section_distance import distance
from roof_sections import ROOT, city_mesh, section

WALL = [-6076.3657, -1281.3016, -.9968, .0805]
BASE = 12.0452
FILE = ROOT / "viewer/civic/auburn-roof.json"


def deck_panels(new, faces, take, stations, levels, remove, add):
    """Cut the East Garage on its two shallow valleys and middle crown.

    Keep each original edge, using the same new points wherever two
    triangles meet. On the three adjoining walls, fan to the foot of
    the uncut triangle so the wall and roof still share every edge.
    """
    ids = np.flatnonzero(take)
    new[ids, 2] = np.interp(new[ids, 1], stations, levels)
    points, edges = list(new), {}

    def edge(a, b):
        low, high = sorted((a, b), key=lambda k: new[k, 1])
        key = (low, high)
        if key not in edges:
            left, right = new[low, 1], new[high, 1]
            edges[key] = []
            for station, level in zip(stations[1:-1], levels[1:-1]):
                if left < station < right:
                    edges[key].append(len(points))
                    x = np.interp(station, [left, right], new[[low, high], 0])
                    points.append([x, station, level])
        return edges[key] if a == low else edges[key][::-1]

    def fan(ring):
        for i, j in zip(ring[1:], ring[2:]):
            add.append([ring[0], i, j])

    for index in np.flatnonzero(take[faces].sum(axis=1) >= 2):
        tri = faces[index].tolist()
        remove.append(int(index))
        if not all(take[tri]):
            k = next(j for j, i in enumerate(tri) if not take[i])
            foot, a, b = tri[k:] + tri[:k]
            fan([foot, a, *edge(a, b), b])
            continue
        rim = []
        for a, b in zip(tri, tri[1:] + tri[:1]):
            rim.extend([a, *edge(a, b)])
        cuts = [-np.inf, *stations[1:-1], np.inf]
        for low, high in zip(cuts, cuts[1:]):
            fan([i for i in rim if low <= points[i][1] <= high])
    return np.array(points)


def check(s, t, height, roof, cls, write=False):
    old, faces = city_mesh(7688, WALL)
    assert old.shape == (1121, 3) and faces.shape == (1745, 3)
    new = old.copy()
    levels = height - BASE
    x, z, h = s[roof], t[roof], levels[roof]
    held = x % 6 < 2

    # Work in feet from the high-street corner of the West Garage,
    # looking at it from Mount Auburn St. Two feet in every six are
    # reserved for comparison, including on the two oblique buildings.
    def sample(u, v, left, right, back, front, low, high, minimum):
        keep = (~held & (u > left) & (u < right) & (v > back) & (v < front)
                & (h > low) & (h < high))
        values = h[keep]
        assert len(values) >= minimum
        return np.median(values)

    def tier(key, left, right, back, front, minimum, extra=()):
        # Keep only the near-level echoes, avoiding cars, equipment
        # and sides of taller wings within each training rectangle.
        level = sample(x, z, left, right, back, front, key-1.9, key+1.9, minimum)
        on = abs(old[:, 2] - key) < .01
        new[on, 2] = level
        if extra:
            new[list(extra), 2] += level - old[on, 2][0]
        return level

    # Stanton. Glass canopy, stepped ward roof, penthouse and rear link.
    tier(33.92, -136, -20, -80, -68, 1150)
    tier(82.82, -122, -25, -103, -86, 1800)
    tier(97.82, -85, 5, -119, -110, 900)
    tier(109.37, -95, -17, -180, -129, 4400)
    tier(34.37, -90, -55, -223, -191, 1100)

    # Medical offices, high north and river ends, and central well.
    tier(68.27, -395, -250, -52, 13, 10400)
    tier(70.22, -411, -257, 17.9, 19, 170)
    tier(122.12, -246, -171, -214, -174, 2200)
    tier(122.27, -230, -167, -46, -27, 1200)
    tier(109.07, -232, -165, -160, -56, 2600)

    # West Garage landings. Keep the ramp breaks. On the other side
    # of campus use the parking surface only as far as the low head
    # of the deck, preserving the small drop to the access ramp.
    tier(35.87, 198, 226, -122, -5, 3300)
    tier(39.92, 2, 30, -122, -76, 550)
    stations = [-227, -164, -140, -112, -61]
    deck = [sample(x, z, -415, -285, k-5, k+5, 14, 16, 275) for k in stations]
    parking = (abs(old[:, 2] - 16.26) < .01) & (old[:, 1] > -231)
    new[9, 2] += deck[-1] - old[11, 2]
    # The broad first level at the river has two close but distinct
    # edges. Preserve the height of the little step between them.
    base = tier(15.32, -25, 0, -300, -270, 650)
    new[abs(old[:, 2] - 15.46) < .01, 2] += base - old[762, 2]
    river = tier(65.27, -282, -180, -359, -225, 3200)

    def axes(i, j):
        origin = old[i, :2]
        delta = old[j, :2] - origin
        length = np.linalg.norm(delta)
        u = delta / length
        v = np.array([-u[1], u[0]])
        return origin, u, v, length

    # A wall can give many echoes on each pass. Identify it in an
    # elevation window, then move the associated parapet and jambs
    # together, retaining the small horizontal steps at their joints.
    training = (cls == 6) & (s % 6 >= 2)
    points = np.c_[s[training], t[training]]
    wall_h = levels[training]

    def move(i, j, bottom, top, count, corners):
        origin, u, v, length = axes(i, j)
        along, out = (points-origin) @ u, (points-origin) @ v
        here = ((along > 2) & (along < length-2) & (abs(out) < 3.2)
                & (wall_h > bottom) & (wall_h < top))
        assert here.sum() >= count
        distance = np.median(out[here])
        assert .2 < abs(distance) < 2
        new[corners, :2] += distance * v

    # High north end. The east parapet stops short of the adjacent
    # upstand. Carry just the outer edge there. The tall west wall
    # sits inside the 2010 line throughout the height of the tower.
    move(22, 27, 70, 119, 285, [22, 23, 25, 26, 27, 960, 962])
    move(29, 21, 34, 119, 710, [21, 24, 28, 29, 30, 31, 148, 149,
                               567, 568, 959, 961, 967, 968, 969, 970])
    move(150, 152, 40, 96, 365, [145, 146, 150, 151, 152, 153, 878, 880,
                                932, 933, 1007, 1008])
    # The Stanton service elevation, angled return and short west wall.
    move(848, 903, 43, 94, 345, [846, 848, 849, 850, 852, 902, 903])
    move(877, 881, 41, 94, 465, [877, 879, 881, 882])
    move(908, 905, 40, 79, 255, [904, 905, 908, 909])

    # Tower sign wall and its two short returns. A second perpendicular
    # shift carries the long lower facade toward the East Garage.
    move(531, 533, 70, 119, 75, [531, 532, 533, 534, 536, 537, 539, 540,
                                 543, 544, 545, 546, 547, 548])
    move(527, 531, 37, 119, 390, [527, 529, 531, 532, 539, 540, 541, 542,
                                 548, 551, 555, 556])
    move(533, 530, 28, 118, 410, [528, 530, 533, 534, 535, 536, 537, 538, 544, 549])
    move(1035, 545, 21, 61, 1300, [543, 545, 1035, 1036])
    move(740, 743, 22, 61, 407, [739, 740, 743, 744, 747])

    # These are T junctions. Restore the short end on the line of the
    # long wall across it. Match the corner of the parking roof to the
    # tower above and allow for rounding to thousandths in the record.
    new[544, :2] = new[533, :2]
    new[549, :2] = new[530, :2]
    new[551, :2] = new[527, :2]

    def join(i, j, group):
        along = new[j, :2] - new[i, :2]
        normal = np.array([-along[1], along[0]]) / np.linalg.norm(along)
        out = (new[group[0], :2] - new[i, :2]) @ normal
        new[group, :2] = new[group[0], :2] - (out + .002) * normal

    join(531, 533, [543, 545])
    join(531, 533, [546, 547])
    join(1009, 552, [902, 903])

    join(527, 531, [555, 556])
    join(150, 152, [932, 933])
    # The 2021 and later flights show a new dark wing and two changed
    # runs of raised work. Remove just the 2010 fittings there. Their
    # supporting flat roof faces are complete and remain in place.
    fittings = [21.47, 24.02, 74.57, 76.22, 74.87, 76.97]
    take = np.any([abs(old[:, 2]-k) < .01 for k in fittings], axis=0)
    remove = np.flatnonzero(take[faces].any(axis=1)).tolist()
    add = []

    def project(i, j):
        origin, u, v, _ = axes(i, j)
        coordinates = np.c_[x, z] - origin
        return origin, u, v, coordinates @ u, coordinates @ v

    def block(loop, bottom, top, tiles=((0, 1, 2), (2, 3, 0))):
        nonlocal new
        corners = [origin + u*along + v*out for along, out in loop]
        count, start = len(corners), len(new)
        new = np.vstack([new, [[*p, k] for k in (bottom, top) for p in corners]])
        for i in range(count):
            a, b = start+i, start+(i+1) % count
            add.extend([[a+count, a, b], [a+count, b, b+count]])
        for tri in tiles:
            points = new[[start+i for i in tri], :2]
            assert np.linalg.det(points[1:]-points[0]) < 0
            add.append([start+count+i for i in tri])

    origin, u, v, along, out = project(762, 765)
    high = sample(along, out, 1, 90, -39, -3, 28.6, 31, 410)
    top = sample(along, out, 60, 80, -47, -24.5, 41, 43.5, 400)

    # Retain the two original breaks toward the parkway. The
    # rear edge is stepped, turning parallel to the garage in the yard.
    def at(i):
        point = old[i, :2] - origin
        return point @ u, point @ v

    block([at(762), at(765), at(767), (91.5, -6.07), (91.5, -84.3),
           (85, -81), (21.7, -41.1), (11.45, -41.1), (11.45, -44.1), (-.2, -44.1)],
          base, high, [(0, 1, 2), (0, 2, 6), (2, 3, 4), (2, 4, 5), (2, 5, 6),
                       (0, 6, 7), (0, 7, 8), (0, 8, 9)])
    block([(59.75, -24), (80.5, -24), (80.5, -55.9), (70.15, -55.9),
           (70.15, -48.5), (59.75, -48.5)], high, top,
          [(0, 1, 4), (0, 4, 5), (1, 2, 4), (2, 3, 4)])

    # The pale central housing on the river wing is in both models.
    # Fit the dark box behind it and the stepped run toward the water
    # separately. The small turns, like the walls, are approximate.
    origin, u, v, along, out = project(1031, 1032)

    def housing(left, right, back, front, low, limit, count, floor):
        cover = sample(along, out, left, right, back, front, low, limit, count)
        block([(left, front), (right, front), (right, back), (left, back)], floor, cover)
        return cover

    housing(7.6, 37.35, -153.6, -113.3, 82, 85, 1150, river)
    duct = housing(-1.06, 8.81, -151, -11.55, 70, 74, 650, river)
    housing(8.81, 20.45, -60.32, -53.1, 73, 75.6, 50, river)
    housing(8.81, 23.64, -35.32, -28.15, 74.5, 77.5, 114, river)
    housing(3.07, 8.81, -36.17, -30.36, 74, 77.5, 20, duct)

    new = deck_panels(new, faces, parking, stations, deck, remove, add)
    section(7688, FILE, WALL, old, faces, new, x, z, h, held, write, remove, add)

    # At a high wall a laser pulse can end sixty feet below the roof
    # even when its horizontal location agrees to inches. Keep the
    # unfiltered overhead score above. Also measure the shortest
    # distance to either surface, including the points in light wells.
    revised = np.vstack([np.delete(faces, remove, axis=0), add])
    points = np.c_[x[held], z[held], h[held]]
    a, b = distance(points, old, faces), distance(points, new, revised)
    west, north, above = points.T
    for name, take in (
        ("entire complex", np.ones(len(a), bool)),
        ("west", (west > 61) & (north < -195)),
        ("river", (west < -175) & (west > -283) & (north < -215)),
        ("north", (west > -245) & (west < -159) & (north > -180) & (north < -22)),
        ("deck", (west > -415) & (west < -285) & (north > -230) & (north < -57)
         & (above > 14) & (above < 16)),
    ):
        before, after = a[take], b[take]
        print(f"7688 {name}, {take.sum()} held out, distance to shell, "
              f"mean {before.mean():.3f} → {after.mean():.3f} ft, "
              f"90th percentile {np.percentile(before, 90):.3f} → {np.percentile(after, 90):.3f} ft",
              file=sys.stderr)
        assert after.mean() < before.mean()
