"""Source, queue and resume tests. No downloads or modeling dependencies."""
import hashlib
import json
from pathlib import Path
import struct
import tempfile
import unittest
from unittest.mock import patch

import close_review as review
import identity
import made


class PackedPanes(unittest.TestCase):
    @staticmethod
    def check(*rows):
        data = b"preceding geometry" + b"".join(struct.pack("<7f", *row) for row in rows)
        return review.pane_overlaps(data, len(rows))

    def test_gilmore_estimate_over_same_plane(self):
        # 10 Gilmore, the two rectangles on the right wall. Projecting
        # the narrower one onto the wider one gives a 1.08 by 2.54 ft lap.
        a = (-7.837718, -9.370047, 6.7, .131282, -.991345, 1.08, 4.34)
        b = (-7.837718, -9.370047, 5.3, .131282, -.991345, 1.98, 3.94)
        result = self.check(a, b)
        self.assertEqual(result, [dict(panes=[0, 1], width_ft=1.08, height_ft=2.54,
                                      depth_ft=0.0, coplanar=True)])
        self.assertEqual(self.check(b, a), result)

    def test_different_depths_are_reported_separately(self):
        a = (1, 0, 6, .6, .8, 3, 5)
        # Two feet along the wall and .12 ft outward. Overlap is one
        # foot horizontally and four vertically in the wall plane.
        b = (1 - 1.6 + .072, 1.2 + .096, 7, .6, .8, 3, 5)
        result = [dict(panes=[0, 1], width_ft=1, height_ft=4, depth_ft=.12, coplanar=False)]
        self.assertEqual(self.check(a, b), result)
        self.assertEqual(self.check(b, a), result)

    def test_adjacent_lights_and_bay_returns_stay_clear(self):
        first = (1, 0, 2, 0, -1, 2, 4)
        self.assertEqual(self.check(), [])
        self.assertEqual(self.check(first), [])
        for second in ((3, 0, 2, 0, -1, 2, 4), (1, 0, 6, 0, -1, 2, 4),
                       (1, 0, 5.95, 0, -1, 2, 4), (1, .4, 2, 0, -1, 2, 4),
                       (1, 0, 2, 0, 1, 2, 4), (1, 0, 2, .6, -.8, 2, 4)):
            with self.subTest(second=second):
                self.assertEqual(self.check(first, second), [])


