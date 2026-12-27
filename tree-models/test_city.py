"""Exercise the offline cache guards without requesting lidar."""
import json
import tempfile
import unittest
from pathlib import Path

import city


class MeasurementCache(unittest.TestCase):
    def test_same_length_reorder_invalidates_cached_tiles(self):
        records = [[10, 20, 5, 0, "a", 1], [-30, -40, 12.5, 0, "b", 2]]
        inventory = dict(records=records, sha256="source")
        dated = dict(inventory, sites={"1": {"planted": "2025-01-01"}})
        self.assertEqual(city.cache_for(inventory), city.cache_for(dated))
        other = dict(inventory, records=records[::-1])
        self.assertNotEqual(city.cache_for(inventory), city.cache_for(other))
        with tempfile.TemporaryDirectory() as d:
            rows = [
                dict(i=0, e=761001, n=2963002, dbh=5),
                dict(i=1, e=760997, n=2962996, dbh=12.5),
            ]
            tile = Path(d) / "0_0.json"
            tile.write_text(json.dumps(rows))
            self.assertEqual(city.measurements(Path(d), inventory), rows)
            with self.assertRaisesRegex(SystemExit, "Stale measurement"):
                city.measurements(Path(d), other)
            rows[1]["dbh"] = 11
            tile.write_text(json.dumps(rows))
            with self.assertRaisesRegex(SystemExit, "Stale measurement"):
                city.measurements(Path(d), inventory)
            tile.write_text(json.dumps(rows[:1]))
            with self.assertRaisesRegex(SystemExit, "one measurement per tree"):
                city.measurements(Path(d), inventory)
