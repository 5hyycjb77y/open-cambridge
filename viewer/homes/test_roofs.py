"""Offline checks for the roof illustration, using synthetic feet and returns."""

import unittest

import numpy as np
import shapely as geo

from roof_fit import axes, extent, fit_array, panel_bands, plane, projections, rectangle, rectangles
from roof_fit import crosscheck_outlines, grid_boxes, lights_and_stacks, observed_stack, ridge_cap, roof_light
from roof_colors import match
from roof_levels import fit as fit_level, canopy
from mansards import cap_shape, intersects, scan, seat


def slab(x0=-7, x1=7, y0=-7, y1=7, z=37.624, grade=0., cross=0.):
    pts = np.array([[x, y, z + grade*x + cross*y] for x, y in
                    [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]])
    return pts[[[0, 1, 2], [0, 2, 3]]]


class RoofTest(unittest.TestCase):
    def test_raised_cap_needs_two_pitches_and_a_level_top(self):
        box = [0, 0, 0, 52, 21]
        tiles = np.array([[[0, -14, 33], [0, 14, 33], [x, 0, 28]]
                          for x in (-10., 10.)])
        points = np.array([[x, y, 34.35] for x in (-2, -1, 1, 2) for y in (-.5, .5)])
        def trial(roof=tiles, pts=points, other=()):
            return ridge_cap(box, roof, 0, pts, 0, geo.box(-8,-8,8,8), list(other))
        good = trial()
        self.assertEqual(good[9:], [3435, 8, [0., 33., .5, -.5]])
        self.assertIsNone(trial(tiles[:1]))
        self.assertIsNone(trial(pts=points[:5]))
        self.assertIsNone(trial(pts=np.repeat(points[:2], 5, axis=0)))
        self.assertIsNone(trial(other=[geo.box(1,1,2,3)]))
        gapped = tiles.copy()
        gapped[1, :, 0] += .015
        self.assertIsNone(trial(gapped))
        different = points.copy()
        different[1, 2] += 1.55
        self.assertIsNone(trial(pts=different))

    def test_ridged_glazing_requires_a_level_curb(self):
        box = [0, 0, 0, 46, 62]
        xy = np.mgrid[-5:5:.5, -5:5:.5].reshape(2, -1).T
        def fit(profiles, slope=0, used=None):
            points = np.column_stack((xy, 33 + slope*xy[:, 0]))
            return lights_and_stacks(dict(id="a", lights=[box], profiles=profiles),
                                     slab(z=33, grade=slope), 0, points, 0,
                                     geo.box(-7, -7, 7, 7), [] if used is None else used)
        self.assertEqual(fit(["ridge"])[0][10], "ridge")
        self.assertEqual(fit(["split"])[0][10], "split")
        self.assertEqual(len(fit([None])[0]), 10)
        for bad in (["unknown"], ["ridge", None], []):
            with self.assertRaisesRegex(ValueError, "profiles"):
                fit(bad)
        footprint = []
        with self.assertRaisesRegex(ValueError, "curb"):
            fit(["ridge"], .43, footprint)
        self.assertEqual(footprint, [])

    def test_two_height_references_and_held_out_roof_points(self):
        # A 20 ft original roof is put on the terrain 3 ft higher.
        v = np.array([[0., 0., 40.], [30., 0., 40.], [30., 30., 40.],
                      [0., 30., 40.], [0., 0., 20.]])
        faces = np.array([[0, 1, 2], [2, 3, 0], [0, 4, 1]])
        p = np.array([[x+.5, y+.5, 40.] for x in range(30) for y in range(30)])
        result = fit_level(v, faces, 20, 23, p, 12)
        self.assertEqual(result, dict(lower=3., checked=450, before=3., after=0.))
        self.assertIsNone(fit_level(v, faces, 20, 20, p, 12))
        self.assertIsNone(fit_level(v, faces, 20, 23, p[:52], 12))
        p[(p[:, 0] < 15) & (p[:, 1] < 15), 2] += 1.65
        self.assertIsNone(fit_level(v, faces, 20, 23, p, 12))
        p[:, 2] = 40.
        held = np.floor(p[:, :2] / 5).sum(axis=1) % 2 == 0
        p[held, 2] += .5
        self.assertIsNone(fit_level(v, faces, 20, 23, p, 12))
        v[1, 2] = 31.
        self.assertIsNone(fit_level(v, faces, 20, 23, p, 12))

    def test_low_canopy_needs_its_own_returns(self):
        v = np.array([[0., 0., 20.188], [10., 0., 20.188],
                      [10., 10., 20.188], [0., 10., 20.188]])
        faces = np.array([[0, 1, 2], [2, 3, 0]])
        p = np.array([[x, y, 19.] for x in range(2, 8) for y in range(2, 8)])
        self.assertEqual(canopy(v, faces, 10, 12, p), dict(source=10.188, top=7., count=36))
        p[0, 2] += 2
        with self.assertRaises(ValueError):
            canopy(v, faces, 10, 12, p)
        with self.assertRaises(ValueError):
            canopy(v, faces, 10, 12, p[:10])

    def test_a_grid_requires_one_supported_seat_per_rack(self):
        roof = slab(z=30, cross=.5)
        x, y = np.mgrid[-6:6:.75, -6:6:.75].reshape(2, -1)
        cloud = np.column_stack([x, y, 30+y*.5])
        rec = dict(grids=[], bands=[[312, 3, 4]])

        def attempt(record=rec, w=144, height=30, placed=None, scan=cloud):
            originals = [(312, height, [0, 0, 0, w, w])]
            return list(panel_bands(record, originals, roof, 0, scan, 0, geo.box(-10, -10, 10, 10),
                                    [] if placed is None else placed))

        self.assertEqual(attempt(), [[-2026, 0, 0, 0, 139, 139, 0, -5000, 3000, 3, 4]])
        for record in [dict(grids=[], bands=[[313, 3, 4]]), dict(grids=[], bands=rec["bands"]*2),
                       dict(grids=[], bands=[[312, 3, 44]]),
                       dict(grids=[], bands=[[312, 3, 0]]), dict(grids=[{}], bands=rec["bands"])]:
            with self.assertRaises(ValueError):
                attempt(record)
        for args in [dict(w=150), dict(height=50), dict(placed=[geo.box(-1,-1,1,1)]), dict(scan=cloud[:2])]:
            with self.assertRaises(ValueError):
                attempt(**args)

    def test_aerial_rechecks_each_original_band(self):
        rec = dict(surveyIds=[1018], surveys={"2023": "a", "2026": "b"})
        a = [2, 15, 0, 66, 30]
        b = [0, -24, 0, 49, 24]
        city = [(1018, 28, a), (1018, 28, b)]
        fitted = [[-2026, *b], [-2026, 3, 14, 0, 61, 29]]
        self.assertTrue(crosscheck_outlines(rec, city, fitted))
        for alt in (dict(rec, surveyIds=[15]), dict(rec, surveys={"2023": "a"})):
            self.assertFalse(crosscheck_outlines(alt, city, fitted))
        for bad in (fitted[:1], [fitted[0]]*2, [[-2026, 19, -40, 0, 49, 24], fitted[1]]):
            self.assertFalse(crosscheck_outlines(rec, city, bad))

    def test_panel_surface_requires_a_dense_parallel_return(self):
        xy = np.mgrid[-4:4:.5, -2:2:.5].reshape(2, -1).T + .18
        pts = np.column_stack([xy, 38.7+.3*xy[:, 0]])
        box = [0, 0, 0, 80, 40]

        def seat(points, **opt):
            return fit_array(rectangle(box), box, None, slab(grade=.3),
                             7.624, points, 0, **opt)

        self.assertIsNone(seat(pts))
        self.assertEqual(seat(pts, glass=True)[-3:], [3000, 0, 3000])
        self.assertIsNone(seat(pts[::12], glass=True))
        self.assertIsNone(seat(pts[xy[:, 0] < 0], glass=True))
        self.assertIsNone(seat(pts, glass=True, rack=True))
        self.assertIsNone(seat(pts+[0, 0, .26], glass=True))
        mixed = pts.copy()
        mixed[::3, 2] -= .78
        self.assertIsNone(seat(mixed, glass=True))
        self.assertIsNone(seat(pts-[0, 0, 1.07], glass=True))

    def test_gap_in_aerial_panels(self):
        grid = dict(size=[6.4, 3.2], pitch=[6.6, 4.1], origin=[1, 2], angle=0,
                    rows=["11.1", "..1"])
        runs = list(grid_boxes(grid))
        self.assertEqual([row[0][0] for row in runs], [2, 1, 1, 1])
        self.assertEqual(runs[0][0][1], [43, 20, 0, 130, 32])
        self.assertEqual(runs[-1][0][1], [142, -21, 0, 64, 32])
        with self.assertRaises(ValueError):
            list(grid_boxes(dict(grid, rows=["?"])))

    def test_only_a_single_observed_rack_spans_a_small_drainage_change(self):
        box = [0, 0, 0, 64, 32]
        left = slab(x1=0, grade=.09)
        faces = np.concatenate([left, slab(x0=0)])
        self.assertIsNone(plane(faces, box))
        self.assertIsNotNone(plane(faces, box, rack=True))
        for other in [slab(x0=.1), slab(x0=0, grade=-.12), slab(x0=0, z=38.2)]:
            self.assertIsNone(plane(np.concatenate([left, other]), box, rack=True))

    def test_pitched_roof_light_needs_surrounding_support(self):
        xy = np.mgrid[-5:5:.5, -5:5:.5].reshape(2, -1).T
        pts = np.column_stack((xy, 33+.78*xy[:, 0]))
        box = [0, 0, 0, 26, 29]
        def fit(p, used):
            return roof_light(box, slab(z=33, grade=.78), 0, p, 0, geo.box(-5,-5,5,5), used)
        used = []
        self.assertEqual(fit(pts, used)[0], -1)
        self.assertIsNone(fit(pts, used))
        self.assertIsNone(fit(pts[np.max(abs(xy),axis=1)<1.45], []))

    def test_paired_lights_need_two_clear_seats_and_independent_observations(self):
        a, b = [-15, 0, 0, 25, 28], [15, 0, 0, 25, 28]
        xy = np.mgrid[-5:5:.5, -5:5:.5].reshape(2, -1).T
        # The two curbs stand above slates on the same pitched plane.
        # Dense returns from their glass can obscure nearby bare roof.
        glass = xy[(np.abs(xy[:, 1]) < 1.4) & (np.abs(xy[:, 0]) < 2.7) &
                   (np.abs(xy[:, 0]) > .22)]
        points = np.vstack((xy, np.repeat(glass, 4, axis=0)))
        pts = np.column_stack((points, 33+.78*points[:, 0]))
        pts[len(xy):, 2] += .87
        g = geo.box(-6, -6, 6, 6)
        plane_a = slab(z=33, grade=.78)
        self.assertIsNone(roof_light(a, plane_a, 0, pts, 0, g, []))
        rec = dict(id="pair", lights=[a, b], pairs=[[0, 1]])
        used = []
        def fit(record=rec, roof=plane_a, p=pts):
            return lights_and_stacks(record, roof, 0, p, 0, g, used)
        self.assertEqual([k[-1] for k in fit()], [87, 87])
        self.assertEqual(len(used), 2)
        used.clear()
        for pair in ([[0, 0]], [[0, 2]], [[0, 1], [0, 1]], [[-1, 0]]):
            with self.assertRaisesRegex(ValueError, "Invalid roof light pair"):
                fit(dict(rec, pairs=pair))
        right = geo.contains_xy(extent(b, .08), pts[:, 0], pts[:, 1])
        with self.assertRaisesRegex(ValueError, "Check light .*15, 0"):
            fit(p=pts[~right])
        self.assertEqual(used, [])
        for other in (slab(x0=0, z=34, grade=.78), slab(x0=0, z=33, grade=.69)):
            with self.assertRaisesRegex(ValueError, "Check light"):
                fit(roof=np.concatenate([slab(x1=0, z=33, grade=.78), other]))
        with self.assertRaisesRegex(ValueError, "Check stack"):
            fit(dict(rec, stacks=[[0, 0, 0, 21, 28, 3730]]))
        self.assertEqual(used, [])

    def test_chimney_fit_requires_a_high_cluster_at_the_observed_position(self):
        roof = slab(z=32, grade=.62)
        g = geo.box(-6, -6, 6, 6)
        pts = np.array([[-.6, .6, 36.4], [-.5, -.6, 36.6], [.5, .6, 36.5],
                        [.5, -.6, 36.4], [.2, .1, 32.5]])
        stack = [0, 0, 0, 22, 26, 3430]
        def fit(p=pts, reading=stack, placed=None):
            return observed_stack(reading, roof, 2, p, .16, g, [] if placed is None else placed)
        used = []
        self.assertEqual(fit(placed=used), [0, *stack[:5], 6200, 0, 3000, 3430, 4])
        self.assertIsNone(fit(placed=used))
        for bad in (pts[1:], pts+[2, 0, 0], pts+[0, 0, 2], np.vstack([pts, [0, 0, 35]])):
            self.assertIsNone(fit(bad))
        self.assertIsNone(fit(reading=[*stack[:5], 3200]))

    def test_aerial_change_missing_image_and_small_sample(self):
        dark = [70, 70, 72, 51, 84, 215, 207]
        gray = [98, 99, 104, 82, 119, 205, 197]
        light = [234, 240, 238, 202, 243, 225, 212]
        self.assertIsNotNone(match([240, gray, dark], True))
        for bad in [[240, light, dark], [240, None, dark], [1200, gray, dark]]:
            self.assertIsNone(match(bad, True))

    def test_two_close_peaks_and_flat_cap(self):
        # A 1.6 ft gap joins both halves in the coarse sweep. The two
        # groups still fit distinct ridges with ample room between them.
        plane = (np.array([0., 0.]), np.array([0., 1.]), np.array([-1., 0.]),
                 25., 9., 19., 4.5, geo.box(0, 0, 19, 9))
        x = np.linspace(-2.5, 2.5, 11)
        z = 7.7-.54*abs(x)
        a, peak, pitch = cap_shape(x, z, 0.)
        np.testing.assert_allclose([a, peak, pitch], [0., 7.7, .54], atol=1e-6)
        self.assertEqual(cap_shape(x, np.full_like(x, 6.5), 0.)[-1], 0.)
        pts = np.array([[-c-xi, y, 25.+zi+.3] for c in (5., 11.6)
                        for xi, zi in zip(x, z) for y in (-.57, .53)])
        pair = sorted(scan(plane, pts, .3))
        self.assertEqual(len(pair), 2)
        np.testing.assert_allclose([group[0] for group in pair], [5., 11.6])
        self.assertEqual(list(scan(plane, pts[:5], .3)), [])
        empty = np.zeros((0, 3, 3))
        self.assertIsNotNone(seat(plane, pair[0], empty, 0.))
        broken = plane[:-1]+(plane[-1].difference(geo.box(4., 1., 4.02, 3.5)),)
        self.assertIsNone(seat(broken, pair[0], empty, 0.))

    def test_wall_sweep_catches_an_existing_dormer(self):
        tri = np.array([[[-5., 0., 0.], [5., 0., 0.], [-5., -2., 8.]]])
        self.assertFalse(intersects(tri, 4, 2, .1, 7., 1.))
        cheek = np.array([[[1.73, 0., 6.4], [1.73, -1.6, 6.4], [1.73, 0., 0.]]])
        self.assertTrue(intersects(cheek, 4, 2, .1, 7., 1.))
        self.assertFalse(intersects(cheek, 4, 1.68, .1, 7., 1.))
        self.assertFalse(intersects(cheek+[0., -2., 0.], 4, 2, .1, 7., 1.))

    def test_quantization_is_relative_to_wall_base(self):
        box = [0, 0, 0, 62, 34]
        # Absolute height and ground are both fractional. Round once.
        self.assertEqual(plane(slab(grade=.525, cross=-.2), box, 7.886), (5250, 2000, 2974))
        a, b, h = plane(slab(grade=.425, cross=.145), [0, 0, 887, 40, 60])
        np.testing.assert_allclose([a/10000, b/10000] @ axes(887), [.425, .145], atol=.0001)
        self.assertEqual(h, 3762)

    def test_entire_outline_including_rim(self):
        box = [0, 0, 0, 60, 32]
        eave = slab(x0=-3.02)
        self.assertTrue(plane(eave, box))
        self.assertIsNone(plane(eave, box, margin=.05))
        ridge = np.concatenate([slab(x1=0, grade=.5), slab(x0=0, grade=-.5)])
        self.assertIsNone(plane(ridge, box))
        hole = np.concatenate([slab(x1=-1.23), slab(x0=-1.14)])
        self.assertIsNone(plane(hole, box))
        tiny = slab(2.7, 2.73, 1.08, 1.15, z=39)
        self.assertIsNone(plane(np.concatenate([slab(), tiny]), box))
        # A floor well below the roof does not invalidate contiguous cover.
        self.assertTrue(plane(np.concatenate([slab(), slab(z=8)]), box))

    def test_sparse_or_incompatible_laser_rejected(self):
        box = [0, 0, 0, 60, 32]
        xy = np.mgrid[-2:3, -1:2].reshape(2, -1).T
        pts = np.column_stack([xy, 37.9 + .3*xy[:, 0]])
        def fit(p, height=31):
            return fit_array(rectangle(box), box, height, slab(grade=.3), 7.624, p, .09)
        self.assertEqual(fit(pts)[-3:], [3000, 0, 3000])
        self.assertIsNone(fit(pts[:4]))
        self.assertIsNone(fit(pts, 22))
        self.assertIsNone(fit(pts + [0, 0, 3]))
        pts[-1, 2] += 5
        self.assertIsNone(fit(pts))

    def test_split_inset_arrays(self):
        shape = geo.box(-10, -5, 10, 5).difference(geo.box(2, 0, 13, 9))
        bands = [rectangle(b) for b in rectangles(shape)]
        self.assertGreaterEqual(len(bands), 2)
        self.assertTrue(all(shape.covers(b) for b in bands))
        self.assertAlmostEqual(geo.union_all(bands).area, sum(b.area for b in bands))

    def test_raised_cluster_requires_distinct_level_top_and_clear_surround(self):
        xy = np.mgrid[-6:6:.5, -6:6:.5].reshape(2, -1).T
        pts = np.column_stack([xy, np.full(len(xy), 32.)])
        center = np.max(np.abs(xy), axis=1) <= .75
        pts[center, 2] = 36
        def stacks(p):
            return list(projections(p, p[:, 2]-32, geo.box(-6, -6, 6, 6), slab(z=32), 2, 0))
        out = stacks(pts)
        self.assertEqual(len(out), 1)
        self.assertEqual(out[0][-3:], [3000, 3400, 9])
        self.assertTrue(geo.box(-6, -6, 6, 6).covers(extent(out[0][:5], .17)))
        self.assertEqual(stacks(pts[center]), [])
        self.assertEqual(stacks(np.vstack([pts, [1.2, .6, 40]])), [])
        pts[center, 2] += np.linspace(-1, 1, center.sum())
        self.assertEqual(stacks(pts), [])


if __name__ == "__main__":
    unittest.main()
