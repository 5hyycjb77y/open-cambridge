"""Offline tests for the bundled Cambridge pilot and example."""

import io
import json
import sys
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest.mock import patch

if __name__ == "__main__":
    sys.dont_write_bytecode = True

import check_review as pilot


EXAMPLE = Path(__file__).resolve().parent / "examples" / "112-berkshire-area.json"


class ReviewTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tasks = pilot.pilot_tasks()
        cls.ids = pilot.reviews.parcel_ids()
        cls.sample = json.loads(EXAMPLE.read_text(encoding="utf-8"))

    def check(self, task="CAM-01", **changes):
        data = json.dumps({**self.sample, **changes}).encode()
        pilot.check(task, data, self.tasks, self.ids)

    def test_worked_example_and_cli(self):
        self.check()
        with patch("socket.getaddrinfo", side_effect=AssertionError("network access")):
            output = io.StringIO()
            with redirect_stdout(output):
                self.assertEqual(pilot.main(["CAM-01", str(EXAMPLE)]), 0)
            self.assertIn("human", output.getvalue())
            errors = io.StringIO()
            with redirect_stderr(errors):
                self.assertEqual(pilot.main(["CAM-03", str(EXAMPLE)]), 1)
            self.assertIn("parcel_globalid", errors.getvalue())

    def test_mismatch_and_unknown_tasks(self):
        other_id, same_field = self.tasks["CAM-03"]
        self.assertEqual(same_field, self.sample["field"])
        for changes in ({"field": "building"}, {"parcel_globalid": other_id},
                        {"task": "CAM-03"}, {"task": "CAM-99"}, {"task": "cam-01"}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.check(**changes)

    def test_bundled_pilot(self):
        self.assertEqual(len(self.tasks), 20)
        for task, (parcel_id, field) in self.tasks.items():
            with self.subTest(task=task):
                self.assertIn(parcel_id, self.ids)
                self.assertIn(field, pilot.reviews.FIELDS)

    def test_shared_schema_rules(self):
        for changes in ({"snapshot": "other"}, {"source_date": "2026-02-29"},
                        {"source_date": "9999-01-01"}, {"outcome": "accepted"},
                        {"author": "someone"}, {"finding": 1}, {"locator": ""}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.check(**changes)
        for data in (b'{"a":1,"a":2}', b'{}', b'[]', b'{', b'\xff',
                     EXAMPLE.read_bytes() + b' ' * pilot.MAX_BYTES):
            with self.assertRaises(ValueError):
                pilot.check("CAM-01", data, self.tasks, self.ids)

    def test_required_evidence(self):
        for finding in ("TODO paste evidence in this section", "No details.",
                        "a" * 25, "Evidence " * 140, "See https://example.org for evidence",
                        "The source gives a contact at person@example.org",
                        "The listed phone number is 617-555-0101",
                        "The owner name: Example is not needed for the parcel check."):
            with self.subTest(finding=finding), self.assertRaises(ValueError):
                self.check(finding=finding)
        for locator in ("???", "TBD", "N/A", "page", "pending", "abc" * 134, "p.4\x00"):
            with self.subTest(locator=locator), self.assertRaises(ValueError):
                self.check(locator=locator)

    def test_allowed_citation_forms(self):
        # Synthetic syntax fixtures only. No page availability is assumed.
        for link in ("https://gis.cambridgema.gov/blockmaps/Block_37.pdf#page=1",
                     "https://www.mass.gov/doc/parcel-plan/download",
                     "https://library.municode.com/ma/cambridge/codes/zoning_ordinance?nodeId=ZOOR",
                     "https://www.cambridgema.gov/propertydatabase/?pid=12345"):
            with self.subTest(link=link):
                self.check(source_url=link)

    def test_reject_links_and_query_credentials(self):
        base = "https://www.cambridgema.gov/record"
        links = [
            "http://www.cambridgema.gov/record", "https://www.example.org/record",
            "https://cambridgema.gov.example.org/record", "https://notcambridgema.gov/record",
            "https://localhost/test", "https://127.0.0.1/record", "https://[::1]/record",
            "https://user:pass@www.cambridgema.gov/record", "https://www.cambridgema.gov/",
            "https://www.cambridgema.gov:4444/record", "https://www.cambridgema.gov/TODO",
            "https://library.municode.com/ma/other/record", base + "/%0A", base + "/%ZZ",
            base + "?token=test", base + "?%61ccess_token=x", base + "?pid=abc%26key=1",
            base + "#access_token=test", base + "?pid=example%40example.org",
            base + "?pid=123&signature=secret", base + "?invalid", base + "a" * 2048,
        ]
        for link in links:
            with self.subTest(link=link), self.assertRaises(ValueError):
                self.check(source_url=link)


if __name__ == "__main__":
    unittest.main()
