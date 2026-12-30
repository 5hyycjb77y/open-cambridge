"""Mount Auburn Hospital, Clark Building. Local offsets in US survey feet."""
import numpy as np

from roof_sections import ROOT, city_mesh, section, tied_levels

WALL = [-6442.0146, -1251.5891, -.9971, .0765]
BASE = 16.4152
FILE = ROOT / "viewer/civic/clark-roof.json"


def check(s, t, height, roof, cls, write=False):
    old, faces = city_mesh(7683, WALL)
    assert old.shape == (185, 3) and faces.shape == (321, 3)
    levels = height - BASE
    x, z, h = s[roof], t[roof], levels[roof]
    held = x % 6 < 2

    # Flat river wing, central hip, clipped corner and two raised curbs.
    # The linked hips of the short eastern range have distinct measured
    # eaves, two end ridges and a higher spine between them.
    new = tied_levels(old, faces, x, z, h, held, [
        [96, 98, 100, 105, 109, 111, 113, 36, 38, 39, 41, 43, 44, 47, 49, 51, 52, 53, 54],
        [5, 6, 8, 10], [7, 9],
        [112, 114, 168, 170, 172, 174], [35, 37, 40, 42], [45, 46, 48, 50],
        [11, 13, 17, 18, 164, 166], [14, 15, 21, 22, 150, 152],
        [12, 16, 179, 180], [19, 20, 182, 183], [181, 184],
        [23, 25, 26, 27, 24, 28],
    ], limit=2.7)

    # The low canopy in the angle at the river extends past the
    # footprint. The archive aerial also shows the light surround.
    # Turn into the plane through its two original back corners.
    along, out = old[170, :2] - old[112, :2]
    length = np.hypot(along, out)
    a, b = s - old[112, 0], t - old[112, 1]
    u, v = (a * along + b * out) / length, (b * along - a * out) / length
    shed = ((u > 1.6) & (u < 9.2) & (v > .29) & (v < 8.37)
            & (levels > 8.69) & (levels < 9.74))
    assert shed.sum() == 34 and not (shed & roof).any()
    assert abs(np.median(levels[shed]) - 9.274) < .01
    assert abs(np.median(levels[shed & (v < 4.2)]) - 9.339) < .01
    assert abs(np.median(levels[shed & (v >= 4.2)]) - 9.208) < .01
    side = ((u > 7.1) & (u < 8.55) & (v > 1) & (v < 7.821)
            & (levels > 1.7) & (levels < 7.6))
    assert side.sum() == 12 and abs(np.median(u[side]) - 8.193) < .01

    # Find the walls under the eaves and the two porch roofs. Include
    # wall echoes outside the two-foot inset. Keep the same test strips.
    training = (cls == 6) & (s % 6 >= 2)

    def median(axis, left, right, back, front, bottom=15, top=35):
        keep = (training & (s > left) & (s < right) & (t > back)
                & (t < front) & (levels > bottom) & (levels < top))
        assert keep.sum() >= 12
        return np.median(axis[keep])

    north = median(t, -44, 30, -4, -2.5, 14, 37)
    end = median(s, -46, -43, -38, -25)
    east = median(s, -95, -92, -26, 1)
    west = median(s, -56, -53, -77, -51)
    middle = median(s, -92, -88, -51, -27)
    entry = median(t, -96, -54, -2.5, -.2, 13, 35)
    assert -3.4 < north < -3 and -45 < end < -44.5 and -2 < entry < -1
    assert -94 < east < -93 and -55 < west < -54 and -91 < middle < -90

    # The existing roof edge is common to the hip and walls. Give the
    # masonry separate corners. Leave the flat roof behind the west
    # return. Align the back of the projecting porch with the new wall.
    new = np.vstack([new, new[[8, 10, 5, 5, 101, 101]]])
    new[[185, 186, 101, 123, 124, 125, 126], 0] = end
    new[[187, 188, 189, 190], 0] = new[100, 0]
    new[[185, 187, 101, 189, 102, 107], 1] = north
    new[188, 2] = new[105, 2]
    new[[102, 107, 132, 134], 2] = median(levels, -9.9, 0, -1.9, 1.7, 23, 27)

    # The flanking doors share one plane with the brickwork. Draw the
    # freestanding columns, recessed glass and return on their own.
    remove = list(range(82, 89)) + list(range(117, 123)) + list(range(153, 161))
    remove += list(range(197, 203))
    add = [[185, 101, 187], [101, 189, 187],
           [189, 190, 188], [189, 188, 187],
           [190, 104, 105], [190, 105, 188]]

    # Preserve all four re-entrant corners. The inner east face is
    # measurable over its full height. Carry that step across to the
    # courtyard side, which has fewer returns.
    east_corners = [11, 13, 14, 15, 17, 18, 21, 22, 150, 152, 164, 166]
    new = np.vstack([new, new[east_corners]])
    new[[191, 192, 195, 196, 139, 140, 156, 158, 159, 160, 161, 162], 0] = west
    new[[193, 194, 197, 198, 143, 146, 147, 148, 153, 154, 24, 25, 27, 28], 0] = east
    new[[199, 200, 149, 151], 0] = middle
    new[[201, 202, 163, 165], 0] = west - (middle - east)
    new[[154, 156, 195, 198, 30, 31, 32, 33], 1] = entry
    rim = median(levels, -79, -68, 1, 5.5, 20, 26)
    new[[29, 30, 31, 32, 33, 34], 2] += rim - new[29, 2]
    add += [[198, 154, 156], [198, 156, 195]]

    # Reconnect the side and courtyard walls to the new corners.
    corners = {8: 185, 10: 186, **{v: 191 + j for j, v in enumerate(east_corners)}}
    for i in [106, 107, 110, 114, 115, *range(129, 153), *range(161, 173)]:
        tri = [int(corners.get(v, v)) for v in faces[i]]
        if tri != faces[i].tolist():
            remove.append(i)
            add.append(tri)
    section(7683, FILE, WALL, old, faces, new, x, z, h, held, write, sorted(remove), add)
