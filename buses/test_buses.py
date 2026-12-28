"""Check the shipped bus files against each other, and the rules on small examples. Offline."""
import json
import math
from pathlib import Path
import unittest

from buses import report
from layers.shapes import local

HERE = Path(__file__).resolve().parent


class Shipped(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.network, cls.routes, cls.stops = report.read()
        cls.summary = json.loads((HERE / "summary.json").read_text(encoding="utf-8"))
        cls.sources = json.loads((HERE / "sources.json").read_text(encoding="utf-8"))

    def test_days(self):
        self.assertEqual(sum(self.network["days"]), len(self.sources["days"]))
        self.assertEqual(sum(self.network["week"]), len(self.sources["days"]))
        self.assertFalse(set(self.sources["skipped"]) & set(self.sources["days"]))

    def test_same_routes_as_the_map(self):
        listed = json.loads((HERE.parent / "data/bus-routes.json").read_text(encoding="utf-8"))["routes"]
        self.assertEqual([r["id"] for r in self.routes["routes"]], sorted((r["id"] for r in listed), key=int))

    def test_blocks_and_routes_add_up_to_the_same_time(self):
        by_block = sum(map(sum, (row for b in self.network["blocks"] for row in b["travel"]["s"])))
        by_route = sum(map(sum, (row for r in self.routes["routes"] for row in r["travel"]["s"])))
        # Blocks used by only a few detours are left off the map.
        self.assertLess(abs(by_block - by_route) / by_route, 0.005)

    def test_parts_never_exceed_the_whole(self):
        rows = self.routes["routes"] + [r for s in self.stops["stops"] for r in s["rows"]]
        for r in rows:
            for group, parts in (("on_time", ("early", "late")), ("headways", ("bunched", "gapped")), ("headways", ("good",))):
                if not r.get(group):
                    continue
                for d, day in enumerate(r[group]["n"]):
                    for h, n in enumerate(day):
                        self.assertLessEqual(sum(r[group][p][d][h] for p in parts), n)
        for r in self.routes["routes"]:
            for scheduled, seen in r["trips"]:
                self.assertLessEqual(seen, scheduled)

    def test_speeds_are_possible(self):
        for b in self.network["blocks"]:
            m, s = (sum(map(sum, b["travel"][k])) for k in "ms")
            self.assertLess(m / s * report.MPH, 45, b["street"])

    def test_slow_stretches_run_along_one_street(self):
        for spot in self.summary["slow_stretches"]:
            blocks = [self.network["blocks"][i] for i in spot["blocks"]]
            self.assertEqual({b["street"] for b in blocks}, {spot["street"]})
            for a, b in zip(blocks, blocks[1:]):
                self.assertLess(math.dist(a["path"][-2:], b["path"][:2]) / 10, 60)
            self.assertLess(spot["slowest_mph"], spot["quick_mph"])

    def test_downloads_match(self):
        for name, text in report.outputs().items():
            self.assertEqual((HERE / name).read_text(encoding="utf-8"), text, name)


class Rules(unittest.TestCase):
    def test_degrees_undo_the_map_projection(self):
        for lon, lat in ((-71.1189, 42.3736), (-71.16, 42.40), (-71.07, 42.36)):
            back = report.degrees(*local(lon, lat))
            self.assertAlmostEqual(back[0], lon, places=5)
            self.assertAlmostEqual(back[1], lat, places=5)

    def test_lost_time_uses_the_block_as_its_own_reference(self):
        steady = {"travel": {"m": [[1000] * 21], "s": [[200] * 21], "n": [[50] * 21]}}
        self.assertAlmostEqual(report.lost_time(steady, 1)[0], 0)
        slow = {"travel": {"m": [[1000] * 21], "s": [[200] * 20 + [500]], "n": [[50] * 21]}}
        self.assertAlmostEqual(report.lost_time(slow, 1)[0], 300)

    def test_waits(self):
        # Gaps of 2 and 18 minutes average 10, but a rider waits 8.2, not 5.
        route = {"headways": {"n": [[20]], "bunched": [[10]], "gapped": [[10]], "s1": [[200]], "s2": [[10 * 4 + 10 * 324]]},
                 "plan": {"p1": [[200]], "p2": [[20 * 100]]}}
        got = report.measures(route, [0])
        self.assertEqual((got["wait"], got["planned_wait"], got["bunched"]), (8.2, 5.0, 50.0))


try:
    import numpy as np
    from buses import network, trace
except ImportError:      # the page and its checks need no packages; the build does
    np = None


@unittest.skipUnless(np is not None, "needs buses/requirements.txt")
class Tracing(unittest.TestCase):
    def line(self):
        lat = np.full(101, 42.37)
        return trace.Line(lat, np.linspace(-71.12, -71.10, 101))

    def test_a_steady_bus_keeps_its_speed(self):
        line = self.line()
        t = np.arange(0, 300, 30.0)
        s = 100 + 5 * t
        xy = np.column_stack([np.interp(s, line.cum, line.xy[:, k]) for k in (0, 1)])
        points = trace.match(line, t, xy, (0, line.length), (25, line.length - 25), lambda now: 100 + 5 * now)
        moves = trace.service(points, xy, 25, line.length - 25)[0]
        self.assertAlmostEqual((moves[:, 3] - moves[:, 2]).sum() / (moves[:, 1] - moves[:, 0]).sum(), 5, places=1)

    def test_smoothing_keeps_the_ends_and_stays_close(self):
        corner = [(0, 0), (500, 0), (500, 500)]
        soft = network.smooth(corner)
        self.assertTrue(np.allclose(soft[0], corner[0]) and np.allclose(soft[-1], corner[-1]))
        self.assertLess(np.hypot(*(soft - (500, 0)).T).min(), 40)


if __name__ == "__main__":
    unittest.main()
