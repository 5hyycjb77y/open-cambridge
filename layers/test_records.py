"""Regression cases from the published snapshot, including ambiguous matches."""
import hashlib
import json
import unittest

import reviews
from layers.records import ROOT, Snapshot


class RecordTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.city = Snapshot()

    def get(self, row):
        return self.city.footprint(row, snapshot=reviews.SNAPSHOT)

    def test_recorded_and_mapped_area_are_separate(self):
        record = self.get(6156)
        self.assertEqual(record["building_id"], "435-10")
        self.assertEqual(record["model_source_date"], "2010-04-14")
        self.assertIn("peak_gap_5ft", record["flags"])
        lot, = record["overlaps"]
        self.assertEqual(lot["cdd_land_area_sqft"], 7472)
        self.assertEqual(lot["gis_area_sqft"], 7316.924)
        self.assertEqual(lot["loc_id"], record["primary_loc_id"])

    def test_repeated_city_id(self):
        rows = self.city.find("129-7")
        self.assertCountEqual(rows, [18197, 18198])
        self.assertNotEqual(self.get(rows[0])["primary_loc_id"], self.get(rows[1])["primary_loc_id"])
        self.assertIsNone(self.get(18198)["model_source_date"])

    def test_multiple_and_missing_parcels(self):
        self.assertEqual(len(self.get(689)["overlaps"]), 4)
        self.assertEqual(self.get(39)["overlaps"], [])
        self.assertIsNone(self.get(39)["primary_loc_id"])

    def test_foreign_snapshot_and_missing_row(self):
        with self.assertRaises(ValueError):
            self.city.footprint(6156, snapshot="another-city")
        with self.assertRaises(KeyError):
            self.get(18210)

    def test_starter_matches_release(self):
        folder = ROOT / "examples/berkshire"
        info = json.loads((folder / "index.json").read_bytes())
        for path, digest in info["inputs_sha256"].items():
            self.assertEqual(hashlib.sha256((ROOT / path).read_bytes()).hexdigest(), digest, path)
        tile, = info["tiles"]
        for asset in (tile["json"], tile["glb"]):
            path = folder / asset["file"]
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), asset["sha256"])

    def test_entire_starter_block(self):
        tile = json.loads((ROOT / "examples/berkshire/7_3.json").read_bytes())
        for b in tile["buildings"]:
            record = self.get(b["source_row"])
            self.assertEqual(record["building_id"], b["building_id"])
            self.assertEqual(record["footprint_layer_revision"], b["layer_revision"])
            first = tile["lots"][b["overlaps"][0][0]]
            self.assertEqual(record["primary_loc_id"], first["loc_id"])
            self.assertCountEqual([p["parcel_globalid"] for p in record["overlaps"]],
                                  [key for key, area in b["overlaps"]])

    def test_all_primary_parcels_resolve(self):
        for key in self.city.rows():
            self.get(key)
