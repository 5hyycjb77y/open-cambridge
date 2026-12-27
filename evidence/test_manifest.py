"""Run with python3 -m unittest evidence.test_manifest from the project root."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from evidence.build_manifest import OUT, build, encoded, parse_place, source_kind
from evidence.check import ROOT


class ManifestTests(unittest.TestCase):
    def test_parse_place_reads_row_and_parcel_without_inventing_ids(self):
        named = parse_place(
            "675 Massachusetts Ave, Cambridge, MA (cambridge-2026-12-23, row 14508, building 584-4, primary parcel F_763234_2958728)"
        )
        self.assertEqual(named, {"snapshot": "cambridge-2026-12-23", "row": 14508, "parcel": "F_763234_2958728"})
        lot_only = parse_place("137 Allston St, Cambridge, MA (cambridge-2026-12-23, row 3819, building 713-33, primary lot 97-59)")
        self.assertEqual(lot_only["row"], 3819)
        self.assertIsNone(lot_only["parcel"])
        plain = parse_place("Harvard Bridge sidewalk by the Cambridge end of Massachusetts Avenue")
        self.assertEqual(plain, {"snapshot": None, "row": None, "parcel": None})

    def test_source_kind(self):
        self.assertEqual(source_kind("https://www.cambridgema.gov/example"), "https")
        self.assertEqual(source_kind("photos/storefront-east.jpg"), "photo")
        with self.assertRaises(ValueError):
            source_kind("http://example.com/photo.jpg")

    def test_published_manifest_matches_checked_records(self):
        manifest = build()
        ids = sorted(p.stem for p in (ROOT / "records").glob("*.json"))
        self.assertEqual(manifest["count"], len(ids))
        self.assertEqual([r["id"] for r in manifest["records"]], ids)
        self.assertEqual([record["id"] for record in manifest["records"]], sorted(record["id"] for record in manifest["records"]))
        theater = next(record for record in manifest["records"] if record["id"] == "central-square-theater-names")
        self.assertIsNone(theater["row"])
        self.assertIsNone(theater["parcel"])
        hall = next(record for record in manifest["records"] if record["id"] == "avenue-795-hall")
        self.assertEqual(hall["row"], 5030)
        self.assertEqual(hall["parcel"], "F_762736_2959059")
        church = next(record for record in manifest["records"] if record["id"] == "st-augustine-history")
        self.assertEqual(church["row"], 3819)
        self.assertIsNone(church["parcel"])
        self.assertEqual(OUT.read_text(encoding="utf-8"), encoded(manifest))

    def test_check_mode_fails_when_stale(self):
        from evidence import build_manifest
        with TemporaryDirectory() as tmp, patch.object(build_manifest, "OUT", Path(tmp) / "manifest.json"):
            build_manifest.OUT.write_text("{}", encoding="utf-8")
            with self.assertRaises(SystemExit) as raised:
                build_manifest.main(["--check"])
            self.assertNotEqual(raised.exception.code, 0)
        build_manifest.main(["--check"])

    def test_build_uses_only_records_that_pass_check(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        (root / "records").mkdir()
        sample = json.loads((ROOT / "records/central-square-theater-names.json").read_text(encoding="utf-8"))
        (root / "records/example.json").write_text(json.dumps(sample), encoding="utf-8")
        manifest = build(root)
        self.assertEqual(manifest["count"], 1)
        self.assertEqual(manifest["records"][0]["id"], "example")
        (root / "records/example.json").write_text(json.dumps({**sample, "source": "http://example.com"}), encoding="utf-8")
        with self.assertRaises(ValueError):
            build(root)


if __name__ == "__main__":
    unittest.main()
