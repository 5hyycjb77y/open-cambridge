"""Synthetic local feet, independent of the cached surveys."""

import unittest

import numpy as np
import shapely as geo
from drive import Drives, fit, observed
from fit import read
from grade import fit_at_grade
from make_drawings import check_height, panel_span, place, ridge_bands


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

    def test_inset_wall_requires_a_continuous_apron_to_the_drive(self):
        g = geo.box(-12, -8, 12, 8)
        f = [-12, -7, 0, -1, 24]
        drive = geo.box(-5, -21, 5, -8)
        lot = geo.box(-20, -25, 20, 16)
        span = [180, 12, 9, 1.15, False]
        args = g, drive, geo.Polygon(), lot, span
        self.assertEqual(observed([f], *args), [-450, -700, 450, -700, 115])
        self.assertIsNone(observed([f, f], *args))
        shifted = [180, 12, 9, 0.95, False]
        self.assertIsNone(observed([f], *args[:-1], shifted))
        gap = drive.difference(geo.box(-0.02, -11, 0.02, -10.92))
        self.assertIsNone(observed([f], g, gap, geo.Polygon(), lot, span))

    def test_short_drive_must_meet_the_sidewalk_across_the_whole_end(self):
        g = geo.box(-12, -8, 12, 8)
        f = [-12, -8, 0, -1, 24]
        drive = geo.box(-5, -14, 5, -8)
        lot = geo.box(-20, -13, 20, 16)
        walk = geo.box(-12, -21, 12, -14.15)
        span = [180, 12, 9, 0.83, True]
        self.assertIsNotNone(observed([f], g, drive, walk, lot, span))
        for cut in (geo.box(-12, -21, 4, -14), geo.box(-12, -21, 12, -14.6)):
            self.assertIsNone(observed([f], g, drive, cut, lot, span))
        self.assertIsNone(observed([f], g, drive, walk, lot, [*span[:4], False]))


class TerrainTest(unittest.TestCase):
    site = building() + [None, None, None]

    @staticmethod
    def frame(seat=15, high=15, peak=12, shift=0):
        vertices = [
            v
            for y, z in [(-8, peak - 4), (shift, peak), (8, peak - 4)]
            for x in (-12, 12)
            for v in (x, y, z)
        ]
        return [[], [seat, high, vertices, [0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]], 0]

    def test_unequal_slopes_meet_at_one_ridge_and_match_drawn_triangles(self):
        def profile(x, y):
            return 12.5 - 4 * np.where(y < 0.6, (0.6 - y) / 8.6, (y - 0.6) / 7.4)

        result = fit_at_grade(self.site, scan(profile), self.frame())
        self.assertEqual(result.level, [240, 250, 12])
        self.assertEqual((result.form, result.angle, result.rise), ("gable", 0, 80))
        self.assertAlmostEqual(result.check(12, self.frame(peak=12.5, shift=0.6))[1], 0)
        with self.assertRaisesRegex(ValueError, "facets disagree"):
            result.check(12, self.frame(peak=12.5))

    def test_centered_gable_keeps_the_height_guard_when_its_peak_matches(self):
        data = scan(lambda x, y: 12 - 0.5 * np.abs(y))
        result = fit_at_grade(self.site, data, self.frame())
        self.assertEqual(result.level, [240, 240, 0])
        self.assertAlmostEqual(result.check(12, self.frame())[1], 0)
        self.assertIsNone(fit_at_grade(self.site, scan(lambda x, y: 12), self.frame()).level)

    def test_disjoint_squares_check_the_fit_without_setting_its_height(self):
        data = scan(lambda x, y: 10.5)
        held = np.sum(np.floor(data[:, :2] / 3), axis=1) % 2 == 1
        check = held & (data[:, 3] == 6)
        data[check, 2] += 0.12
        result = fit_at_grade(self.site, data, self.frame())
        self.assertEqual(result.level, [240, 210, 0])
        xy = result.points[:, :2]
        np.testing.assert_array_equal(
            result.test, np.sum(np.floor(xy / 3), axis=1) % 2 == 1
        )
        data[check, 2] += 0.9
        self.assertIsNone(fit_at_grade(self.site, data, self.frame()))

    def test_missing_ground_clearance_or_holes_veto_a_fit(self):
        pts = scan(gable)
        for frame in (self.frame(12), self.frame(high=19)):
            self.assertIsNone(fit_at_grade(self.site, pts, frame))
        self.assertIsNone(fit_at_grade(self.site, pts[120:], self.frame()))
        self.assertIsNone(fit_at_grade(self.site, pts[pts[:, 0] < 0], self.frame()))
        pts[(pts[:, 3] == 6) & (abs(pts[:, 0]) < 1), 2] = 15
        self.assertIsNone(fit_at_grade(self.site, pts, self.frame()))

    def test_existing_mesh_stays_at_city_height(self):
        mesh = self.site[:-1] + [["existing"]]
        frame = self.frame()
        data = scan(lambda x, y: gable(x, y) + 0.3)
        result = fit_at_grade(mesh, data, frame)
        self.assertEqual(result.form, "mesh")
        self.assertIsNone(result.level)
        self.assertIsNone(result.check(12, frame))
        self.assertIsNone(fit_at_grade(mesh, data, self.frame(peak=10)))

    def test_narrowing_keeps_the_center_direction_and_approach(self):
        ends = [-500, -650, 460, 630]
        self.assertEqual(panel_span(ends, 15), [-470, -610, 430, 590])
        self.assertEqual(panel_span(ends, None), ends)
        for width in (0, 7.3, 16, 17):
            with self.assertRaisesRegex(ValueError, "width"):
                panel_span(ends, width)


class CoverTest(unittest.TestCase):
    def test_cap_needs_two_opposed_planes_under_both_halves(self):
        points = [[x, y, 12 - abs(y) / 2] for y in (-8, 0, 8) for x in (-12, 12)]
        faces = np.array(points)[[[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]]]
        cap = ["ridge", 0, 0, 23, 0.8, 0.07, "413943"]
        args = 0, np.zeros(2), 0
        left, right = ridge_bands(cap, faces, *args)
        self.assertEqual(left[6:9], [0, 5000, 1190])
        self.assertEqual(right[6:9], [0, -5000, 1190])
        with self.assertRaisesRegex(ValueError, "planes"):
            ridge_bands(cap, faces[:2], *args)
        with self.assertRaisesRegex(ValueError, "span"):
            ridge_bands(cap, faces, 0, np.array([0, 1]), 0)

    def test_bands_have_a_color_and_round_marks_require_a_level_surface(self):
        v = np.array([[-8, -6, 12], [8, -6, 12], [8, 6, 9], [-8, 6, 9]])
        faces = v[[[0, 1, 2], [0, 2, 3]]]
        band = ["band", 0, 0, 14, 0.6, 0.07]
        args = (faces, 0, np.zeros(2), 0)
        self.assertEqual(place([*band, "799988"], *args)[-1], "799988")
        for finish in [[], ["bad"], ["zzzzzz"]]:
            with self.assertRaisesRegex(ValueError, "color"):
                place([*band, *finish], *args)
        with self.assertRaisesRegex(ValueError, "level"):
            place(["spot", 0, 0, 1, 1, 0.06], *args)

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
