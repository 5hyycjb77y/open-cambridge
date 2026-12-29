"""Synthetic local feet, independent of the cached surveys."""

import unittest

import numpy as np
import shapely as geo
from drive import Drives, fit, observed
from facets import fit_facets, surface_masks
from fit import read
from folded import fit_folds
from grade import fit_at_grade, move_eaves
from make_drawings import check_height, panel_span, place, ridge_bands
from ridgeline import fit_ridgeline, wall_feet
from slopes import check_edges, fit_slopes, missed_strip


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

    def test_traced_paving_stays_inside_the_lot_and_ends_at_the_walk(self):
        lot = [None] * 8 + [[[[-200, -250, 200, -250, 200, 250, -200, 250]]]]
        drives = Drives.__new__(Drives)
        walk = [geo.box(-20, -23, 20, -20)]
        drives.drives = [], geo.STRtree([])
        drives.walks = walk, geo.STRtree(walk)
        pad = [[-5, -8.1], [-5, -20], [5, -20], [5, -8.1]]
        self.assertEqual(drives.apron(building(), lot, pad), pad)
        for point in [[-21, -20], [-5, -21], [-5, -7], [6, -19]]:
            with self.assertRaises(ValueError):
                drives.apron(building(), lot, [pad[0], point, *pad[2:]])
        with self.assertRaises(ValueError):
            drives.apron(building(), lot, [[-5, -9], *pad[1:3], [5, -9]])
        drive = [geo.box(-1, -17, 1, -16)]
        drives.drives = drive, geo.STRtree(drive)
        with self.assertRaises(ValueError):
            drives.apron(building(), lot, pad)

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
        self.assertIsNone(
            fit_at_grade(self.site, scan(lambda x, y: 12), self.frame()).level
        )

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

    def test_one_offset_follows_the_actual_old_and_drawn_triangles(self):
        b = self.site[:-1] + [["existing"]]
        reading = {"signature": 123, "base": 0}
        for delta in (-1.5, 1.25):
            data = scan(lambda x, y, shift=delta: gable(x, y) + shift)
            held = np.sum(np.floor(data[:, :2] / 3), axis=1) % 2 == 1
            check = held & (data[:, 3] == 6)
            data[check, 2] += 0.08
            fit = move_eaves(b, data, self.frame(), reading)
            self.assertEqual(fit.level["offset"], round(20 * delta))
            self.assertNotIn("offset", reading)
            errors = fit.check(self.frame(), self.frame(peak=12 + delta))
            np.testing.assert_allclose(errors, [abs(delta + 0.08), 0.08])
            with self.assertRaisesRegex(ValueError, "facets disagree"):
                fit.check(self.frame(), self.frame(peak=12 + delta, shift=0.6))
            data[check, 2] += 0.85
            self.assertIsNone(move_eaves(b, data, self.frame(), reading))

    def test_offset_crest_pitch_and_side_fall_use_separate_check_points(self):
        b = self.site[:-1] + [["existing"]]
        proof = {"signature": 123, "base": 0}
        ridge = [[2, 0, 1000], [3, 0, 1000]]
        profile = {"fit": "both", "ridge": ridge}

        def actual(x, y):
            side = np.where(y < 1, (1 - y) / 9, (y - 1) / 7)
            return 13 - 5.4 * side + 0.04 * x + 0.02 * y

        points = scan(actual)
        check = (np.sum(np.floor(points[:, :2] / 3), axis=1) % 2 == 1) & (
            points[:, 3] == 6
        )
        points[check, 2] += 0.075
        frame = self.frame()
        result = fit_facets(b, points, frame, proof, profile)
        self.assertNotIn("facets", proof)
        interior = geo.contains_xy(
            geo.box(-12, -8, 12, 8).buffer(-1.2), *points[:, :2].T
        )
        np.testing.assert_array_equal(
            result.points[result.test], points[check & interior]
        )
        corrected = self.frame(shift=1)
        v = np.reshape(corrected[1][2], (-1, 3))
        corrected[1][2] = (
            np.column_stack((v[:, :2], actual(*v[:, :2].T))).ravel().tolist()
        )
        for i, x, y, z in result.level["facets"]:
            observed = np.reshape(frame[1][2], (-1, 3))[i]
            expected = np.reshape(corrected[1][2], (-1, 3))[i]
            np.testing.assert_allclose(observed + np.array([x, y, z]) / 1000, expected)
        self.assertAlmostEqual(result.check(frame, corrected)[1], 0.075)
        points[check, 2] += 0.3
        self.assertIsNone(fit_facets(b, points, frame, proof, profile))

    def test_a_new_pitch_needs_support_and_a_valid_crest(self):
        b = self.site[:-1] + [["existing"]]
        data = scan(lambda x, y: 12.4 - 0.31 * abs(y))
        profile = {"fit": "pitch"}
        proof = {"signature": 123, "base": 0}

        def read_profile(points=data, record=proof, study=profile):
            return fit_facets(b, points, self.frame(), record, study)

        self.assertIsNotNone(read_profile())
        for changes in (
            [[0, 0, 300]],
            [[2, 88.4, 0]],
            [[2, 0, 80], [2, 0, 80]],
            [[3, 0, 2250]],
            [[6, 0, 0]],
            [[-1, 0, 0]],
        ):
            self.assertIsNone(read_profile(study=dict(profile, ridge=changes)))
        self.assertIsNone(read_profile(record=dict(proof, base=0.25)))
        self.assertIsNone(read_profile(data[data[:, 3] != 2]))
        self.assertIsNone(read_profile(data[(data[:, 0] < 0) | (data[:, 1] < 0)]))
        self.assertIsNone(read_profile(scan(lambda x, y: gable(x, y) + 0.7)))

    def test_disconnected_wing_cannot_supply_a_planes_check_points(self):
        part = np.array([[0, 0, 8], [0, 2, 8], [2, 0, 9]])
        other = np.array([[0, 2, 8], [2, 0, 9], [2, 2, 9]])
        faces = np.stack((part, other, part + [0, 5, 0]))
        pts = np.array([[1, 0.5], [1, 1.5], [1, 5.5], [1, 0.8]])
        heights = np.array([8.5, 8.5, 8.5, 12])
        masks = {tuple(m) for m in surface_masks(faces, pts, heights)}
        self.assertEqual(
            masks, {(True, True, False, False), (False, False, True, False)}
        )

    def test_small_crest_triangle_uses_its_own_extent(self):
        small = [[0, 0, 10], [12, 9, 6], [0.18, 0, 10.001]]
        main = [[0, 0, 10], [-12, 9, 6], [12, 9, 6]]
        points = np.array([[-6, 6], [0.1, 0.04]])
        z = 10 - 4 * points[:, 1] / 9
        for pair in ([small, main], [main, small]):
            groups = list(surface_masks(np.array(pair), points, z))
            np.testing.assert_array_equal(groups, [[True, True]])
        small[2][2] = 10.15
        self.assertEqual(
            len(list(surface_masks(np.array([small, main]), points, z))), 2
        )

    def test_a_new_pitch_or_incomplete_end_cannot_move_the_eaves(self):
        b = self.site[:-1] + [["existing"]]
        reading = {"signature": 123, "base": 0}
        data = scan(lambda x, y: gable(x, y) - 1.5)
        self.assertIsNone(move_eaves(self.site, data, self.frame(), reading))
        self.assertIsNone(move_eaves(b, data, self.frame(high=18), reading))
        self.assertIsNone(move_eaves(b, data, self.frame(high=np.nan), reading))
        self.assertIsNone(move_eaves(b, data, self.frame(), dict(reading, base=0.1)))
        self.assertIsNone(move_eaves(b, data[data[:, 0] < 4], self.frame(), reading))
        data[(data[:, 3] == 6) & (data[:, 0] > 0) & (data[:, 1] > 0), 2] += 0.38
        self.assertIsNone(move_eaves(b, data, self.frame(), reading))

    def test_narrowing_keeps_the_center_direction_and_approach(self):
        ends = [-500, -650, 460, 630]
        self.assertEqual(panel_span(ends, 15), [-470, -610, 430, 590])
        self.assertEqual(panel_span(ends, None), ends)
        for width in (0, 7.3, 16, 17):
            with self.assertRaisesRegex(ValueError, "width"):
                panel_span(ends, width)


