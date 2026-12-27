"""Synthetic local feet, independent of the cached surveys."""

import unittest

import numpy as np
import shapely as geo
from drive import Drives, fit
from fit import read
from make_drawings import check_height, place


def building():
    return ["sample", 12, "OUTBLDG", [[[-120, -80, 120, -80, 120, 80, -120, 80]]]]


def scan(shape, kind=6):
    x, y = np.mgrid[-11:11.1:0.8, -7:7.1:0.8].reshape(2, -1)

    def points(x, y, z, k):
        return np.broadcast_arrays(x, y, z, k, 1, 1)

    ground = np.array(points(np.linspace(-16, 16, 120), -11, 15, 2)).T
    roof = np.array(points(x, y, 15 + shape(x, y), kind)).T
    return np.vstack((ground, roof))


def gable(x, y):
    return 12 - abs(y) * 0.5


class TestSurvey(unittest.TestCase):
    def test_plane_family_and_direction(self):
        for name, rise, h in [
            ("flat", 0, lambda x, y: 12),
            ("gable", 80, gable),
            ("hip", 80, lambda x, y: 12 - 0.5 * np.maximum(abs(y), abs(x) - 4)),
            ("shed", -80, lambda x, y: 10 - 0.25 * y),
            ("shed", 80, lambda x, y: 10 + 0.25 * y),
        ]:
            with self.subTest(form=name, drop=rise):
                rec = read(building(), scan(h))
                self.assertEqual((rec.form, rec.angle, rec.rise), (name, 0, rise))

    def test_unclassified_needs_a_continuous_surface(self):
        p = scan(gable, 4)
        self.assertEqual(read(building(), p).form, "gable")
        p[120:, 2] += np.random.default_rng(4).normal(0, 0.24, len(p) - 120)
        self.assertIsNone(read(building(), p))

    def test_missing_center_half_or_ground(self):
        p = scan(gable)
        self.assertIsNone(read(building(), p[p[:, 3] != 2]))
        self.assertIsNone(read(building(), p[p[:, 0] < 0]))
        p[(p[:, 3] == 6) & (abs(p[:, 0]) < 1.25), 2] = 15
        self.assertIsNone(read(building(), p))

    def test_trees_and_nonfinal_returns_cannot_supply_a_roof(self):
        for kind in [0, 7, 18]:
            self.assertIsNone(read(building(), scan(gable, kind)))
        p = scan(gable)
        p[120:, 5] = 2
        self.assertIsNone(read(building(), p))

    def test_lower_envelope_cannot_cross_grade_or_bias_the_peak(self):
        self.assertIsNone(read(building(), scan(lambda x, y: 12 - 0.93 * abs(y))))
        self.assertIsNone(read(building(), scan(lambda x, y: gable(x, y) + 1.55)))

    def test_terrain_can_veto_a_good_local_fit(self):
        vertices = [
            x for y in [-8, 0, 8] for u in [-12, 12] for x in [u, y, gable(u, y)]
        ]
        faces = [0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]
        pts = scan(gable)[120:, :3]
        before, after = check_height(12, pts, [15, 15, vertices, faces])
        self.assertGreater(before, 1.4)
        self.assertAlmostEqual(after, 0)
        self.assertIsNone(check_height(12, pts, [12, 12, vertices, faces]))
        self.assertIsNone(check_height(12, pts, [15, 19, vertices, faces]))
        self.assertIsNone(check_height(12, pts, [15, 15, vertices, faces[:6]]))

    def test_drive_must_reach_and_support_a_whole_panel(self):
        g = geo.box(-12, -8, 12, 8)
        wall = [-12, -8, 0, -1, 24]
        paved = geo.box(-5, -21, 5, -8)
        self.assertIsNotNone(fit(wall, g, paved))
        for a in [
            geo.box(-5, -21, 5, -10),
            geo.box(-3, -22, 3, -8),
            paved.difference(geo.box(-0.11, -13, 0.11, -12.5)),
            geo.box(-14, -12, 14, -8),
        ]:
            self.assertIsNone(fit(wall, g, a))

    def test_other_parcel_sidewalk_or_second_approach(self):
        def indexed(*items):
            return items, geo.STRtree(items)

        drives = Drives.__new__(Drives)
        a = geo.box(-5, -21, 5, -8)
        both = [[-12, -8, 0, -1, 24], [12, 8, 0, 1, 24]]
        lot = [None] * 8 + [[[[-200, -250, 200, -250, 200, 250, -200, 250]]]]
        drives.drives = indexed(a)
        drives.walks = indexed()
        self.assertIsNotNone(drives.opening(building(), lot, both))
        other = [None] * 8 + [[[[-200, -250, -20, -250, -20, 250, -200, 250]]]]
        self.assertIsNone(drives.opening(building(), other, both))
        drives.walks = indexed(geo.box(-6, -16, 6, -14))
        self.assertIsNone(drives.opening(building(), lot, both))
        drives.walks = indexed()
        drives.drives = indexed(a, geo.box(-5, 8, 5, 21))
        self.assertIsNone(drives.opening(building(), lot, both))


class CoverTest(unittest.TestCase):
    def test_folded_seams_require_full_coverage(self):
        v = np.array([[-8, -6, 12], [8, -6, 12], [8, 6, 9], [-8, 6, 9]])
        faces = v[[[0, 1, 2], [0, 2, 3]]]
        detail = ["ribs", 0, 0, 6, 11.6, 2.8]
        fit = place(detail, faces, 0, np.zeros(2), 0)
        self.assertEqual(fit[6:], [0, 2500, 1050, 6, 280])
        with self.assertRaisesRegex(ValueError, "roof boundary"):
            place(detail, faces[:1], 0, np.zeros(2), 0)
        with self.assertRaisesRegex(ValueError, "roof boundary"):
            place(detail, faces, 0, np.array([1.2, 0]), 0)


if __name__ == "__main__":
    unittest.main()
