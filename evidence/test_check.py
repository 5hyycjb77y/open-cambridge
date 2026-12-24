"""Run with python3 -m unittest evidence.test_check from the project root."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from evidence.check import ROOT, check


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / "records").mkdir()
        self.entry = self.root / "records/example.json"
        self.record = json.loads((ROOT / "records/central-square-theater-names.json").read_text())

    def validate(self, **changes):
        self.entry.write_text(json.dumps({**self.record, **changes}))
        return check(self.root)

    def test_link(self):
        self.assertEqual(self.validate(), (1, 0))
        for fields in (dict(checked="2025-02-29"), dict(claim=" "), dict(license="CC0-1.0"),
                       dict(source="file:///tmp/photo.jpg"), dict(source="photos/../example.jpg")):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                self.validate(**fields)

    def test_photo(self):
        photo = self.root / "photos/example.jpg"
        photo.parent.mkdir()
        fields = dict(source="photos/example.jpg", license="CC-BY-4.0")
        with self.assertRaisesRegex(ValueError, "matching record"):
            self.validate(**fields)
        # Synthetic bytes for the marker check. No photos are distributed with this test.
        photo.write_bytes(b"\xff\xd8\xff\xe0\x00\x02\xff\xd9")
        with self.assertRaisesRegex(ValueError, "matching record"):
            self.validate()
        with self.assertRaisesRegex(ValueError, "explicit"):
            self.validate(source=fields["source"])
        self.assertEqual(self.validate(**fields), (1, 1))
        self.assertEqual(self.validate(**{**fields, "license": "CC0-1.0"}), (1, 1))
        photo.write_bytes(b"\xff\xd8\xff\xe1\x00\x06Exif\xff\xd9")
        with self.assertRaisesRegex(ValueError, "metadata"):
            self.validate(**fields)
