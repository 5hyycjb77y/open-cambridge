"""Offline checks for the Central Square geometry snapshot."""
import csv
import json
import math
import unittest

from layers import check


class CentralTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = check.load()
        cls.layer = cls.catalog["layers"]["central-transit"]
        cls.data = json.loads((check.ROOT / "data/central-transit.json").read_text())

    def test_optional_geometry_with_separate_source_dates(self):
        check.validate(self.catalog)
        self.assertEqual(self.layer["kind"], "geometry")
        self.assertEqual(self.layer["status"], "published")
        self.assertTrue(self.layer["optional"])
        self.assertEqual(self.layer["depends"], [])
        with (check.ROOT / self.catalog["source_register"]).open(encoding="utf-8", newline="") as f:
            dates = {s["layer"]: s for s in csv.DictReader(f)}
        sources = self.data["sources"]
        self.assertEqual({s["layer"] for s in sources.values()}, set(self.layer["sources"]))
        for name, source in sources.items():
            row = dates[source["layer"]]
            self.assertRegex(source["sha256"], r"^[0-9a-f]{64}$")
            self.assertIn(source["publisher"], {"City of Cambridge GIS", "MassGIS"})
            self.assertEqual(row["source"].lower(), source["dictionary"].lower())
            if name in ("Bus_Shelters", "Subway_Headhouses"):
                self.assertEqual(row["date"], " and ".join(source["aerial_capture"]))
                self.assertEqual(row["date_type"], "basemap flights")
            else:
                self.assertEqual(row["date"], source.get("edition") or source["dictionary_modified"])

    def assert_local(self, point):
        east, north = point
        self.assertTrue(1300 < east < 2800 and -5100 < north < -3800, point)
        self.assertEqual(point, [round(east, 1), round(north, 1)])

    def test_connected_street_and_generalized_rail(self):
        for key in ("crs", "unit", "origin_east_north"):
            self.assertEqual(self.data["grid"][key], self.catalog["city_grid"][key])
        roads, nodes = self.data["roads"], self.data["intersections"]
        self.assertEqual([n["node"] for n in nodes], [1777, 1751, 1706, 1686, 1660, 1649, 1624])
        self.assertEqual([s["id"] for s in roads], [f"Massach_Ave_{i}" for i in range(17, 23)])
        self.assertEqual(roads[1]["direction"], "unknown")
        for road, a, b in zip(roads, nodes, nodes[1:]):
            self.assertEqual((road["from_node"], road["to_node"]), (a["node"], b["node"]))
            line = road["line"]
            self.assertEqual((line[0], line[-1]), (a["point"], b["point"]))
            for point in line:
                self.assert_local(point)
            metres = sum(math.dist(u, v) for u, v in zip(line, line[1:])) * 1200 / 3937
            self.assertAlmostEqual(metres, road["length_m"], delta=0.15)
        rail = self.data["rail_context"]
        self.assertEqual((rail["label"], rail["grade"]), ("Red", 7))
        self.assertGreaterEqual(len(rail["line"]), 2)
        for point in rail["line"]:
            self.assert_local(point)

    def test_structure_outlines_and_heights(self):
        for group in ("headhouses", "shelters"):
            features = self.data[group]
            self.assertEqual(len(features), 6)
            self.assertEqual(len({s["objectid"] for s in features}), 6)
            for s in features:
                ring = s["ring"]
                self.assertEqual(ring[0], ring[-1])
                self.assertGreater(s["top_gl_ft"], 0)
                self.assertNotIn("nearest_point", s)
                self.assert_local(s["center"])
                for point in ring:
                    self.assert_local(point)
                # Use area-weighted centroids. Rounding vertices may shift a few inches.
                edges = [(x, y, u, v, x*v - y*u) for (x, y), (u, v) in zip(ring, ring[1:])]
                twice_area = sum(c for x, y, u, v, c in edges)
                self.assertAlmostEqual(abs(twice_area) / 2 * (1200 / 3937)**2,
                                       s["derived_area_m2"], delta=0.2)
                center = [sum((e[i] + e[i+2]) * e[4] for e in edges) / (3 * twice_area)
                          for i in (0, 1)]
                self.assertLess(math.dist(s["center"], center), 0.25)
        self.assertEqual({s["objectid"]: s["city_stop_id"] for s in self.data["shelters"]
                          if s["city_stop_id"]}, {25: "71", 26: "104"})


if __name__ == "__main__":
    unittest.main()