class CityRidges(unittest.TestCase):
    # Exact ground loop of a City solid. Its separate footprint record
    # is offset and smaller, as on several of the detached sites.
    def setUp(self):
        self.b = ["sample", 10, "OUTBLDG", [[[0, 0, 60, 0, 60, 60, 0, 60]]], 0, [], [1]]
        self.proof = {"base": 3.25, "signature": 1234}
        self.reading = {"form": "gable", "axis": 0, "tilt": False}

    @staticmethod
    def slab():
        outline = [(-12, -8), (12, -8), (12, 8), (-12, 8)]
        vertices = [(x, y, z) for z in (3.25, 13.25) for x, y in outline]
        faces = [[4, 5, 6], [4, 6, 7]]
        for i in range(4):
            j = (i + 1) % 4
            faces.extend(([i, j, j + 4], [i, j + 4, i + 4]))
        return [[], [15, 15, np.array(vertices), np.array(faces)], 3.25]

    def test_crease_uses_the_solid_and_held_points_only_check_it(self):
        pts = scan(gable)
        check = (pts[:, 3] == 6) & (np.floor(pts[:, :2] / 3).sum(axis=1) % 2 == 1)
        pts[check, 2] += 0.12
        frame = self.slab()
        fit = fit_ridgeline(self.b, pts, frame, self.proof, self.reading)
        self.assertEqual(fit.level["feet"], [0, 3, 2, 1])
        self.assertEqual(fit.level["peak"], 12)
        self.assertEqual(fit.level["eave"], 8)
        self.assertAlmostEqual(fit.check(frame, TerrainTest.frame())[1], 0.12)
        pts[check, 2] += 0.5
        self.assertIsNone(fit_ridgeline(self.b, pts, frame, self.proof, self.reading))

    def test_skip_a_height_only_change_stale_base_or_uncovered_side(self):
        frame = self.slab()

        def read(points, **change):
            proof = dict(self.proof, **change)
            return fit_ridgeline(self.b, points, frame, proof, self.reading)

        pts = scan(gable)
        self.assertIsNone(read(pts, base=3.26))
        self.assertIsNone(read(pts[pts[:, 1] < 0]))
        self.assertIsNone(read(scan(lambda x, y: gable(x, y) + 1.5)))
        # A slab already parallel to the measured plane can use the
        # existing offset path. A new set of triangles gains nothing.
        tilted = self.slab()
        vertices = tilted[1][2]
        vertices[4:, 2] += vertices[4:, 1] / 10
        self.assertIsNone(
            fit_ridgeline(
                self.b,
                scan(lambda x, y: 11 + y / 10),
                tilted,
                self.proof,
                {"form": "shed"},
            )
        )
        frame[1][2][4:, 2] = 11.25
        self.assertIsNone(read(pts))
        frame[1][2][4:, 2] = 13.25
        frame[1][1] = 19
        self.assertIsNone(read(pts))

    def test_a_wall_gap_split_base_or_two_shells_cannot_supply_one_ridge(self):
        _, (_, _, vertices, faces), base = self.slab()
        vertices[:, 2] -= base
        self.assertIsNone(wall_feet(vertices, faces[:-2]))
        self.assertIsNone(wall_feet(vertices, np.vstack((faces, [0, 2, 6]))))
        other = vertices + [30, 0, 0]
        self.assertIsNone(
            wall_feet(np.vstack((vertices, other)), np.vstack((faces, faces + 8)))
        )
        vertices[2, 2] = 0.25
        self.assertIsNone(wall_feet(vertices, faces))


