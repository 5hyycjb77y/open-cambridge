"""Offline checks of the bike estimates in inputs/counts.json.gz. Run with python3 bikes/test_sanitize.py."""
import datetime, gzip, json, math, pathlib, sys, tempfile, unittest

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sanitize


class Shipped(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.counts = json.loads(gzip.decompress(sanitize.OUTPUT.read_bytes()))
        cls.source = json.loads(gzip.decompress(sanitize.SOURCE.read_bytes()))

    def test_shape(self):
        places = self.counts["places"]
        self.assertEqual(len(places), 45)
        self.assertEqual(sum(len(p["movements"]) for p in places if p["sensor"]), 211)
        self.assertEqual(sum(len(p["movements"]) for p in places[20:29]), 173)
        self.assertEqual(len({p["slug"] for p in places}), 45)
        for p in places:
            self.assertTrue(42.35 < p["lat"] < 42.41 and -71.17 < p["lng"] < -71.06, p["name"])
            for key in ("code", "label"):
                self.assertEqual(len({m[key] for m in p["movements"]}), len(p["movements"]), p["name"])
            for m in p["movements"]:
                self.assertEqual(len(m["v"]), 12 * 7 * 96)
                self.assertTrue(all(isinstance(v, int) and v >= 0 for v in m["v"]), (p["name"], m["label"]))

    def test_no_sensor_places_keep_every_counted_bike(self):
        for city_name, (name, slug, _) in sanitize.UNSENSED.items():
            place = next(p for p in self.counts["places"] if p["slug"] == slug)
            cells = [c[:3] for m in place["movements"] for c in m["city"]]
            counted = [c for c in self.source["city_counts"][sanitize.FILL_DAY][city_name] if sum(c[3])]
            self.assertEqual(sorted(cells), sorted(c[:3] for c in counted), name)
            # The estimate for the counted hours of a September Tuesday is the count, adjusted to a typical day.
            day = (8 * 7 + 1) * 96
            rush = sum(m["v"][day + k] for m in place["movements"] for k in sanitize.CITY_SLOTS) / sanitize.UNIT
            factor = sanitize.day_factor(self.source["days_alike"], sanitize.FILL_DAY)
            self.assertAlmostEqual(rush, sum(sum(c[3]) for c in counted) / factor, delta=2, msg=name)

    def test_places_counted_once_keep_the_count(self):
        for name, (slug, date, _) in sanitize.OTHERS.items():
            place, counted = next(p for p in self.counts["places"] if p["slug"] == slug), self.source["other_places"][name]
            day = datetime.date.fromisoformat(date)
            start = ((day.month - 1) * 7 + day.weekday()) * 96
            got = sum(m["v"][start + k] for m in place["movements"] for k in counted["slots"]) / sanitize.UNIT
            want = sum(sum(c[3]) for c in counted["cells"]) / sanitize.day_factor(self.source["days_alike"], date)
            want /= math.exp(sanitize.YEAR[day.year - 2021] - sanitize.YEAR[5])
            self.assertLess(abs(got / want - 1), 0.08, name)

    def test_the_test_places_stay_out(self):
        used = {p["slug"] for p in self.counts["places"]}
        self.assertFalse(used & {slug for slug, _, _ in sanitize.TEST_ONLY.values()})

    def test_rounding_keeps_daily_totals(self):
        week = np.random.default_rng(1).random((12, 7, 96)) / 7
        whole = np.array(sanitize.whole(week)).reshape(84, 96)
        self.assertLessEqual(np.abs(whole.sum(1) / sanitize.UNIT - week.reshape(84, 96).sum(1)).max(), 0.5 / sanitize.UNIT + 1e-9)

    def test_rebuild_gives_the_same_numbers(self):
        scale, weeks = sanitize.estimate(self.source)
        again = sanitize.output(self.source, scale, weeks)
        self.assertEqual({k: v for k, v in again.items() if k != "places"}, {k: v for k, v in self.counts.items() if k != "places"})
        for new, old in zip(again["places"], self.counts["places"], strict=True):
            self.assertEqual({k: v for k, v in new.items() if k != "movements"}, {k: v for k, v in old.items() if k != "movements"})
            for a, b in zip(new["movements"], old["movements"], strict=True):
                self.assertEqual({k: v for k, v in a.items() if k != "v"}, {k: v for k, v in b.items() if k != "v"})
                # Another computer may round the last digit of a tie the other way.
                self.assertLessEqual(np.abs(np.array(a["v"]) - np.array(b["v"])).max(), 1, (new["name"], a["label"]))
                self.assertLessEqual(abs(sum(a["v"]) - sum(b["v"])), 84, (new["name"], a["label"]))

    def test_same_numbers_give_the_same_file(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "counts.json.gz"
            sanitize.save(path, self.counts)
            self.assertEqual(gzip.decompress(path.read_bytes()), gzip.decompress(sanitize.OUTPUT.read_bytes()))


if __name__ == "__main__":
    unittest.main()
