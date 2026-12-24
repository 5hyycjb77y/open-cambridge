from datetime import datetime, timedelta, timezone
import json
import unittest
from unittest.mock import patch
import contribute as c


class Queue(unittest.TestCase):
    def setUp(self):
        self.now = datetime.now(timezone.utc)
        self.claim = self.event("one", "claim", 5, 1)

    def event(self, user, verb, hours, num=2, task="CAM-01"):
        return {"id": num, "user": {"login": user}, "body": "/" + verb + " " + task,
                "created_at": (self.now - timedelta(hours=hours)).isoformat()}

    def check(self, more):
        return c.state("CAM-01", more + [self.claim], self.now)

    def test_oldest_wins(self):
        self.assertEqual(self.check([self.event("two", "claim", 5)])["by"], "one")
        self.assertEqual(self.check([self.event("two", "release", 4)])["by"], "one")
        self.assertEqual(self.check([self.event("two", "review", 2)])["by"], "one")

    def test_release_and_expiry(self):
        self.assertEqual(self.check([self.event("one", "release", 3)])["state"], "available")
        self.assertEqual(c.state("CAM-01", [self.claim], self.now + c.DAY)["state"], "available")
        self.assertEqual(c.state("CAM-01", [self.claim], self.now + c.DAY - timedelta(hours=5))["state"], "available")

    def test_pending_review(self):
        a = self.event("one", "review", 2)
        a["body"] += "\n\nproposed record"
        self.assertEqual(c.state("CAM-01", [a, self.claim], self.now + c.DAY)["state"], "awaiting-review")

    def test_ignore_unrelated(self):
        a = self.event("somebody", "claim", 2, task="CAM-02")
        self.assertEqual(c.state("CAM-01", [a], self.now)["state"], "available")
        a["body"] = "/claim CAM-01\nExtra directions here"
        self.assertEqual(c.state("CAM-01", [a], self.now)["state"], "available")

    def test_queue_empty(self):
        with patch.object(c, "read", return_value=[]):
            self.assertEqual(c.choose()["state"], "no-available-task")

    def test_offline_proposal(self):
        data = (c.ROOT / "examples/112-berkshire-area.json").read_bytes()
        with patch.object(c, "read", side_effect=AssertionError("Must be offline")):
            text = c.format_review("CAM-01", data)
            self.assertTrue(text.startswith("/review CAM-01\n"))
            self.assertEqual(json.loads("\n".join(text.splitlines()[3:-1])), json.loads(data))
            with self.assertRaises(ValueError):
                c.format_review("CAM-02", data)

    def test_index_matches_pilot(self):
        self.assertEqual(set(c.check_review.pilot_tasks()), set(c.INDEX))
        self.assertEqual(len(set(i["number"] for i in c.INDEX.values())), len(c.INDEX))
        for t in c.INDEX:
            self.assertTrue((c.ROOT / "tasks" / (t + ".md")).is_file())


if __name__ == "__main__":
    unittest.main()
