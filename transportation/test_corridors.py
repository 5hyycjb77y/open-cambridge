"""Offline regression checks for traffic geography, not volumes or turn legality."""

from collections import Counter, defaultdict
from itertools import pairwise
import unittest

from transportation import corridors


class CorridorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        network = corridors.build_network()
        cls.roads = {r["id"]: r for r in network["roads"]}
        cls.junctions = {j["id"]: j for j in network["junctions"]}
        cls.studies = {j["study"]: j for j in network["junctions"] if j["study"]}
        cls.arms = defaultdict(set)
        for road in network["roads"]:
            for end in ("from", "to"):
                if road[end] is not None:
                    cls.arms[road[end]].add(road["id"])

    def test_city_classes_and_geometry(self):
        self.assertEqual(Counter(r["roadClass"] for r in self.roads.values()), {1: 284, 2: 633, 0: 178})
        self.assertLessEqual(corridors.APPROACHES, self.roads.keys())
        self.assertLessEqual(corridors.CONNECTORS, {r["name"] for r in self.roads.values()})
        self.assertNotIn("Weeks_Foo_1", self.roads)
        for road in self.roads.values():
            self.assertGreaterEqual(len(road["xy"]), 2)
            self.assertTrue(all(a != b for a, b in pairwise(road["xy"])))
            for x, y in road["xy"]:
                self.assertTrue(-14000 < x < 12000 and -10000 < y < 10000)
        self.assertGreater(len(self.roads["Memoria_Dr_1"]["xy"]), 10)
        self.assertEqual(self.roads["Chauncy_St_2"]["xy"][-1], [-3288.8, 349.5])

    def test_external_arms_only(self):
        self.assertEqual(set(self.arms), set(self.junctions))
        for key, arms in self.arms.items():
            self.assertGreaterEqual(len(arms), 3)
            self.assertEqual({self.roads[r]["name"] for r in arms},
                             set(self.junctions[key]["name"].split(" & ")))
        for group in corridors.GROUPS:
            for key in group:
                self.assertIsNone(self.roads[key]["from"])
                self.assertIsNone(self.roads[key]["to"])
        self.assertEqual(self.arms[self.roads["Concord_Tpk_3"]["from"]],
                         {"Concord_Tpk_3", "Concord_Tpk_7", "Alewife-B_Pkwy_12",
                          "Alewife-B_Pkwy_13", "Alewife-B_Pkwy_4", "Alewife-T-S-A_Rd_2"})

    def test_study_arms_and_offsets(self):
        self.assertEqual(len(self.studies), 16)
        for slug, point in (("broadway-fayette", [1962.8, -2602.1]),
                            ("cambridge-warren", [6398.6, -2104.4]),
                            ("cambridge-lambert", [6775.6, -2167.6])):
            self.assertEqual(self.studies[slug]["xy"], point)
            self.assertEqual(len(self.arms[self.studies[slug]["id"]]), 4)
        for slug in ("broadway-trowbridge", "kirkland-quincy", "broadway-hampshire"):
            self.assertEqual(len(self.arms[self.studies[slug]["id"]]), 3)
        self.assertIn("Columbi_St_17", self.arms[self.studies["cambridge-webster"]["id"]])
        self.assertEqual(self.studies["hampshire"]["xy"], [3531.8, -2085.4])
        self.assertEqual(self.studies["cambridge"]["xy"], [3755.5, -1655.2])

    def test_topology_not_node_numbers(self):
        prospect = self.studies["broadway-prospect"]["id"]
        self.assertEqual(self.roads["Broadwa_20"]["from"], prospect)
        self.assertEqual(self.roads["Broadwa_21"]["to"], prospect)
        self.assertNotEqual(self.roads["Hampshi_St_17"]["to"], self.roads["Hampshi_St_18"]["from"])
        self.assertEqual(self.arms[self.roads["Third_St_15"]["to"]],
                         {"Cambrid_St_3", "Cambrid_St_4", "Third_St_14", "Third_St_15"})
        self.assertEqual(self.roads["Third_St_15"]["roadClass"], 0)

    def test_grade_separation(self):
        for first, second in (("Main_St_1", "Memoria_Dr_29"), ("Brookli_St_23", "Memoria_Dr_1")):
            a, b = self.roads[first], self.roads[second]
            self.assertTrue(corridors.LineString(a["xy"]).crosses(corridors.LineString(b["xy"])))
            self.assertFalse(({a["from"], a["to"]} & {b["from"], b["to"]}) - {None})
        self.assertEqual(self.arms[self.roads["JFK_St_1"]["to"]],
                         {"JFK_St_1", "Memoria_Dr_38", "Memoria_Dr_39", "Anderso_Bri_1"})

    def test_directions_follow_polyline_order(self):
        for key, direction in (("Broadwa_21", "both"), ("Trowbri_St_4", "forward"),
                               ("Windsor_St_15", "reverse"), ("Massach_Ave_18", "both"),
                               ("Memoria_Dr_1", "unknown"), ("Cambrid_St_1", "unknown"),
                               ("River_St_15", "reverse"), ("River-S_Bridge_1", "both"),
                               ("Massach_Ave_119", "forward"), ("Memoria_Dr_8", "forward")):
            self.assertEqual(self.roads[key]["direction"], direction)
        self.assertEqual(Counter(r["direction"] for r in self.roads.values()),
                         {"forward": 129, "reverse": 181, "both": 773, "unknown": 12})

    def test_temporary_broadway_detour(self):
        links = [self.roads[f"Broadwa_{n}"] for n in range(1, 6)]
        self.assertEqual([r["direction"] for r in links], ["both", "reverse", "reverse", "reverse", "both"])
        for east, west in zip(links, links[1:]):
            self.assertEqual(east["xy"][-1], west["xy"][0])
            self.assertGreater(west["xy"][0][0], west["xy"][-1][0])

    def test_supplemental_motor_directions(self):
        self.assertEqual(len(corridors.DIRECTION_FILLS), 21)
        for key in corridors.DIRECTION_FILLS:
            road = self.roads[key]
            self.assertTrue(road["from"] or road["to"], key)
            self.assertNotEqual(road["direction"], "unknown", key)
        one_way = {key: self.roads[key]["direction"] for key in corridors.DIRECTION_FILLS
                   if self.roads[key]["direction"] != "both"}
        self.assertEqual(one_way, {
            "Broadwa_2": "reverse", "Chauncy_St_2": "reverse",
            "Memoria_Dr_48": "forward", "Memoria_Dr_51": "reverse",
            "Mt-A_St_1": "reverse", "Mt-A_St_43": "reverse",
        })
        self.assertEqual(self.roads["Broadwa_2"]["from"], self.roads["Broadwa_1"]["to"])
        self.assertEqual(self.roads["Memoria_Dr_48"]["to"], self.roads["Memoria_Dr_51"]["to"])
        self.assertEqual(self.roads["Cambrid_St_32-1"]["to"], self.roads["Cambrid_St_32"]["from"])
