"""Recheck the roof decks and the four enclosures on the Macht Building."""
import numpy as np
from roof_sections import ROOT, city_mesh, section

WALL = [1881.3682, -886.6615, .1772, .9842]
BASE = 25.0404  # first mesh vertices, 0.554 ft above the tile's nominal floor
SECTION = ROOT / "viewer/civic/macht-roof.json"


def check(s, t, height, roof, write=False):
    old, faces = city_mesh(8160, WALL)
    assert old.shape == (140, 3) and faces.shape == (225, 3)
    x, z, h = s[roof], t[roof], height[roof] - BASE
    held = (x % 6) < 2
    new = old.copy()

    # The City has closed the wings at the top of the parapet. Use a
    # common deck only if the clear strips on both wings agree.
    decks = []
    for a, b in [(-75, -3), (51, 122)]:
        strip = ~held & (x > a) & (x < b) & (z > -13) & (z < -5)
        decks.append(np.median(h[strip]))
    if abs(decks[0] - decks[1]) > .12:
        raise ValueError("Check the two Macht decks")
    deck = np.abs(old[:, 2] - 53.736) < .001
    assert deck.sum() == 36
    new[deck, 2] = np.mean(decks)

    # Measure the front and back parallel to each enclosure's own back
    # edge. Shift the entire group, keeping the outlines, offsets, plinth
    # joints and slopes. Leave the central gable and its machinery alone.
    for lo, hi, start, end, c, d, flat in [
        (-53, -5, 38, 54, 38, 52, None), (54, 102, 22, 38, 22, 37, None),
        (-78, -57, 54, 64, 61, 59, -62.8), (106, 124, 12, 22, 16, 12, 110.6),
    ]:
        keep = ~held & (x > lo) & (x < hi) & (z > -28) & (z < -10)
        keep &= h > (58.45 if flat is None else 53.88)
        slope = (old[d, 1] - old[c, 1]) / (old[d, 0] - old[c, 0])
        i = np.arange(start, end)
        cloud = z[keep] - slope * (x[keep] - old[c, 0])
        model = old[i, 1] - slope * (old[i, 0] - old[c, 0])
        shift = np.mean(np.percentile(cloud, [.5, 99.5])) - (model.min() + model.max()) / 2
        assert abs(shift) < 2.5 and len(cloud) > 100
        new[i, 1] += shift
        top = i[~deck[i]]
        if flat is not None:
            keep &= np.abs(x - flat) < 2.2
        assert keep.sum() > 10
        new[top, 2] += np.median(h[keep]) - old[top, 2].max()
    section(8160, SECTION, WALL, old, faces, new, x, z, h, held, write)