class Recheck(unittest.TestCase):
    def setUp(self):
        files = tempfile.TemporaryDirectory()
        self.addCleanup(files.cleanup)
        root = Path(files.name)
        change = patch.object(review, "HERE", root)
        change.start()
        self.addCleanup(change.stop)
        self.d = root / "work" / "2"
        self.d.mkdir(parents=True)
        (root / "specs").mkdir()
        self.saved = root / "specs" / "2.json"
        self.source = ("survey", {2: ("block", "lot")})
        self.looks = {"2": ["block", "wood", "#abcdef"]}
        image = self.d / "photo-0.png"
        image.write_bytes(b"local image")
        photo = dict(file=image.name, url=identity.COLLECTIONS[0]["url"] + "1.jpg", taken="",
                     sha256="1" * 64, prepared_sha256=hashlib.sha256(image.read_bytes()).hexdigest(), size=[64, 32])
        common = dict(snapshot="survey", row=2, lot="lot", building_id="block",
                      frame=dict(epsg=2249, origin=[0, 0], x_axis_deg=10, z0_navd88_ft=5))
        self.facts = dict(common, photos=[photo], laser="laser")
        self.record = dict(common, sources=dict(photos=[photo.copy()], laser="laser"),
                           cameras={"photo-0": {"size": [64, 32]}}, spec={"photos": {"photo-0": {}}},
                           made_with={"reading": {"by": "person"}})
        self.saved.write_text(json.dumps(self.record))
        (self.d / "facts.json").write_text(json.dumps(self.facts))
        (self.d / "points.npy").write_bytes(b"survey")
        (self.d / "spec.json").write_text(json.dumps(self.record["spec"]))
        reader = dict(reading={"by": "person"}, spec=made.digest(json.dumps(self.record["spec"], sort_keys=True).encode()))
        (self.d / "reader.json").write_text(json.dumps(reader))

    def run_row(self):
        return review.review(2, self.source, self.looks, "kit", True)

    def test_source_and_coordinate_frame_must_match_before_a_build(self):
        review.sources(2, self.record, self.facts, self.source, self.d)
        for key, replacement in (
            ("row", 3), ("lot", "elsewhere"), ("building_id", "neighbor"),
            ("frame", dict(self.record["frame"], x_axis_deg=1)), ("snapshot", "other"),
            ("cameras", {}), ("cameras", {"photo-0": {"size": [32, 64]}}),
        ):
            with self.subTest(key=key), self.assertRaises(ValueError):
                review.sources(2, dict(self.record, **{key: replacement}), self.facts, self.source, self.d)
        self.record["sources"]["photos"][0]["sha256"] = "2" * 64
        with self.assertRaises(ValueError):
            review.sources(2, self.record, self.facts, self.source, self.d)

    def test_do_not_replace_different_credits_or_edits(self):
        (self.d / "reader.json").write_text("{}")
        with self.assertRaisesRegex(ValueError, "credits"):
            self.run_row()
        (self.d / "spec.json").write_text("{}")
        with self.assertRaisesRegex(ValueError, "local edits"):
            self.run_row()

    def test_holds_are_additive_and_never_waive_the_gate(self):
        gate = {"pass": True, "why": []}
        build = "36 parts, watertight True, 18 triangles, loose pieces none"
        openings = {"window": 3}
        self.assertEqual(review.findings(gate, build, openings), [])
        self.assertTrue(review.findings(gate, build, {}))
        self.assertTrue(review.findings(gate, build.replace("True", "False"), openings))
        self.assertTrue(review.findings(gate, build.replace("none", "[1]"), openings))
        self.assertTrue(review.findings(gate, "missing build line", openings))
        self.assertTrue(review.findings(dict(gate, off_the_wall=["bay"]), build, openings))
        failed = {"pass": False, "why": ["roof"], "buried": ["door"]}
        reasons = review.findings(failed, build, openings)
        self.assertEqual(len(reasons), 2)
        self.assertIn("roof", reasons)
        self.assertEqual(failed["why"], ["roof"])

    def test_resume_separates_the_grid_fit_from_an_ordinary_preview(self):
        for name in review.RESULTS:
            path = self.d / name
            if not path.exists():
                path.write_bytes(b"local outputs")
        with patch.object(review, "rebuild", return_value={"row": 2, "status": "inspect"}) as rebuild:
            self.run_row()
            for repeat in (False, True):
                result = review.review(2, self.source, self.looks, "kit", True, fit_grid=True)
                self.assertEqual(result.get("resumed", False), repeat)
            self.assertTrue(rebuild.call_args.kwargs["fit_grid"])
            self.assertEqual(rebuild.call_count, 2)
            self.assertNotIn("resumed", self.run_row())

    def test_resume_rechecks_image_and_hashes_inputs_and_products(self):
        for name in review.RESULTS:
            file = self.d / name
            if not file.exists():
                file.write_bytes(b"local outputs")
        with patch.object(review, "rebuild", return_value={"row": 2, "status": "hold"}) as rebuild:
            self.assertNotIn("resumed", self.run_row())
            self.assertTrue(self.run_row()["resumed"])
            self.assertEqual(self.run_row()["status"], "hold")
            self.assertEqual(rebuild.call_count, 1)
            for name in ("points.npy", "mesh.npz", "drape.png", "parts.pkl"):
                (self.d / name).write_bytes(b"changed")
                self.assertNotIn("resumed", self.run_row())
            self.looks["2"][2] = "#000000"
            self.assertNotIn("resumed", self.run_row())
            (self.d / "photo-0.png").write_bytes(b"other image")
            with self.assertRaisesRegex(ValueError, "edited local photo"):
                self.run_row()
            self.assertEqual(rebuild.call_count, 6)


if __name__ == "__main__":
    unittest.main()
