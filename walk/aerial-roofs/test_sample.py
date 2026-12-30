import unittest

import numpy as np
from rasterio import Affine
from shapely.geometry import box

from sample import inside, swatch


class Samples(unittest.TestCase):
    def test_filter(self):
        roof = np.tile([165, 120, 102, 127], (200, 1))
        for color in ([67, 100, 70, 197], [24, 28, 30, 40], [250, 250, 250, 250]):
            bad = np.tile(color, (120, 1))
            self.assertIsNone(swatch(bad))
            self.assertIsNone(swatch(np.vstack((bad, roof[:80]))))
            self.assertEqual(swatch(np.vstack((bad[:35], roof))), 'a57866')

    def test_seams_and_courtyards(self):
        image = np.zeros((4, 40, 40), dtype=np.uint8)
        image[:] = np.array([100, 108, 115, 112])[:, None, None]
        image[:, 5:-5, 5:-5] = 245
        trans = Affine(1, 0, 0, 0, -1, 40)
        ring = box(1, 1, 39, 39) - box(5, 5, 35, 35)
        self.assertEqual(inside(ring, image, trans), '646c73')
        self.assertIsNone(inside(box(-1, 1, 3, 39), image, trans))


if __name__ == '__main__':
    unittest.main()