class IndependentPitches(unittest.TestCase):
    def fit(self, points, form="gable", *, tilt=False, high=15, inset=None):
        b = building() + [1, [], None]
        reading = {} if form == "shed" else {"axis": 0, "tilt": tilt}
        if inset is not None:
            reading["inset"] = inset
        return fit_slopes(b, points, [[], (15, high, [], []), 0], form, reading)

    def test_only_a_reviewed_fit_uses_eave_returns(self):
        points = scan(gable)
        normal = self.fit(points)
        wider = self.fit(points, inset=0.75)
        self.assertEqual(normal.level, wider.level)
        self.assertGreater(len(wider.points), len(normal.points))
        for size in (0, 0.6, 0.74, 0.8):
            self.assertIsNone(self.fit(points, inset=size))

        # The one-foot strip is outside the usual fit. Even a small
        # coherent miss there must stop the opted-in drawing.
        x, y = points[:, :2].T
        edge = ((abs(x) >= 10.8) | (abs(y) >= 6.8)) & (points[:, 3] == 6)
        self.assertIsNone(self.fit(points[~edge], inset=0.75))
        points[edge, 2] -= 0.27
        self.assertIsNone(self.fit(points, inset=0.75))
        self.assertEqual(self.fit(points).level, normal.level)

    def test_edge_agreement_cannot_hide_a_poor_interior(self):
        g = geo.box(-12, -8, 12, 8)
        xy = np.column_stack([np.linspace(-10, 10, 38), [0] * 30 + [7] * 8])
        train = np.arange(38) < 18
        error = np.zeros(38)
        old = np.ones(38)
        self.assertTrue(check_edges(g, xy, error, old, train))
        self.assertFalse(check_edges(g, xy, error, old, train | (np.arange(38) == 18)))
        old[18:30] = 0.04
        self.assertFalse(check_edges(g, xy, error, old, train))
        old[:] = 1
        for rows in (slice(0, 5), slice(-2, None)):
            error[:] = 0
            error[rows] = 0.37
            self.assertFalse(check_edges(g, xy, error, old, train))

    def test_cross_fall_and_unequal_slopes_survive_rounding(self):
        for form, planes in (
            ("shed", [[0.031, 0.17, 10.7]]),
            ("gable", [[0.023, 0.36, 11.6], [-0.01, -0.51, 12.2]]),
            (
                "hip",
                [[0, 0.48, 11.8], [0, -0.51, 12.2], [0.66, 0, 14.9], [-0.62, 0, 14.6]],
            ),
        ):
            with self.subTest(form=form):
                pts = scan(
                    lambda x, y, planes=planes: np.min(
                        [a * x + b * y + c for a, b, c in planes], axis=0
                    )
                )
                r = self.fit(pts, form, tilt=True)
                self.assertIsNotNone(r)
                self.assertEqual(r.level["ring"], building()[3][0][0])
                np.testing.assert_allclose(
                    r.level["planes"], np.array(planes) * 100000, atol=1
                )
                np.testing.assert_allclose(r.prediction, r.points[:, 2], atol=0.001)
                self.assertEqual(
                    r.rise, round(20 * (r.level["peak"] - r.level["eave"]))
                )
                self.assertIsNone(self.fit(pts, form, tilt=True, high=20))

    def test_held_out_cells_cannot_drive_a_fit_or_conceal_a_miss(self):
        points = scan(gable)
        hold = (points[:, 3] == 6) & (np.floor(points[:, :2] / 3).sum(axis=1) % 2 != 0)
        original = self.fit(points)
        points[hold, 2] += 0.1
        fitted = self.fit(points)
        self.assertEqual(original.level, fitted.level)
        points[hold, 2] += 0.15
        self.assertIsNone(self.fit(points))

    def test_a_contiguous_strip_rules_out_a_smaller_hidden_pitch(self):
        points = scan(gable)
        roof = points[:, 3] == 6
        strip = roof & (points[:, 0] < -9.2) & (abs(points[:, 1]) < 2.5)
        points[strip, 2] -= 0.65
        difference = points[roof, 2] - 15 - gable(*points[roof, :2].T)
        self.assertTrue(missed_strip(points[roof, :2], difference))
        self.assertTrue(missed_strip(points[roof, :2], -difference))
        self.assertFalse(missed_strip(points[roof, :2], -3 * difference))
        self.assertIsNone(self.fit(points))

    def test_a_crest_needs_both_ends_and_the_original_footprint(self):
        points = scan(gable)
        self.assertIsNone(self.fit(points[points[:, 1] < 1]))
        self.assertIsNone(self.fit(points, "hip"))
        for b in (
            building() + [1, [], [1]],
            ["sample", 12, "BLDG", building()[3], 1, [], None],
        ):
            self.assertIsNone(
                fit_slopes(
                    b,
                    points,
                    [[], (15, 15, [], []), 0],
                    "gable",
                    {"axis": 0, "tilt": False},
                )
            )


