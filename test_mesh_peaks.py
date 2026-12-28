"""The City peak can belong to a taller part of a connected complex."""
import csv
from pathlib import Path
import sys
import unittest

from shapely import STRtree, box
import numpy as np

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "walk"))
from make_meshes import peak_check, shared_peaks


class MeshPeaks(unittest.TestCase):
    def test_shared_peak_only_excuses_a_lower_model(self):
        self.assertEqual(peak_check(55.4, 100.8, True), "shared")
        self.assertEqual(peak_check(55.4, 100.8, False), "conflict")
        self.assertEqual(peak_check(123.4, 72.7, True), "conflict")
        self.assertEqual(peak_check(103.8, 100.8, True), "agrees")
        self.assertEqual(peak_check(40, None, False), "agrees")

    def test_every_elevation_must_repeat_on_an_adjoining_footprint(self):
        shapes = np.array([box(0, 0, 10, 10), box(10, 0, 20, 10), box(20, 0, 30, 10), box(50, 0, 60, 10)])
        same = (27.1, 71.1, 127.9, 44.0, 100.8)
        data = [["a", 100.8, "BLDG", [], row] for row in range(1, 5)]
        levels = {1: same, 2: same, 3: (20.0,) + same[1:], 4: same}
        self.assertEqual(shared_peaks(data, shapes, STRtree(shapes), levels), {1, 2})

    def test_registry_and_review_table_flag_the_same_rows(self):
        with (ROOT / "walk/tiles/models.csv").open() as file:
            kept = {r["row"] for r in csv.DictReader(file) if r["footprint_peak_ft"] and
                    peak_check(float(r["peak_above_ground_ft"]), float(r["footprint_peak_ft"]), True) == "shared"}
        with (ROOT / "data/building-dates.csv").open() as file:
            flagged = {r["building_row"] for r in csv.DictReader(file) if "shared_footprint_peak" in r["review_flags"].split("|")}
        self.assertEqual(kept, flagged)
        self.assertEqual(len(kept), 226)
        self.assertLessEqual({"17015", "17013", "16780", "16782", "17005", "17008"}, kept)
        self.assertFalse({"15509", "17092"} & kept)


if __name__ == "__main__":
    unittest.main()
