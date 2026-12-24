import unittest
import bridge


class BridgeTest(unittest.TestCase):
    demo = dict(Walk="Oxford St", Position="Street front", Parcel="ML 2-3", **{"Building ID": "Bldg 1-2"})
    city = dict(building_id="1-2", map_lot="2-3", primary_loc_id="F_123", building_row="6", inspect="example")

    def test_ambiguous_city_or_demo(self):
        for a, b in [(1, 2), (2, 1)]:
            rows = list(bridge.join([self.demo] * a, [self.city] * b))
            self.assertEqual(len(rows), a)
            for row in rows:
                self.assertEqual(row[4:8], ["ambiguous", "", "", ""])

    def test_different_lot(self):
        wrong = dict(self.city, map_lot="2-4")
        self.assertEqual(next(bridge.join([self.demo], [wrong]))[4:8], ["unmatched", "", "", ""])
        self.assertEqual(next(bridge.join([self.demo], [wrong, self.city]))[4], "matched")

    def test_changed_source(self):
        with self.assertRaises(ValueError):
            bridge.read(b"changed", bridge.DEMO_HASH, "demo")


if __name__ == "__main__":
    unittest.main()