class FoldedRoofs(unittest.TestCase):
    @staticmethod
    def fit(points, form="gambrel", ring=None, **reading):
        b = building() + [1, [], None]
        if ring is not None:
            b[3] = [[ring]]
        controls = {"axis": 0, "breaks": [-2, 0, 2], **reading}
        return fit_folds(b, points, [[], (15, 15, [], []), 0], form, controls)

    def test_continuous_pitches_use_only_the_fitting_cells(self):
        points = scan(
            lambda x, y: 12.4 - 0.22 * abs(y) - 0.46 * np.maximum(0, abs(y) - 2)
        )
        roof = self.fit(points)
        self.assertEqual(len(roof.level["sections"]), 4)
        self.assertAlmostEqual(roof.level["peak"], 12.4)
        self.assertAlmostEqual(roof.level["eave"], 7.88)
        np.testing.assert_allclose(roof.prediction, roof.points[:, 2], atol=0.0001)
        hold = (points[:, 3] == 6) & (np.floor(points[:, :2] / 3).sum(axis=1) % 2 != 0)
        points[hold, 2] += 0.08
        self.assertEqual(self.fit(points).level, roof.level)
        points[hold, 2] += 0.15
        self.assertIsNone(self.fit(points))

    def test_short_shallow_extension_requires_both_local_samples(self):
        points = scan(lambda x, y: 12 - 0.6 * abs(y + 1) + 0.46 * np.maximum(0, -y - 4))

        def fit(scan, breaks):
            return self.fit(scan, "extended gable", breaks=breaks)

        roof = fit(points, [-4, -1])
        self.assertEqual(len(roof.level["sections"]), 3)
        np.testing.assert_allclose(roof.prediction, roof.points[:, 2], atol=0.0001)
        self.assertIsNone(fit(points, [-1, -4]))
        self.assertIsNone(fit(points, [-1.1, -1]))
        self.assertIsNone(fit(points, [-1]))
        self.assertIsNone(fit(points, [-8, -1]))
        hold = np.floor(points[:, :2] / 3).sum(axis=1) % 2 != 0
        missing = hold & (points[:, 3] == 6) & (points[:, 1] < -4)
        self.assertIsNone(fit(points[~missing], [-4, -1]))

    def test_lower_roof_stops_at_the_footprint_return(self):
        ring = [-120, -80, 80, -80, 120, -80, 120, 0, 80, 0, 80, 80, -120, 80]
        points = scan(lambda x, y: np.where(x > 8, 9 - 0.26 * (x - 8), gable(x, y)))

        def fit(**options):
            return self.fit(points, "stepped", ring, breaks=[0], **options)

        roof = fit(corners=[1, 4])
        self.assertEqual(len(roof.level["sections"]), 3)
        wing = np.array(roof.level["sections"][-1]) / 1e5
        self.assertEqual(geo.Polygon(wing).bounds, (8, -8, 12, 0))
        np.testing.assert_allclose(wing[:, 2], 9 - 0.26 * (wing[:, 0] - 8), atol=0.0001)
        self.assertIsNone(fit(corners=[4, 1]))
        self.assertIsNone(fit(corners=[1, 8]))
        self.assertIsNone(fit(step=6))
        self.assertIsNone(fit(corners=[1, 4], step=6, returnAt=2))


