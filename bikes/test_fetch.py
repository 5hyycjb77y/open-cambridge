"""Offline checks of the inputs saved by fetch.py.

    python3 -m unittest bikes/test_fetch.py
"""
import gzip, json, pathlib, sys, unittest

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "traffic"))
import build  # noqa: E402



def load(name):
    path = HERE / "inputs" / name
    return json.loads(path.read_bytes() if path.exists() else gzip.decompress(path.with_name(name + ".gz").read_bytes()))


# The map in local feet, from build.VIEW. Written out so these checks do not need pyproj.
LEFT, BOTTOM, RIGHT, TOP = -13300, -9750, 13300, 9750


class Facilities(unittest.TestCase):
    data = load("bike-facilities.json")

    def test_lines(self):
        self.assertGreater(len(self.data["lines"]), 500)
        for street, kind, details, line in self.data["lines"]:
            self.assertEqual(len(line) % 2, 0)
            self.assertGreaterEqual(len(line), 4, street)
            self.assertTrue(all(LEFT - 3000 < x < RIGHT + 3000 for x in line[::2]) and all(BOTTOM - 3000 < y < TOP + 3000 for y in line[1::2]), (street, kind))

    def test_only_built(self):
        # The City plans a path along the Grand Junction railroad. Only its north end is built.
        south = [line for street, _, _, line in self.data["lines"] if "Grand Junction" in street and min(line[1::2]) < -6000]
        self.assertEqual(south, [])

    def test_paths_and_contraflow(self):
        kinds = [r[1] for r in self.data["lines"]]
        self.assertGreater(kinds.count("Bike Path/Multi-Use Path"), 90)
        self.assertGreater(sum("Contra-flow" in k for k in kinds), 8)


class Ends(unittest.TestCase):
    data = load("ends.json")

    def test_segments_match_the_street_file(self):
        self.assertEqual(set(self.data["segments"]), {s["id"] for s in build.load_streets() if s["street"]})

    def test_totals(self):
        homes, jobs = (sum(v[i] for v in self.data["segments"].values()) for i in (0, 1))
        self.assertTrue(50000 < homes < 65000, homes)
        self.assertTrue(110000 < jobs < 180000, jobs)
        self.assertTrue(all(v[0] >= 0 and v[1] >= 0 for v in self.data["segments"].values()))

    def test_zones(self):
        zones, inside = self.data["zones"], self.data["cambridge_zones"]
        self.assertTrue(all(0 <= v[2] < inside for v in self.data["segments"].values()))
        self.assertTrue(all(LEFT < x < RIGHT and BOTTOM < y < TOP for _, x, y in zones[:inside]))
        self.assertTrue(all(name for name, *_ in zones))
        self.assertEqual(len({z[0] for z in zones}), len(zones))

    def test_flows(self):
        inside, count = self.data["cambridge_zones"], len(self.data["zones"])
        for home, work, people in self.data["flows"]:
            self.assertTrue(0 <= home < count and 0 <= work < count and people > 0)
        kinds = [(h < inside, w < inside) for h, w, _ in self.data["flows"]]
        self.assertEqual(set(kinds), {(True, True), (True, False), (False, True), (False, False)})
        self.assertEqual(len({(h, w) for h, w, _ in self.data["flows"]}), len(kinds))

    def test_outside_zones(self):
        """Block groups near the city line, towns farther away, nothing beyond reach."""
        inside, zones = self.data["cambridge_zones"], self.data["zones"]
        near = [z for z in zones[inside:] if z[0][0].isdigit()]
        towns = [z for z in zones[inside:] if not z[0][0].isdigit()]
        self.assertGreater(len(near), 300)
        self.assertGreater(len(towns), 20)
        # 4 and 12 miles from the city line, plus up to 16,500 ft from the middle of the map to that line.
        self.assertTrue(all((x * x + y * y) ** 0.5 < 4 * 5280 + 16500 for _, x, y in near))
        self.assertTrue(all((x * x + y * y) ** 0.5 < 12 * 5280 + 16500 for _, x, y in towns))

    def test_through_trips_cross_the_city(self):
        """The two ends of a trip between outside places lie on different sides of the map's middle."""
        inside, zones = self.data["cambridge_zones"], self.data["zones"]
        for home, work, _ in self.data["flows"]:
            if home >= inside and work >= inside:
                (_, ax, ay), (_, bx, by) = zones[home], zones[work]
                self.assertTrue(min(ax, bx) < RIGHT and max(ax, bx) > LEFT and min(ay, by) < TOP and max(ay, by) > BOTTOM)

    def test_no_trips_are_saved(self):
        """Bluebikes does not allow sharing its trips as a dataset."""
        self.assertFalse([p.name for p in (HERE / "inputs").iterdir() if p.suffix in (".npz", ".zip")])


if __name__ == "__main__":
    unittest.main()
