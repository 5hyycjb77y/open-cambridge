"""The terrain comparison is a screen, never a replacement for a rim reading."""
import json
from pathlib import Path
import unittest

from layers.grid_surface_check import classify, load_screen, raster_sample


class TerrainComparisonTests(unittest.TestCase):
    def test_interpolation_and_edges(self):
        raster = [[4, 5], [6, 7]]
        frame = dict(west=10, north=20, step=10, rows=2, cols=2)
        self.assertEqual(raster_sample(raster, frame, 15, 17.5), (5, 3))
        with self.assertRaises(ValueError):
            raster_sample(raster, frame, 9, 17)

    def test_thresholds_and_references(self):
        self.assertEqual(classify(21.65, 10, 11, 20, 1), "within_one")
        self.assertEqual(classify(26.655, 10, 10, 2, .1), "other")  # within 5 using 11.66
        self.assertEqual(classify(27, 10, 10, 2, .1), "conflict")
        self.assertEqual(classify(11, 10, 10, 2, .1), "datum")
        for delta, distance, spread in ((1.1, 3, .1), (0, 20.1, .2), (0, 10, 1.01)):
            self.assertEqual(classify(60, 10, 10 + delta, distance, spread), "insufficient")

    def test_review_cannot_move_to_a_new_snapshot(self):
        sources = json.loads((Path(__file__).resolve().parents[1]/"grid/index.json").read_bytes())["sources"]
        self.assertEqual(len(load_screen(sources)), 96)
        for name in ("boundary", "wet_catch", "wet_manholes", "ELEVATION_DTM_Points"):
            with self.assertRaises(ValueError):
                load_screen({**sources, name: {"sha256": "other"}})
        with self.assertRaises(ValueError):
            load_screen({}, wet_only=True)
