"""Run with python3 -m unittest traffic.scenarios.test_build."""

from collections import Counter
import json
import unittest

from transportation.corridors import DIRECTION_FILLS, build_network
from .build import DIRECTION_SOURCES, ROOT, Network, build, match_legs, readings
from .studies import PERIODS


class TrafficTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        inputs = ROOT / "traffic/inputs"
        network = build_network()
        cls.sensors = json.loads((inputs / "observations.json").read_text())
        cls.daily = json.loads((inputs / "traffic-priors.json").read_text())
        cls.graph = Network(network, cls.daily)
        cls.sites = readings(network, cls.sensors, ROOT / "walk/studies")
        cls.city = build(cls.graph, cls.sites)
        cls.junctions = {j["id"]: j for j in cls.city["junctions"]}
        cls.studies = {j["study"]: j for j in cls.city["junctions"] if j["study"]}

    def test_support(self):
        self.assertEqual(PERIODS[:4], ["weekday-08", "weekday-13", "weekday-17", "weekday-20"])
        self.assertEqual(PERIODS[4::4], ["sat-08", "sun-08"])
        self.assertEqual(len(self.studies), 16)
        self.assertEqual(len(self.sites), 37)
        totals = Counter(b for j in self.junctions.values() for b in j["basis"])
        self.assertEqual(totals, dict(sensor=252, study=44, estimate=1972))
        for jid, site in self.sites.items():
            for key, p in site["profiles"].items():
                self.assertEqual(self.junctions[jid]["v"][PERIODS.index(key)], round(p["entries"]))
                for field in ("approaches", "exits"):
                    total = sum(value for value in p[field].values() if value is not None)
                    self.assertAlmostEqual(total, p["entries"], delta=.01)

    def test_direction_evidence_changes_estimates_only(self):
        network = build_network()
        for road in network["roads"]:
            if road["id"] in DIRECTION_FILLS:
                road["direction"] = "unknown"
        graph = Network(network, self.daily)
        self.assertEqual(graph.daily, self.graph.daily)
        gaps = []
        for old in build(graph, self.sites)["junctions"]:
            current = self.junctions[old["id"]]
            if old["id"] in self.sites:
                self.assertEqual(old, current)
            if old["basis"] == ["unknown"] * 12:
                gaps.append(old["id"])
                self.assertEqual(old["v"], [None] * 12)
                self.assertEqual(current["basis"], ["estimate"] * 12)
                self.assertEqual(current["confidence"], ["low"] * 12)
                self.assertEqual(current["n"], [0] * 12)
        self.assertEqual(len(gaps), 15)
        for road in self.city["roads"]:
            if road["id"] in DIRECTION_FILLS:
                source = DIRECTION_SOURCES[DIRECTION_FILLS[road["id"]][1]]
                self.assertIn(source, [self.city["sources"][i] for i in road["src"]])
            if road["direction"] == "unknown":
                self.assertEqual(road["f"], [None] * 12)
                self.assertEqual(road["r"], [None] * 12)

    def test_broadway_detour_counts_and_evidence(self):
        roads = {road["id"]: road for road in self.city["roads"]}
        for n in (2, 3, 4):
            road = roads[f"Broadwa_{n}"]
            self.assertEqual(road["f"], [0] * 12)
            self.assertGreater(min(road["r"]), 0)
            self.assertIn(DIRECTION_SOURCES["detour"], [self.city["sources"][i] for i in road["src"]])
        ames = self.junctions[roads["Broadwa_3"]["to"]]
        self.assertEqual(ames["name"], "Broadway & Ames St")
        self.assertIn(DIRECTION_SOURCES["detour"], [self.city["sources"][i] for i in ames["src"]])
        self.assertEqual(ames["v"], [a + b for a, b in zip(roads["Ames_St_4"]["f"], roads["Broadwa_4"]["r"])])

    def test_study_counts_once(self):
        j = self.studies["broadway-prospect"]
        p = self.sites[j["id"]]["profiles"]["weekday-08"]
        self.assertEqual(p["approaches"], dict(N=457, E=360, S=368, W=433))
        self.assertEqual(p["exits"], dict(N=294, E=475, S=456, W=393))
        self.assertEqual(j["v"][0], 1618)
        self.assertEqual(j["basis"], ["study"] * 3 + ["estimate"] * 9)
        self.assertEqual(self.studies["hampshire"]["basis"][:4], ["study", "estimate", "study", "estimate"])
        self.assertEqual(self.studies["broadway-hampshire"]["v"][0], 889)
        for slug in ("broadway-trowbridge", "kirkland-quincy"):
            s = self.sites[self.studies[slug]["id"]]
            self.assertNotIn("N", s["profiles"]["weekday-08"]["approaches"])

    def test_sensor_caveats(self):
        sensors = [s for s in self.sensors["sites"] if any(p["entries"] is not None for p in s["profiles"].values())]
        self.assertEqual(len(sensors), 21)
        third = next(j for j in self.junctions.values() if j["name"] == "Cambridge St & Third St")
        self.assertEqual(third["v"], [1123, 1004, 1312, 768, 539, 1014, 1037, 818, 417, 979, 895, 697])
        self.assertEqual(third["n"], [8] * 4 + [3] * 8)
        thin = next(j for j in self.junctions.values() if j["n"][8] == 2)
        self.assertIn("Portland", thin["name"])
        self.assertEqual(thin["confidence"][8], "low")
        garden = next(j for j in self.junctions.values() if "Garden St & Massachusetts" in j["name"]
                      and j["basis"][0] == "sensor")
        self.assertEqual(garden["confidence"], ["low"] * 12)
        self.assertEqual(match_legs(self.sites[garden["id"]], self.graph.arms[garden["id"]]), {})
        self.assertIn("northbound", self.city["sources"][garden["src"][0]]["note"])

    def test_offset_and_diagonal_legs(self):
        j = next(j for j in self.junctions.values() if j["name"].startswith("Binney St & Fulkerson"))
        legs = match_legs(self.sites[j["id"]], self.graph.arms[j["id"]])
        self.assertEqual({rid: leg for (rid, _), leg in legs.items()},
                         dict(Binney_St_8="NW", Galilei_Way_2="W", Fulkers_St_1="N", Binney_St_6="E"))

    def test_daily_scope(self):
        self.assertEqual(len(self.graph.daily), 23)
        self.assertIn("Hawthor_St_1", self.graph.daily)
        self.assertFalse(any(rid.startswith(("Memoria_Dr_", "Western_Ave_")) for rid in self.graph.daily))
        self.assertTrue(all(.8125 <= factor <= 1.25 for _, factor in self.graph.daily.values()))
        without = dict(self.daily, priors=[])
        model = build(Network(build_network(), without), self.sites)
        for j in model["junctions"]:
            if j["id"] in self.sites:
                self.assertEqual(j["v"], self.junctions[j["id"]]["v"])

    def test_whole_site_holdout(self):
        jid = self.studies["broadway-prospect"]["id"]
        training = {k: v for k, v in self.sites.items() if k != jid}
        hidden = build(self.graph, training)
        j = next(j for j in hidden["junctions"] if j["id"] == jid)
        self.assertEqual(j["basis"], ["estimate"] * 12)
        self.assertNotIn(self.sites[jid]["source"], hidden["sources"])
        roads = {r["id"]: r for r in hidden["roads"]}
        for i, value in enumerate(j["v"]):
            incoming = [roads[r["id"]]["f" if end else "r"][i] for r, end in self.graph.arms[jid]]
            self.assertEqual(value, sum(incoming))