class CoverTest(unittest.TestCase):
    def test_the_checked_rectangle_contains_both_end_seams(self):
        points = [[x, y, 9] for y in (-6, 6) for x in (-8, 8)]
        faces = np.array(points)[[[0, 1, 2], [1, 2, 3]]]
        for count, expected in [(9, 116), (4, 45)]:
            row = ["seams", 0, 0, count, 8, 1.42]
            strip = place(row, faces, 0, np.zeros(2), 0)
            self.assertEqual(strip[4], expected)
            self.assertGreaterEqual(strip[4] / 10, (count - 1) * 1.42 + 0.166)
            center = np.array([8 - (expected - 1) / 20, 0])
            with self.assertRaisesRegex(ValueError, "roof boundary"):
                place(row, faces, 0, center, 0)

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

    def test_projection_follows_the_sloping_ridge_without_passing_its_end(self):
        points = [
            [x, y, 12 - abs(y) / 2 + 0.01 * x] for y in (-8, 0, 8) for x in (-12, 12)
        ]
        faces = np.array(points)[[[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5]]]
        for kind in ("hood", "boxcap"):
            cap = [kind, 10, 0.01, 2, 2, 1.7, "676a6a"]
            left, right = ridge_bands(cap, faces, 0, np.zeros(2), 0)
            self.assertEqual(left[1:9], [100, 5, 0, 20, 10, 100, 5000, 1185])
            self.assertEqual(right[1:9], [100, -5, 0, 20, 10, 100, -5000, 1185])
            for x, y in ((11.1, 0), (-11.1, 0), (0, 0.35)):
                with self.assertRaisesRegex(ValueError, "span"):
                    ridge_bands(cap, faces, 0, np.array([x - 10, y]), 0)

    def test_earcut_edges_may_split_a_cap_but_not_bend_it(self):
        vertices = [[x, y, 12 - abs(y) / 2] for y in (-8, 0, 8) for x in (-12, 0, 12)]
        faces = np.array(
            [
                np.array(vertices)[[s + i for i in face]]
                for s in (0, 1, 3, 4)
                for face in ([0, 1, 3], [1, 4, 3])
            ]
        )
        cap = ["ridge", 0, 0, 23, 0.8, 0.07, "413943"]
        bands = ridge_bands(cap, faces, 0, np.zeros(2), 0)
        self.assertEqual([b[7] for b in bands], [5000, -5000])
        faces[1, 1, 2] += 0.15
        with self.assertRaisesRegex(ValueError, "planes"):
            ridge_bands(cap, faces, 0, np.zeros(2), 0)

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
